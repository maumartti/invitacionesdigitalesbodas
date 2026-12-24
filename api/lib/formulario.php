<?php
// Invitaciones de boda hechas con el formulario (crear.html) y su pago con Mercado Pago.
// Compatible con PHP 7.4.
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === basename(__FILE__)) { http_response_code(404); exit; }
require_once __DIR__ . '/bd.php';

// Diseños de boda que ya se pueden llenar con el formulario.
// 'demo' = nombres de la pareja de ejemplo dentro del código del diseño (se cambian por los del cliente).
const DISENOS_FORMULARIO = [
    'mariana-y-diego' => ['nombre' => 'Rosa romántica minimalista', 'demo' => 'Mariana & Diego'],
    'paulina-y-adrian' => ['nombre' => 'Europeo', 'demo' => 'Paulina & Adrián'],
    'valeria-y-emiliano' => ['nombre' => 'Dorado floral', 'demo' => 'Valeria & Emiliano'],
    'renata-y-emilio' => ['nombre' => 'Otoño', 'demo' => 'Renata & Emilio'],
    'julia-y-matias' => ['nombre' => 'Verde selva', 'demo' => 'Julia & Matías'],
    'ximena-y-joaquin' => ['nombre' => 'Natural verde olivo', 'demo' => 'Ximena & Joaquín'],
    'itzel-y-santiago' => ['nombre' => 'Maya Quintana Roo', 'demo' => 'Itzel & Santiago'],
    'regina-y-tomas' => ['nombre' => 'Playero', 'demo' => 'Regina & Tomás'],
    'daniela-y-alejandro' => ['nombre' => 'Arena', 'demo' => 'Daniela & Alejandro'],
    'sofia-y-mateo' => ['nombre' => 'Jardín', 'demo' => 'Sofía & Mateo'],
    'isabela-y-rodrigo' => ['nombre' => 'De gala', 'demo' => 'Isabela & Rodrigo'],
    'lucia-y-andres' => ['nombre' => 'Estilo Hobbiton', 'demo' => 'Lucía & Andrés'],
    'camila-y-sebastian' => ['nombre' => 'Rosas rojas', 'demo' => 'Camila & Sebastián'],
    'fernanda-y-patricio' => ['nombre' => 'Estilo Irlanda', 'demo' => 'Fernanda & Patricio'],
    'elena-y-nicolas' => ['nombre' => 'Safari de amor', 'demo' => 'Elena & Nicolás'],
    'natalia-y-gabriel' => ['nombre' => 'Boda navideña', 'demo' => 'Natalia & Gabriel'],
];

const PAQUETES = [
    'esencial' => ['nombre' => 'Esencial', 'precio_env' => 'PRECIO_ESENCIAL', 'precio' => 499, 'antes' => 999],
    'premium'  => ['nombre' => 'Premium',  'precio_env' => 'PRECIO_PREMIUM',  'precio' => 999, 'antes' => 1499],
    'deluxe'   => ['nombre' => 'Deluxe',   'precio_env' => 'PRECIO_DELUXE',   'precio' => 1499, 'antes' => 1999],
];

function precio_paquete(string $p): float {
    if (!isset(PAQUETES[$p])) return 0;
    $v = (float)env(PAQUETES[$p]['precio_env'], PAQUETES[$p]['precio']);
    return $v > 0 ? $v : (float)PAQUETES[$p]['precio'];
}

