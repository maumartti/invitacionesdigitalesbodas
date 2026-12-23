<?php
// GET /api/archivo.php?id=N&k=CLAVE  → video o canción de una invitación Premium.
// Entrega por partes (Range): sin eso el iPhone no reproduce ni deja adelantar.
require __DIR__ . '/lib/archivos.php';

$id = (int)($_GET['id'] ?? 0); $k = (string)($_GET['k'] ?? '');
try {
    $st = bd()->prepare('SELECT clave, mime, bytes FROM invitacion_archivos WHERE id = ? AND listo = 1');
    $st->execute([$id]);
    $a = $st->fetch();
} catch (Throwable $e) { http_response_code(404); exit; }
if (!$a || !hash_equals($a['clave'], $k)) { http_response_code(404); exit; }

$total = (int)$a['bytes']; $ini = 0; $fin = $total - 1;
header('Accept-Ranges: bytes');
header('Content-Type: ' . $a['mime']);
header('X-Content-Type-Options: nosniff');
header('Cache-Control: public, max-age=31536000, immutable');
if (preg_match('/^bytes=(\d*)-(\d*)$/', (string)($_SERVER['HTTP_RANGE'] ?? ''), $m) && $m[1] . $m[2] !== '') {
    if ($m[1] === '') $ini = max(0, $total - (int)$m[2]);
    else { $ini = (int)$m[1]; if ($m[2] !== '') $fin = min($fin, (int)$m[2]); }
    if ($ini > $fin || $ini >= $total) { http_response_code(416); header('Content-Range: bytes */' . $total); exit; }
    http_response_code(206);
    header('Content-Range: bytes ' . $ini . '-' . $fin . '/' . $total);
}
header('Content-Length: ' . ($fin - $ini + 1));
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'HEAD') exit;

@set_time_limit(0);
while (ob_get_level()) ob_end_clean();
$st = bd()->prepare('SELECT datos FROM invitacion_archivo_pedazos WHERE archivo_id = ? AND n = ?');
for ($p = $ini; $p <= $fin; ) {
    $n = intdiv($p, PEDAZO); $desde = $p - $n * PEDAZO;
    $st->execute([$id, $n]);
    $b = $st->fetchColumn(); $st->closeCursor();
    if ($b === false) exit;
    $b = substr($b, $desde, $fin - $p + 1);
    if ($b === '' || $b === false) exit;
    echo $b; flush();
    if (connection_aborted()) exit;
    $p += strlen($b);
}
