<?php
// Muestra una invitación de boda hecha con el formulario.  (Lo incluye ver.php; usa $inv y pagina_error().)
//  /i/{slug}            → invitados: solo si ya está pagada
//  /i/{slug}?t=CLAVE    → la pareja: completa si pagó; si no, con la parte de abajo borrosa y el botón de pago
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === basename(__FILE__)) { http_response_code(404); exit; }
require_once __DIR__ . '/formulario.php';
require_once __DIR__ . '/archivos.php';

$token = (string)($_GET['t'] ?? '');
$duena = $token !== '' && hash_equals($inv['token_edicion'], hash('sha256', $token));

// Regreso de Mercado Pago: revisar el pago enseguida (sin esperar el aviso)
$pagoId = (string)($_GET['payment_id'] ?? $_GET['collection_id'] ?? '');
if ($duena && (!(int)$inv['pagada'] || ($inv['paquete'] ?? '') !== 'deluxe') && $pagoId !== '') {
    try {
        verificar_pago($pagoId, (int)$inv['id']);
        $st = bd()->prepare('SELECT pagada, paquete, mp_estado FROM invitaciones WHERE id = ?');
        $st->execute([$inv['id']]);
        $inv = array_merge($inv, $st->fetch() ?: []);
    } catch (Throwable $e) { error_log('ver-boda pago: ' . $e->getMessage()); }
}
$pagada = (int)$inv['pagada'] === 1;
if (!$pagada && !$duena) pagina_error(404, 'Invitación en preparación', 'Esta invitación todavía no está publicada. Pronto podrás verla.');
if ($inv['estado'] !== 'publicada' && !$duena) pagina_error(404, 'Invitación no disponible', 'Esta invitación está en pausa.');

$clave = $inv['plantilla_clave'];
if (!isset(DISENOS_FORMULARIO[$clave])) pagina_error(500, 'Diseño no encontrado', 'Avísanos para revisarlo.');
$archivo = realpath(PLANTILLAS_DIR . '/' . basename($inv['archivo']));
if (!$archivo || strpos($archivo, realpath(PLANTILLAS_DIR)) !== 0) pagina_error(500, 'Diseño no encontrado', 'Avísanos para revisarlo.');
$html = file_get_contents($archivo);

$d = json_decode($inv['datos'], true) ?: [];
$base = base_url();

// Premium: otra versión de colores con su propio enlace ( ?v=clave ). La pareja siempre edita la principal.
$versiones = $pagada && es_premium($inv['paquete'] ?? '') && is_array($d['versiones'] ?? null) ? $d['versiones'] : [];
if (!$duena && is_string($_GET['v'] ?? null)) foreach ($versiones as $ver) if (($ver['id'] ?? '') === $_GET['v']) $d['estilo'] = limpiar_estilo($ver['estilo'] ?? null);
$especificaciones = (string)($d['especificaciones']['txt'] ?? '');   // solo las ve la pareja
unset($d['versiones'], $d['especificaciones']);
$nombres = $d['novia'] . ' & ' . $d['novio'];

// --- Lo que vive dentro del código del diseño ---
$jsStr = function (string $s): string { return substr(json_encode($s, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT), 1, -1); };
$html = preg_replace('/var WHATSAPP_NOVIOS = "\d*"/', 'var WHATSAPP_NOVIOS = "' . preg_replace('/\D/', '', $d['whatsapp']) . '"', $html, 1);
$zona = '-06:00';
$html = preg_replace('/var FECHA = new Date\("[^"]*"\)/', 'var FECHA = new Date("' . $d['fecha'] . 'T' . $d['hora'] . ':00' . $zona . '")', $html, 1);
$demo = DISENOS_FORMULARIO[$clave]['demo'];
// Invitación general (sin ?pases): el mensaje de WhatsApp no dice "de 4"
$html = str_replace('"Personas: " + form.pases.value + " de " + pases + "\n"', '"Personas: " + form.pases.value + (window.IDB_GENERAL ? "" : " de " + pases) + "\n"', $html);
$html = str_replace('n + " de " + pases + " personas)"', 'n + (window.IDB_GENERAL ? "" : " de " + pases) + (n === 1 ? " persona)" : " personas)")', $html);
$w = strpos($html, 'var WHATSAPP_NOVIOS');
$p = $w !== false ? strrpos(substr($html, 0, $w), '<script>') : false;
if ($p !== false) $html = substr($html, 0, $p) . '<!--DATOS-CLIENTE-->' . str_replace($demo, $jsStr($nombres), substr($html, $p));