// Agrega a la base de datos lo que necesita el formulario (solo la primera vez).
function asegurar_esquema_formulario(): void {
    $pdo = bd();
    $cols = [];
    foreach ($pdo->query('SHOW COLUMNS FROM invitaciones') as $c) $cols[$c['Field']] = true;
    $nuevas = [
        'datos'      => 'ADD COLUMN `datos` JSON NULL COMMENT \'Respuestas del formulario (bodas)\'',
        'correo'     => 'ADD COLUMN `correo` VARCHAR(160) NULL',
        'pagada'     => 'ADD COLUMN `pagada` TINYINT(1) NOT NULL DEFAULT 0',
        'paquete'    => 'ADD COLUMN `paquete` VARCHAR(20) NULL',
        'mp_pago_id' => 'ADD COLUMN `mp_pago_id` VARCHAR(40) NULL',
        'mp_estado'  => 'ADD COLUMN `mp_estado` VARCHAR(30) NULL',
        'pagada_at'  => 'ADD COLUMN `pagada_at` TIMESTAMP NULL',
    ];
    $faltan = array_diff_key($nuevas, $cols);
    if ($faltan) $pdo->exec('ALTER TABLE invitaciones ' . implode(', ', $faltan));

    $cp = [];
    foreach ($pdo->query('SHOW COLUMNS FROM plantillas') as $c) $cp[$c['Field']] = true;
    if (!isset($cp['formulario'])) $pdo->exec('ALTER TABLE plantillas ADD COLUMN `formulario` TINYINT(1) NOT NULL DEFAULT 0');
    $ins = $pdo->prepare('INSERT INTO plantillas (clave, nombre, tipo, archivo, editable, formulario) VALUES (?, ?, \'boda\', ?, 0, 1)
                          ON DUPLICATE KEY UPDATE nombre = VALUES(nombre), archivo = VALUES(archivo), formulario = 1');
    foreach (DISENOS_FORMULARIO as $clave => $d) $ins->execute([$clave, 'Boda · ' . $d['nombre'], $clave . '.html']);
}

// ---------- Limpieza de lo que manda el formulario ----------
function txt($v, int $max = 200): string {
    $s = is_scalar($v) ? (string)$v : '';
    $s = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $s) ?? '';
    $s = trim(preg_replace('/[ \t]+/u', ' ', $s) ?? '');
    return mb_substr($s, 0, $max);
}
function url_ok($v): string {
    $s = txt($v, 500);
    if ($s === '') return '';
    if (!preg_match('#^https?://#i', $s)) $s = 'https://' . $s;
    return filter_var($s, FILTER_VALIDATE_URL) && preg_match('#^https?://[^\s"\'<>]+$#i', $s) ? $s : '';
}
function lista($v, int $max, callable $f): array {
    $r = [];
    if (!is_array($v)) return $r;
    foreach (array_slice(array_values($v), 0, $max) as $x) { $y = $f($x); if ($y) $r[] = $y; }
    return $r;
}

