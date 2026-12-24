<?php
// POST /api/guardar.php
// Crea una invitación nueva (devuelve su URL propia y su enlace secreto para editar)
// o actualiza una existente (con su slug y su token).
require __DIR__ . '/lib/bd.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder_json(['ok' => false, 'error' => 'Usa POST'], 405);

$crudo = file_get_contents('php://input');
if (strlen($crudo) > 38 * 1024 * 1024) responder_json(['ok' => false, 'error' => 'La invitación pesa demasiado. Usa menos fotos o más ligeras.'], 413);
$p = json_decode($crudo, true);
if (!is_array($p)) responder_json(['ok' => false, 'error' => 'Datos inválidos'], 400);

$claveP    = (string)($p['plantilla'] ?? '');
$contenido = (string)($p['contenido'] ?? '');
$aj        = is_array($p['ajustes'] ?? null) ? $p['ajustes'] : [];
$slug      = (string)($p['slug'] ?? '');
$token     = (string)($p['token'] ?? '');

if ($contenido === '' || strlen($contenido) < 200) responder_json(['ok' => false, 'error' => 'La invitación está vacía'], 400);

try {
    $pdo = bd();
    $plantilla = plantilla_por_clave($claveP);
    if (!$plantilla || !$plantilla['editable']) responder_json(['ok' => false, 'error' => 'Ese diseño no se puede guardar'], 400);

    // Solo las opciones conocidas del editor
    $ajustes = [
        'fecha'    => preg_match('/^\d{4}-\d\d-\d\dT\d\d:\d\d$/', (string)($aj['fecha'] ?? '')) ? $aj['fecha'] : null,
        'zona'     => preg_match('/^[+-]\d\d:\d\d$/', (string)($aj['zona'] ?? '')) ? $aj['zona'] : '-06:00',
        'whatsapp' => substr(preg_replace('/\D/', '', (string)($aj['whatsapp'] ?? '')), 0, 15),
        'pases'    => max(1, min(50, (int)($aj['pases'] ?? 4))),
        'cancion'  => preg_match('/^[a-z0-9-]{1,40}$/', (string)($aj['cancion'] ?? '')) ? $aj['cancion'] : 'cancion-1',
    ];

    // Nombre del bebé / festejado (lo que esté en la portada)
    $nombre = '';
    if (preg_match('#<h1[^>]*>(.*?)</h1>#is', $contenido, $m)) $nombre = trim(html_entity_decode(strip_tags($m[1]), ENT_QUOTES, 'UTF-8'));
    $nombre = mb_substr($nombre, 0, 120);

    $pdo->beginTransaction();

    if ($slug !== '') {
        // ---------- Actualizar ----------
        $st = $pdo->prepare('SELECT * FROM invitaciones WHERE slug = ? FOR UPDATE');
        $st->execute([$slug]);
        $inv = $st->fetch();
        if (!$inv || !hash_equals($inv['token_edicion'], hash('sha256', $token))) {
            $pdo->rollBack();
            responder_json(['ok' => false, 'error' => 'No tienes permiso para editar esta invitación'], 403);
        }
        $id = (int)$inv['id'];
        $nuevo = false;
    } else {
        // ---------- Crear ----------
        $ip = $_SERVER['REMOTE_ADDR'] ?? '';
        $st = $pdo->prepare('SELECT COUNT(*) FROM invitaciones WHERE ip_creacion = ? AND created_at > (NOW() - INTERVAL 1 HOUR)');
        $st->execute([$ip]);
        if ((int)$st->fetchColumn() >= 30) { $pdo->rollBack(); responder_json(['ok' => false, 'error' => 'Demasiadas invitaciones nuevas. Intenta más tarde.'], 429); }

        $base = slugificar(($plantilla['tipo'] === 'bautizo' ? 'bautizo-' : '') . ($nombre ?: 'invitacion'));
        $slug = $base;
        $existe = $pdo->prepare('SELECT 1 FROM invitaciones WHERE slug = ?');
        for ($i = 0; $i < 20; $i++) {
            $existe->execute([$slug]);
            if (!$existe->fetchColumn()) break;
            $slug = $base . '-' . substr(bin2hex(random_bytes(3)), 0, 5);
        }
        $token = bin2hex(random_bytes(24));
        $pdo->prepare('INSERT INTO invitaciones (plantilla_id, slug, token_edicion, contenido_html, ip_creacion) VALUES (?, ?, ?, ?, ?)')
            ->execute([$plantilla['id'], $slug, hash('sha256', $token), '', $ip]);
        $id = (int)$pdo->lastInsertId();
        $nuevo = true;
    }

    // ---------- Fotos nuevas: salen del HTML y se guardan aparte ----------
    $insFoto = $pdo->prepare('INSERT INTO invitacion_fotos (invitacion_id, sha1, mime, bytes, datos) VALUES (?, ?, ?, ?, ?)
                              ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)');
    $error = null;
    $contenido = preg_replace_callback('#data:image/(jpeg|png|webp|gif);base64,([A-Za-z0-9+/=]+)#', function ($m) use ($insFoto, $id, &$error) {
        $bin = base64_decode($m[2], true);
        if ($bin === false || strlen($bin) > 8 * 1024 * 1024 || !@getimagesizefromstring($bin)) { $error = 'Una de las fotos no es válida'; return ''; }
        $insFoto->execute([$id, sha1($bin), 'image/' . $m[1], strlen($bin), $bin]);
        return '{{BASE}}api/foto.php?id=' . bd()->lastInsertId();
    }, $contenido);
    if ($error) { $pdo->rollBack(); responder_json(['ok' => false, 'error' => $error], 400); }

    // Rutas del sitio → relativas o marcadas, para que sigan sirviendo si el sitio cambia de lugar
    $b = preg_quote(base_url(), '#');
    $contenido = preg_replace('#(?:https?://[^/"\'\s]+)?' . $b . 'api/foto\.php#', '{{BASE}}api/foto.php', $contenido);
    $contenido = preg_replace('#(?<=["\'(])(?:https?://[^/"\'\s]+)?' . $b . 'invitaciones/(?=(?:[\w-]+-img|musica)/)#', '', $contenido);
    $contenido = limpiar_contenido($contenido);

    $fecha = $ajustes['fecha'] ? str_replace('T', ' ', $ajustes['fecha']) . ':00' : null;
    $pdo->prepare('UPDATE invitaciones SET contenido_html = ?, ajustes = ?, nombre_festejado = ?, titulo = ?, fecha_evento = ?,
                   whatsapp = ?, pases_default = ?, cancion = ? WHERE id = ?')
        ->execute([$contenido, json_encode($ajustes, JSON_UNESCAPED_UNICODE), $nombre ?: null,
                   $nombre ? 'Mi Bautizo · ' . $nombre : null, $fecha, $ajustes['whatsapp'] ?: null,
                   $ajustes['pases'], $ajustes['cancion'], $id]);

    // Fotos que ya no se usan
    preg_match_all('#api/foto\.php\?id=(\d+)#', $contenido, $usadas);
    $ids = array_map('intval', $usadas[1]);
    $sql = 'DELETE FROM invitacion_fotos WHERE invitacion_id = ?' . ($ids ? ' AND id NOT IN (' . implode(',', $ids) . ')' : '');
    $pdo->prepare($sql)->execute([$id]);

    $pdo->commit();

    $esquema = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https') ? 'https' : 'http';
    $url = $esquema . '://' . ($_SERVER['HTTP_HOST'] ?? 'invitacionesdigitalesbodas.mx') . base_url() . 'i/' . $slug;
    $r = ['ok' => true, 'nuevo' => $nuevo, 'slug' => $slug, 'url' => $url];
    if ($nuevo) { $r['token'] = $token; $r['editar'] = $url . '?editar=' . $token; }
    responder_json($r);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    error_log('guardar.php: ' . $e->getMessage());
    responder_json(['ok' => false, 'error' => error_bd($e)], 500);
}
