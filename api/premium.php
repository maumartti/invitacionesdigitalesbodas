<?php
// Paquete Premium: hasta 20 fotos en la galería, el video y la canción que pide la pareja.
// POST con encabezados X-Slug y X-Clave (la clave de la pareja).
//   ?accion=fotos          { fotos: [números en su orden] }
//   ?accion=cancion        { pedida: "Canción – Artista" }
//   ?accion=quitar-video
//   ?accion=iniciar|pedazo|terminar   → subir el video (lib/archivos.php)
require __DIR__ . '/lib/formulario.php';
require_once __DIR__ . '/lib/archivos.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder_json(['ok' => false, 'error' => 'Usa POST'], 405);
$slug = (string)($_SERVER['HTTP_X_SLUG'] ?? ''); $token = (string)($_SERVER['HTTP_X_CLAVE'] ?? '');
if ($slug === '' || $token === '') responder_json(['ok' => false, 'error' => 'Datos inválidos'], 400);

try {
    $st = bd()->prepare('SELECT id, token_edicion, pagada, paquete FROM invitaciones WHERE slug = ?');
    $st->execute([$slug]);
    $inv = $st->fetch();
    if (!$inv || !hash_equals((string)$inv['token_edicion'], hash('sha256', $token))) responder_json(['ok' => false, 'error' => 'Este enlace no permite editar'], 403);
    if ((int)$inv['pagada'] !== 1 || $inv['paquete'] !== 'premium') responder_json(['ok' => false, 'error' => 'Esto viene en el paquete Premium'], 402);
    $id = (int)$inv['id'];
    $accion = (string)($_GET['accion'] ?? '');

    if ($accion === 'fotos') {
        $p = json_decode(file_get_contents('php://input'), true);
        $ids = array_values(array_unique(array_filter(array_map('intval', is_array($p['fotos'] ?? null) ? $p['fotos'] : []), function ($n) { return $n > 0; })));
        if (count($ids) > FOTOS_PREMIUM) responder_json(['ok' => false, 'error' => 'Son hasta ' . FOTOS_PREMIUM . ' fotos'], 400);
        if ($ids) {   // solo fotos subidas a esta misma invitación
            $st = bd()->prepare('SELECT id FROM invitacion_fotos WHERE invitacion_id = ? AND id IN (' . implode(',', array_fill(0, count($ids), '?')) . ')');
            $st->execute(array_merge([$id], $ids));
            $mias = array_map('intval', $st->fetchAll(PDO::FETCH_COLUMN));
            $ids = array_values(array_filter($ids, function ($n) use ($mias) { return in_array($n, $mias, true); }));
        }
        cambiar_datos($id, function ($d) use ($ids) { $d['fotos'] = $ids; return $d; });
        responder_json(['ok' => true, 'fotos' => $ids]);
    }
    if ($accion === 'cancion') {
        $p = json_decode(file_get_contents('php://input'), true);
        $t = txt($p['pedida'] ?? '', 160);
        if ($t === '') responder_json(['ok' => false, 'error' => 'Escribe la canción y el artista'], 400);
        cambiar_datos($id, function ($d) use ($t) { $c = is_array($d['cancion'] ?? null) ? $d['cancion'] : []; if (($c['pedida'] ?? '') !== $t) { $c['pedida'] = $t; $c['fecha'] = date('Y-m-d H:i'); $c['falta'] = true; } $d['cancion'] = $c; return $d; });
        responder_json(['ok' => true]);
    }
    if ($accion === 'quitar-video') {
        cambiar_datos($id, function ($d) { unset($d['video']); return $d; });
        limpiar_archivos($id, 'video');
        responder_json(['ok' => true]);
    }
    recibir_archivo($id, 'video');
} catch (Throwable $e) {
    error_log('premium.php: ' . $e->getMessage());
    responder_json(['ok' => false, 'error' => 'No se pudo guardar. Intenta de nuevo.'], 500);
}