function limpiar_datos(array $d): array {
    $fecha = preg_match('/^\d{4}-\d\d-\d\d$/', (string)($d['fecha'] ?? '')) ? $d['fecha'] : '';
    $hora  = function ($h) { return preg_match('/^\d\d:\d\d$/', (string)$h) ? $h : ''; };
    $tipo  = in_array($d['ceremonia_tipo'] ?? '', ['religiosa', 'civil', 'religiosa_civil', 'maya', 'civil_maya', 'simbolica'], true) ? $d['ceremonia_tipo'] : 'religiosa';
    $vest  = preg_match('/^(playa_)?(formal|semiformal)(_dia|_noche)?$/', (string)($d['vestimenta'] ?? '')) ? $d['vestimenta'] : '';
    $limite = preg_match('/^\d{4}-\d\d-\d\d$/', (string)($d['limite'] ?? '')) ? $d['limite'] : '';
    return [
        'novia' => txt($d['novia'] ?? '', 60), 'novio' => txt($d['novio'] ?? '', 60),
        'fecha' => $fecha, 'hora' => $hora($d['hora'] ?? ''),
        'ceremonia_tipo' => $tipo,
        'ceremonia_lugar' => txt($d['ceremonia_lugar'] ?? '', 120), 'ceremonia_dir' => txt($d['ceremonia_dir'] ?? '', 200),
        'recepcion_lugar' => txt($d['recepcion_lugar'] ?? '', 120), 'recepcion_dir' => txt($d['recepcion_dir'] ?? '', 200),
        'recepcion_hora' => $hora($d['recepcion_hora'] ?? ''),
        'padres_novia' => lista($d['padres_novia'] ?? [], 2, function ($x) { return txt($x, 80); }),
        'padres_novio' => lista($d['padres_novio'] ?? [], 2, function ($x) { return txt($x, 80); }),
        'padrinos' => lista($d['padrinos'] ?? [], 12, function ($x) {
            if (!is_array($x)) return null;
            $n = txt($x['nombres'] ?? '', 100);
            return $n === '' ? null : ['rol' => txt($x['rol'] ?? '', 40) ?: 'Padrinos', 'nombres' => $n];
        }),
        'damas' => lista($d['damas'] ?? [], 12, function ($x) { return txt($x, 60); }),
        'caballeros' => lista($d['caballeros'] ?? [], 12, function ($x) { return txt($x, 60); }),
        'historia' => lista($d['historia'] ?? [], 8, function ($x) {
            if (!is_array($x)) return null;
            $t = txt($x['texto'] ?? '', 360); $a = preg_replace('/\D/', '', txt($x['anio'] ?? '', 4));
            return $t === '' && $a === '' ? null : ['anio' => $a, 'titulo' => txt($x['titulo'] ?? '', 40), 'texto' => $t];
        }),
        'palabras' => txt($d['palabras'] ?? '', 700),
        'porque' => txt($d['porque'] ?? '', 560),
        'razones' => lista($d['razones'] ?? [], 3, function ($x) { return txt($x, 40); }),
        'itinerario' => lista($d['itinerario'] ?? [], 12, function ($x) {
            if (!is_array($x)) return null;
            $a = txt($x['actividad'] ?? '', 60);
            return $a === '' ? null : ['hora' => preg_match('/^\d\d:\d\d$/', (string)($x['hora'] ?? '')) ? $x['hora'] : '', 'actividad' => $a];
        }),
        'menu' => [
            'entrada' => txt($d['menu']['entrada'] ?? '', 100), 'crema' => txt($d['menu']['crema'] ?? '', 100),
            'fuerte' => txt($d['menu']['fuerte'] ?? '', 100), 'postre' => txt($d['menu']['postre'] ?? '', 100),
            'bebidas' => txt($d['menu']['bebidas'] ?? '', 140),
        ],
        'vestimenta' => $vest,
        'damas_color' => txt($d['damas_color'] ?? '', 40),
        'hoteles' => lista($d['hoteles'] ?? [], 3, function ($x) {
            if (!is_array($x)) return null;
            $n = txt($x['nombre'] ?? '', 80);
            return $n === '' ? null : ['nombre' => $n, 'detalle' => txt($x['detalle'] ?? '', 200), 'link' => url_ok($x['link'] ?? '')];
        }),
        'regalos' => [
            'liverpool' => txt($d['regalos']['liverpool'] ?? '', 20),
            'amazon' => url_ok($d['regalos']['amazon'] ?? ''),
            'sobres' => !empty($d['regalos']['sobres']),
            'luna' => url_ok($d['regalos']['luna'] ?? ''),
            'banco' => txt($d['regalos']['banco'] ?? '', 100),
            'clabe' => substr(preg_replace('/\D/', '', (string)($d['regalos']['clabe'] ?? '')), 0, 18),
        ],
        'confirmar' => ($d['confirmar'] ?? true) !== false,
        'whatsapp' => ($d['confirmar'] ?? true) === false ? '' : substr(preg_replace('/\D/', '', (string)($d['whatsapp'] ?? '')), 0, 15),
        'limite' => $limite,
        'adultos' => !empty($d['adultos']),
        'hashtag' => limpiar_hashtag($d['hashtag'] ?? ''),
        'color' => in_array($d['color'] ?? '', ['rojo', 'amarillo', 'azul', 'naranja', 'verde', 'morado', 'cafe', 'rosa'], true) ? $d['color'] : '',
    ];
}

