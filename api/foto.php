<?php
// GET /api/foto.php?id=N  → foto subida por un cliente
require __DIR__ . '/lib/bd.php';

$id = (int)($_GET['id'] ?? 0);
if ($id <= 0) { http_response_code(404); exit; }
try {
    $st = bd()->prepare('SELECT mime, datos, sha1 FROM invitacion_fotos WHERE id = ?');
    $st->execute([$id]);
    $f = $st->fetch();
} catch (Throwable $e) { http_response_code(503); exit; }
if (!$f) { http_response_code(404); exit; }

$etag = '"' . $f['sha1'] . '"';
header('ETag: ' . $etag);
header('Cache-Control: public, max-age=31536000, immutable');
if (($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $etag) { http_response_code(304); exit; }
header('Content-Type: ' . (in_array($f['mime'], ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], true) ? $f['mime'] : 'application/octet-stream'));
header('X-Content-Type-Options: nosniff');
header('Content-Length: ' . strlen($f['datos']));
echo $f['datos'];