// Paquete Premium: la canción que eligió la pareja, cuando ya la subieron (canciones.php)
$premium = $pagada && es_premium($inv['paquete'] ?? '');
$cancion = $premium ? url_archivo($d['cancion'] ?? null, $base) : '';
if ($cancion !== '') $html = preg_replace('#(<audio id="cancion"[^>]*>).*?(</audio>)#s', '$1<source src="' . htmlspecialchars($cancion) . '" type="audio/mpeg">$2', $html, 1);

// Rutas del diseño (fotos, música) → carpeta /invitaciones
$html = preg_replace('#(?<=["\'(])(?=(?:(?:[\w-]+-)?img|musica)/[\w.%-])#', $base . 'invitaciones/', $html);
$html = str_replace('href="../index.html"', 'href="' . $base . '"', $html);

$titulo = htmlspecialchars($nombres . ' · Nos casamos', ENT_QUOTES);
$html = preg_replace('#<title>.*?</title>#s', '<title>' . $titulo . '</title>' . "\n" . '<meta name="robots" content="noindex">', $html, 1);
$html = preg_replace('#<meta (property="og:title"|name="description"|property="og:description")[^>]*>#', '', $html);

// Color que eligió la pareja (el diseño lo lee al cargar)
$estilo = is_array($d['estilo'] ?? null) ? $d['estilo'] : [];
if (!empty($d['color']) && empty($estilo['color'])) $html = preg_replace('/<head>/', '<head>' . "\n" . '<script>window.IDB_COLOR=' . json_encode($d['color']) . ';</script>', $html, 1);

// Color, letras y textos que la pareja cambió después de pagar (estilo.js)
$editor = $pagada && $duena;
$conEstilo = true;   // siempre: también cuida que las letras pequeñas se lean
if ($conEstilo) {
    // Antes del color de fábrica se guarda el estilo original, para poder cambiarlo otra vez
    $t = strpos($html, 'var TONOS');
    $s = $t !== false ? strrpos(substr($html, 0, $t), '<script>') : false;
    if ($s !== false) $html = substr($html, 0, $s) . '<script>window.IDB_ORIG=[].map.call(document.querySelectorAll("style"),function(e){return{el:e,t:e.textContent}});</script>' . "\n" . substr($html, $s);
    $cab = '<script>window.IDB_DISENO=' . json_encode($clave) . ';window.IDB_ESTILO=' . json_encode($estilo ?: new stdClass(), JSON_HEX_TAG | JSON_HEX_AMP) . ';</script>' . "\n"
         . '<script src="' . htmlspecialchars($base) . 'invitaciones/estilo.js?v=11"></script>' . "\n"
         . '<script src="' . htmlspecialchars($base) . 'invitaciones/secciones.js?v=13"></script>' . "\n"
         . ($editor || !empty($d['secciones']['d']) || !empty($estilo['sd']) ? '<script src="' . htmlspecialchars($base) . 'invitaciones/dibujos.js?v=4"></script>' . "\n" : '')
         . '<script>window.IDB_FOTOS=' . json_encode(['api' => $base . 'api/', 'f' => (object)($d['fotos_ed'] ?? [])], JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_SLASHES) . ';</script>' . "\n"
         . '<script src="' . htmlspecialchars($base) . 'invitaciones/fotos.js?v=1"></script>' . "\n";
    $fin = strpos($html, '</head>');
    if ($fin !== false) { $html = substr($html, 0, $fin) . $cab . substr($html, $fin); if ($p !== false) $p = strrpos($html, '<!--DATOS-CLIENTE-->'); }
}