// Lo que la pareja cambia después de pagar (editar.php)
const LETRAS_EDITOR = ['Playfair Display', 'Cormorant Garamond', 'Great Vibes', 'Dancing Script', 'Inter', 'Lora', 'Montserrat', 'Nunito', 'Source Sans 3', 'Outfit'];
function limpiar_estilo($e): array {
    if (!is_array($e)) return [];
    $hex = function ($v) { return is_string($v) && preg_match('/^#[0-9a-f]{6}$/i', $v) ? strtolower($v) : ''; };
    $letra = function ($v) { return in_array($v, LETRAS_EDITOR, true) ? $v : ''; };
    $r = ['color' => $hex($e['color'] ?? ''), 'letra' => $hex($e['letra'] ?? ''), 'lc' => $hex($e['lc'] ?? ''), 'sello' => $hex($e['sello'] ?? ''), 'sd' => is_string($e['sd'] ?? null) && preg_match('/^[abcd]\d{1,3}$/', $e['sd']) ? $e['sd'] : '', 'sl' => is_string($e['sl'] ?? null) ? mb_substr(preg_replace('/[\s<>\p{C}]+/u', '', $e['sl']) ?? '', 0, 5) : '', 'ft' => $letra($e['ft'] ?? ''), 'fx' => $letra($e['fx'] ?? '')];
    return implode('', $r) === '' ? [] : $r;
}
function limpiar_textos($t): array {
    return lista($t, 200, function ($x) {
        if (!is_array($x)) return null;
        $o = txt($x['o'] ?? '', 1000); $n = (int)($x['n'] ?? 0);
        return $o === '' || $n < 1 || $n > 500 ? null : ['o' => $o, 'n' => $n, 't' => txt($x['t'] ?? '', 600)];
    });
}
// Fotos cambiadas: { clave: número de foto }. Solo fotos subidas a esta misma invitación.
function limpiar_fotos_ed($f, int $invitacion): array {
    $r = [];
    if (!is_array($f)) return $r;
    foreach (array_slice($f, 0, 150, true) as $k => $id) if (preg_match('/^(c:[0-9a-z]+|f:[0-9a-z]+:\d+|m:n\d+:\d+)$/', (string)$k) && (int)$id > 0) $r[$k] = (int)$id;
    if (!$r) return $r;
    $ids = array_values(array_unique($r));
    $st = bd()->prepare('SELECT id FROM invitacion_fotos WHERE invitacion_id = ? AND id IN (' . implode(',', array_fill(0, count($ids), '?')) . ')');
    $st->execute(array_merge([$invitacion], $ids));
    $mias = array_map('intval', $st->fetchAll(PDO::FETCH_COLUMN));
    return array_filter($r, function ($id) use ($mias) { return in_array($id, $mias, true); });
}
function limpiar_enlaces($e): array {
    $r = [];
    if (is_array($e)) foreach (array_slice($e, 0, 100, true) as $k => $u) { $u = url_ok($u); if ($u !== '' && preg_match('/^(e:[0-9a-z]+:\d+|m:n\d+:\d+)$/', (string)$k)) $r[$k] = $u; }
    return $r;
}
// Secciones quitadas, duplicadas y agregadas (secciones.js)
function limpiar_secciones($s): array {
    if (!is_array($s)) return [];
    $clave = function ($v) { $v = txt($v, 160); return preg_match('/^[\w:#.\- ]+$/u', $v) ? $v : ''; };
    $q = lista($s['q'] ?? null, 60, $clave);
    $mas = lista($s['mas'] ?? null, 40, function ($x) use ($clave) {
        if (!is_array($x)) return null;
        $r = ['id' => txt($x['id'] ?? '', 8), 'tras' => $clave($x['tras'] ?? '')];
        if (!preg_match('/^n\d+$/', $r['id'])) return null;
        if (($x['de'] ?? '') !== '') {
            $r['de'] = $clave($x['de']);
            $r['t'] = array_map(function ($t) { return txt($t, 1000); }, array_slice(array_values(is_array($x['t'] ?? null) ? $x['t'] : []), 0, 400));
            return $r['de'] === '' ? null : $r;
        }
        $r += ['m' => $clave($x['m'] ?? ''), 'tit' => txt($x['tit'] ?? '', 80), 'txt' => txt($x['txt'] ?? '', 1500), 'bt' => txt($x['bt'] ?? '', 40), 'url' => url_ok($x['url'] ?? '')];
        return $r['tit'] === '' && $r['txt'] === '' ? null : $r;
    });
    $o = array_values(array_unique(lista($s['o'] ?? null, 120, $clave)));   // orden, si movieron alguna
    // Partes sueltas que quitaron (una tarjeta, un regalo, un texto): clave de la sección ~ lugar
    $f = array_values(array_unique(lista($s['f'] ?? null, 900, function ($v) { $v = txt($v, 240); return preg_match('/^[\w:#.\- ]+~[\d.]+$/u', $v) ? $v : ''; })));
    $lugar = function ($v) { $v = txt($v, 240); return preg_match('/^[\w:#.\- ]+~[\d.]+$/u', $v) ? $v : ''; };
    // Dibujos cambiados (dibujos.js): lugar => clave del dibujo
    $d = [];
    if (is_array($s['d'] ?? null)) foreach (array_slice($s['d'], 0, 200, true) as $k => $v) if ($lugar((string)$k) !== '' && is_string($v) && preg_match('/^[abcd]\d{1,3}$/', $v)) $d[(string)$k] = $v;
    // Tarjetas agregadas (otro regalo, otra hora…)
    $p = lista($s['p'] ?? null, 80, function ($x) use ($lugar) {
        if (!is_array($x)) return null;
        $r = ['id' => txt($x['id'] ?? '', 8), 'de' => $lugar($x['de'] ?? ''), 'tras' => $lugar($x['tras'] ?? '')];
        if (!preg_match('/^n\d+$/', $r['id']) || $r['de'] === '') return null;
        $r['t'] = array_map(function ($t) { return txt($t, 600); }, array_slice(array_values(is_array($x['t'] ?? null) ? $x['t'] : []), 0, 60));
        return $r;
    });
    return $q || $mas || $o || $f || $d || $p ? ['o' => $o, 'q' => $q, 'f' => $f, 'd' => $d, 'p' => $p, 'mas' => $mas] : [];
}

