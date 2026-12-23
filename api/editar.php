<?php
// POST /api/editar.php   { slug, token, estilo:{color, letra, ft, fx} | null, textos:[{o, n, t}…], secciones:{o, q, mas}, fotos:{clave:id}, enlaces:{clave:url}, fecha, hora, whatsapp }
// Guarda el color, las letras y los textos que cambió la pareja. Solo con su clave y con la invitación ya pagada.
require __DIR__ . '/lib/formulario.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder_json(['ok' => false, 'error' => 'Usa POST'], 405);
$crudo = file_get_contents('php://input');
if (strlen($crudo) > 400 * 1024) responder_json(['ok' => false, 'error' => 'Son demasiados cambios'], 413);
$p = json_decode($crudo, true);
$slug = is_array($p) && is_string($p['slug'] ?? null) ? $p['slug'] : '';
$token = is_array($p) && is_string($p['token'] ?? null) ? $p['token'] : '';
if ($slug === '' || $token === '') responder_json(['ok' => false, 'error' => 'Datos inválidos'], 400);

try {
    $pdo = bd();
    $pdo->beginTransaction();   // para no pisar la foto, el video o la canción que se guarden al mismo tiempo
    $st = $pdo->prepare('SELECT id, token_edicion, pagada, datos FROM invitaciones WHERE slug = ? FOR UPDATE');
    $st->execute([$slug]);
    $inv = $st->fetch();
    if (!$inv || !hash_equals((string)$inv['token_edicion'], hash('sha256', $token))) responder_json(['ok' => false, 'error' => 'Este enlace no permite editar'], 403);
    if ((int)$inv['pagada'] !== 1) responder_json(['ok' => false, 'error' => 'Podrás editarla cuando esté pagada'], 402);

    $d = json_decode((string)$inv['datos'], true);
    if (!is_array($d)) responder_json(['ok' => false, 'error' => 'Esta invitación no se puede editar'], 400);
    unset($d['estilo'], $d['textos'], $d['secciones'], $d['fotos_ed'], $d['enlaces']);
    $estilo = limpiar_estilo($p['estilo'] ?? null);
    $textos = limpiar_textos($p['textos'] ?? null);
    if ($estilo) $d['estilo'] = $estilo;
    if ($textos) $d['textos'] = $textos;
    $secciones = limpiar_secciones($p['secciones'] ?? null);
    if ($secciones) $d['secciones'] = $secciones;
    $fotos = limpiar_fotos_ed($p['fotos'] ?? null, (int)$inv['id']);
    if ($fotos) $d['fotos_ed'] = $fotos;
    $enlaces = limpiar_enlaces($p['enlaces'] ?? null);
    if ($enlaces) $d['enlaces'] = $enlaces;
    // Fecha, hora y WhatsApp de confirmaciones
    if (preg_match('/^\d{4}-\d\d-\d\d$/', (string)($p['fecha'] ?? '')) && strtotime($p['fecha'])) $d['fecha'] = $p['fecha'];
    if (preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', (string)($p['hora'] ?? ''))) $d['hora'] = $p['hora'];
    $wa = preg_replace('/\D/', '', is_string($p['whatsapp'] ?? null) ? $p['whatsapp'] : '');
    if (strlen($wa) >= 10 && strlen($wa) <= 15) $d['whatsapp'] = $wa;
    $pdo->prepare('UPDATE invitaciones SET datos = ? WHERE id = ?')->execute([json_encode($d, JSON_UNESCAPED_UNICODE), $inv['id']]);
    $pdo->commit();
    responder_json(['ok' => true]);
} catch (Throwable $e) {
    error_log('editar.php: ' . $e->getMessage());
    responder_json(['ok' => false, 'error' => 'No se pudo guardar. Intenta de nuevo.'], 500);
}