// --- Datos para rellenar.js ---
$can = $d['secciones']['mas'][lugar_cancion($d)] ?? null;   // sección "Nuestra canción"
$cfg = [
    'diseno' => $clave,
    'datos' => $d,
    'fotos' => array_map(function ($id) use ($base) { return $base . 'api/foto.php?id=' . (int)$id; }, $d['fotos'] ?? []),
    'pagada' => $pagada,
    'duena' => $duena,
    'slug' => $inv['slug'],
    'token' => $duena ? $token : '',
    'publica' => url_sitio() . 'i/' . $inv['slug'],
    'api' => $base . 'api/',
    'pago' => (string)($_GET['pago'] ?? ''),
    'mp_estado' => (string)($inv['mp_estado'] ?? ''),
    'paquetes' => array_map(function ($k) { return ['clave' => $k, 'nombre' => PAQUETES[$k]['nombre'], 'precio' => precio_paquete($k), 'antes' => PAQUETES[$k]['antes']]; }, ['esencial', 'premium']),
    'prueba' => mp_es_prueba(),
    'whatsapp_negocio' => '529618021667',
    'premium' => $premium,
    'deluxe' => $pagada && ($inv['paquete'] ?? '') === 'deluxe',
    'versiones' => $editor ? array_map(function ($x) { return ['id' => $x['id'], 'nombre' => $x['nombre'], 'color' => $x['estilo']['color'] ?? '']; }, $versiones) : [],
    'a_deluxe' => $editor && ($inv['paquete'] ?? '') === 'premium' ? max(0, precio_a_deluxe()) : 0,
    'especificaciones' => $editor ? $especificaciones : '',
    'mejora' => $editor && !$premium ? max(0, precio_mejora()) : 0,
    'video' => $premium ? url_archivo($d['video'] ?? null, $base) : '',
    'cancion' => $editor ? ($can ? ['nombre' => str_replace("\n", ' · ', (string)$can['txt']), 'url' => $can['url']] : ['nombre' => (string)($d['cancion']['pedida'] ?? ''), 'url' => '']) : null,
    'fotos_ids' => $editor && $premium ? array_values(array_map('intval', $d['fotos'] ?? [])) : [],
];
$inyectar = '<script type="application/json" id="datos-cliente">' . json_encode($cfg, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP) . '</script>' . "\n"
          . ($clave === 'mariana-y-diego' ? '' : '<script src="' . htmlspecialchars($base) . 'invitaciones/rellenar-disenos.js?v=3"></script>' . "\n")
          . ($editor ? '<script src="' . htmlspecialchars($base) . 'invitaciones/premium.js?v=7"></script>' . "\n" : '')
          . '<script src="' . htmlspecialchars($base) . 'invitaciones/rellenar.js?v=31"></script>' . "\n"
          . ($editor ? '<script src="' . htmlspecialchars($base) . 'invitaciones/editor.js?v=16"></script>' . "\n" : '');
// Antes del script principal del diseño, para que el diseño ya arranque con los datos de la pareja
$html = $p !== false ? str_replace('<!--DATOS-CLIENTE-->', $inyectar, $html) : str_replace('</body>', $inyectar . '</body>', $html);

if ($pagada && !$duena) {
    try { bd()->prepare('UPDATE invitaciones SET visitas = visitas + 1, updated_at = updated_at WHERE id = ?')->execute([$inv['id']]); } catch (Throwable $e) {}
}
header('Content-Type: text/html; charset=utf-8');
header('Referrer-Policy: ' . ($duena ? 'no-referrer' : 'strict-origin-when-cross-origin'));
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
echo $html;