// Enlace de una canción en Spotify: queda limpio, sin los datos de quien lo compartió. '' si no es una canción
function enlace_spotify($u): string {
    $u = trim(is_scalar($u) ? (string)$u : '');
    if (preg_match('#(?:open\.spotify\.com/(?:intl-[a-z-]+/)?track/|spotify:track:)([A-Za-z0-9]{22})(?![A-Za-z0-9])#', $u, $m)) return 'https://open.spotify.com/track/' . $m[1];
    return preg_match('#https://spotify\.link/([A-Za-z0-9]{4,40})(?![A-Za-z0-9])#', $u, $m) ? 'https://spotify.link/' . $m[1] : '';
}
// Enlace de una canción en Spotify o en YouTube. '' si no es de ninguno
function enlace_cancion($u): string {
    $s = enlace_spotify($u); if ($s !== '') return $s;
    return preg_match('#^(?:https?://)?(?:(?:www\.|m\.|music\.)?youtube\.com/(?:watch\?(?:[^\s\#]*&)?v=|shorts/|live/)|youtu\.be/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])#', trim(is_scalar($u) ? (string)$u : ''), $m) ? 'https://www.youtube.com/watch?v=' . $m[1] : '';
}
function boton_cancion(string $url): string { return strpos($url, 'youtube.com') !== false ? 'Escuchar en YouTube' : 'Escuchar en Spotify'; }
// La sección "Nuestra canción" es una sección agregada más: se escribe encima, se mueve y se quita como todas
function lugar_cancion(array $d): int {
    foreach (is_array($d['secciones']['mas'] ?? null) ? $d['secciones']['mas'] : [] as $i => $x) if (enlace_spotify($x['url'] ?? '') !== '' || (enlace_cancion($x['url'] ?? '') !== '' && (($x['tit'] ?? '') === 'Nuestra canción' || ($x['bt'] ?? '') === 'Escuchar en YouTube'))) return (int)$i;
    return -1;
}

function limpiar_hashtag($v): string {
    $h = mb_substr(preg_replace('/[^\p{L}\p{N}_]/u', '', is_scalar($v) ? (string)$v : '') ?? '', 0, 40);
    return $h === '' ? '' : '#' . $h;
}

// WhatsApp de México: 10 dígitos → 52 + número
function whatsapp_completo(string $n): string {
    $n = preg_replace('/\D/', '', $n);
    if (strlen($n) === 10) return '52' . $n;
    return $n;
}

// ---------- Mercado Pago ----------
function mp_token(): string { return (string)env('MERCADOPAGO_ACCESS_TOKEN', ''); }
function mp_es_prueba(): bool { return strpos(mp_token(), 'TEST-') === 0; }

function mp_api(string $metodo, string $ruta, ?array $cuerpo = null, array $extra = []): array {
    $token = mp_token();
    if ($token === '') throw new RuntimeException('Falta MERCADOPAGO_ACCESS_TOKEN en .env.pagos');
    $headers = array_merge(['Authorization: Bearer ' . $token, 'Content-Type: application/json', 'Accept: application/json'], $extra);
    $url = 'https://api.mercadopago.com' . $ruta;
    $json = $cuerpo !== null ? json_encode($cuerpo, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) : null;
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [CURLOPT_CUSTOMREQUEST => $metodo, CURLOPT_HTTPHEADER => $headers, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20]);
        if ($json !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, $json);
        $resp = curl_exec($ch);
        $codigo = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $err = curl_error($ch);
        curl_close($ch);
        if ($resp === false) throw new RuntimeException('Mercado Pago no respondió: ' . $err);
    } else {
        $ctx = stream_context_create(['http' => ['method' => $metodo, 'header' => implode("\r\n", $headers), 'content' => $json ?? '', 'timeout' => 20, 'ignore_errors' => true]]);
        $resp = @file_get_contents($url, false, $ctx);
        $codigo = 0;
        foreach ($http_response_header ?? [] as $h) if (preg_match('#^HTTP/\S+\s+(\d+)#', $h, $m)) $codigo = (int)$m[1];
        if ($resp === false) throw new RuntimeException('Mercado Pago no respondió');
    }
    $r = json_decode($resp, true);
    if ($codigo < 200 || $codigo >= 300) throw new RuntimeException('Mercado Pago ' . $codigo . ': ' . mb_substr((string)$resp, 0, 300));
    return is_array($r) ? $r : [];
}

