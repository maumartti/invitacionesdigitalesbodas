<?php
// POST /api/editar-foto.php   { slug, token, foto: dataURL }  → { ok, id }
// Sube una foto para cambiar una de la invitación. Solo con la clave de la pareja y ya pagada.
require __DIR__ . '/lib/formulario.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder_json(['ok' => false, 'error' => 'Usa POST'], 405);
$crudo = file_get_contents('php://input');
if (strlen($crudo) > 11 * 1024 * 1024) responder_json(['ok' => false, 'error' => 'La foto pesa demasiado'], 413);
$p = json_decode($crudo, true);
$slug = is_array($p) && is_string($p['slug'] ?? null) ? $p['slug'] : '';
$token = is_array($p) && is_string($p['token'] ?? null) ? $p['token'] : '';
$foto = is_array($p) && is_string($p['foto'] ?? null) ? $p['foto'] : '';
if ($slug === '' || $token === '') responder_json(['ok' => false, 'error' => 'Datos inválidos'], 400);

try {
    $pdo = bd();
    $st = $pdo->prepare('SELECT id, token_edicion, pagada FROM invitaciones WHERE slug = ?');
    $st->execute([$slug]);
    $inv = $st->fetch();
    if (!$inv || !hash_equals((string)$inv['token_edicion'], hash('sha256', $token))) responder_json(['ok' => false, 'error' => 'Este enlace no permite editar'], 403);
    if ((int)$inv['pagada'] !== 1) responder_json(['ok' => false, 'error' => 'Podrás editarla cuando esté pagada'], 402);

    if (!preg_match('#^data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$#', $foto, $m)) responder_json(['ok' => false, 'error' => 'Esa foto no se puede usar. Prueba con otra.'], 400);
    $bin = base64_decode($m[2], true);
    $info = $bin !== false ? @getimagesizefromstring($bin) : false;
    if (!$info || strlen($bin) > 8 * 1024 * 1024 || !in_array($info['mime'], ['image/jpeg', 'image/png', 'image/webp'], true)) responder_json(['ok' => false, 'error' => 'Esa foto no se puede usar. Prueba con otra.'], 400);

    $st = $pdo->prepare('SELECT COUNT(*) FROM invitacion_fotos WHERE invitacion_id = ?');
    $st->execute([$inv['id']]);
    if ((int)$st->fetchColumn() >= 120) responder_json(['ok' => false, 'error' => 'Ya subiste muchas fotos a esta invitación'], 429);

    $pdo->prepare('INSERT INTO invitacion_fotos (invitacion_id, sha1, mime, bytes, datos) VALUES (?, ?, ?, ?, ?)
                   ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)')->execute([$inv['id'], sha1($bin), $info['mime'], strlen($bin), $bin]);
    responder_json(['ok' => true, 'id' => (int)$pdo->lastInsertId()]);
} catch (Throwable $e) {
    error_log('editar-foto.php: ' . $e->getMessage());
    responder_json(['ok' => false, 'error' => 'No se pudo subir la foto. Intenta de nuevo.'], 500);
}