// Revisa un pago en Mercado Pago y, si está aprobado y es de esta invitación, la desbloquea.
// Devuelve el estado del pago (approved, pending, in_process, rejected…) o '' si no es de ninguna invitación.
// Deluxe trae todo lo de Premium
function es_premium($paquete): bool { return in_array($paquete, ['premium', 'deluxe'], true); }
function precio_mejora(): float { return precio_paquete('premium') - precio_paquete('esencial'); }
function precio_a_deluxe(): float { return precio_paquete('deluxe') - precio_paquete('premium'); }

function verificar_pago(string $pagoId, ?int $soloInvitacion = null, ?int $soloCompra = null): string {
    if (!preg_match('/^\d{1,20}$/', $pagoId)) return '';
    $p = mp_api('GET', '/v1/payments/' . $pagoId);
    if (preg_match('/^compra:(\d+)$/', (string)($p['external_reference'] ?? ''), $m)) {   // paquete pagado desde la página (compras.php)
        if ($soloInvitacion !== null || ($soloCompra !== null && $soloCompra !== (int)$m[1])) return '';
        require_once __DIR__ . '/compras.php';
        return aplicar_compra((int)$m[1], $p, $pagoId);
    }
    if ($soloCompra !== null) return '';
    if (!preg_match('/^inv:(\d+):(esencial|premium|deluxe|mejora|adeluxe)$/', (string)($p['external_reference'] ?? ''), $m)) return '';
    $id = (int)$m[1]; $paquete = $m[2];
    if ($soloInvitacion !== null && $soloInvitacion !== $id) return '';
    $estado = (string)($p['status'] ?? '');
    $monto = (float)($p['transaction_amount'] ?? 0);
    $pdo = bd();
    if ($paquete === 'adeluxe') {   // de Premium a Deluxe: solo la diferencia, y solo si Premium ya está pagado
        if ($estado === 'approved' && ($p['currency_id'] ?? '') === 'MXN' && precio_a_deluxe() > 0 && $monto + 0.001 >= precio_a_deluxe()) {
            $pdo->prepare("UPDATE invitaciones SET paquete = 'deluxe', mp_pago_id = ?, mp_estado = ? WHERE id = ? AND pagada = 1 AND paquete = 'premium'")->execute([$pagoId, $estado, $id]);
        }
        return $estado;
    }
    if ($paquete === 'mejora') {   // de Esencial a Premium: solo la diferencia, y solo si Esencial ya está pagado
        if ($estado === 'approved' && ($p['currency_id'] ?? '') === 'MXN' && precio_mejora() > 0 && $monto + 0.001 >= precio_mejora()) {
            $pdo->prepare("UPDATE invitaciones SET paquete = IF(paquete = 'deluxe', paquete, 'premium'), mp_pago_id = ?, mp_estado = ? WHERE id = ? AND pagada = 1")->execute([$pagoId, $estado, $id]);
        }
        return $estado;
    }
    if ($estado === 'approved' && ($p['currency_id'] ?? '') === 'MXN' && $monto + 0.001 >= precio_paquete($paquete)) {
        $pdo->prepare('UPDATE invitaciones SET pagada = 1, paquete = IF(paquete IN (\'premium\', \'deluxe\'), paquete, ?), mp_pago_id = ?, mp_estado = ?, pagada_at = COALESCE(pagada_at, NOW()) WHERE id = ?')
            ->execute([$paquete, $pagoId, $estado, $id]);
    } else {
        $pdo->prepare('UPDATE invitaciones SET mp_estado = ? WHERE id = ? AND pagada = 0')->execute([$estado, $id]);
    }
    return $estado;
}

function url_sitio(): string {
    $esquema = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https') ? 'https' : 'http';
    return $esquema . '://' . ($_SERVER['HTTP_HOST'] ?? 'invitacionesdigitalesbodas.mx') . base_url();
}
