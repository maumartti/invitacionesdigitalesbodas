<?php
// POST /api/crear.php   { diseno, datos:{…}, fotos:[dataURL…], correo }
// Guarda las respuestas del formulario y devuelve el enlace privado para ver la invitación.
require __DIR__ . '/lib/compras.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder_json(['ok' => false, 'error' => 'Usa POST'], 405);
$crudo = file_get_contents('php://input');
if (strlen($crudo) > 38 * 1024 * 1024) responder_json(['ok' => false, 'error' => 'Las fotos pesan demasiado. Sube menos fotos.'], 413);
$p = json_decode($crudo, true);
if (!is_array($p) || !is_array($p['datos'] ?? null)) responder_json(['ok' => false, 'error' => 'Datos inválidos'], 400);

$diseno = (string)($p['diseno'] ?? '');
if (!isset(DISENOS_FORMULARIO[$diseno])) responder_json(['ok' => false, 'error' => 'Ese diseño todavía no tiene formulario'], 400);

$datos = limpiar_datos($p['datos']);
$faltan = [];
foreach (['novia' => 'el nombre de la novia', 'novio' => 'el nombre del novio', 'fecha' => 'la fecha', 'hora' => 'la hora',
          'ceremonia_lugar' => 'el lugar de la ceremonia', 'recepcion_lugar' => 'el lugar de la recepción', 'whatsapp' => 'tu WhatsApp'] as $k => $n)
    if ($datos[$k] === '') $faltan[] = $n;
if (strlen($datos['whatsapp']) > 0 && strlen($datos['whatsapp']) < 10) $faltan[] = 'un WhatsApp de 10 dígitos';
if (!$datos['confirmar']) $faltan = array_values(array_diff($faltan, ['tu WhatsApp']));
if ($faltan) responder_json(['ok' => false, 'error' => 'Falta ' . implode(', ', $faltan) . '.'], 400);
$datos['whatsapp'] = whatsapp_completo($datos['whatsapp']);
$correo = filter_var(trim((string)($p['correo'] ?? '')), FILTER_VALIDATE_EMAIL) ?: null;

$fotos = is_array($p['fotos'] ?? null) ? array_slice($p['fotos'], 0, 10) : [];

try {
    asegurar_esquema_formulario();
    $pdo = bd();
    $plantilla = plantilla_por_clave($diseno);
    if (!$plantilla) responder_json(['ok' => false, 'error' => 'Diseño no encontrado'], 400);

    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    $st = $pdo->prepare('SELECT COUNT(*) FROM invitaciones WHERE ip_creacion = ? AND created_at > (NOW() - INTERVAL 1 HOUR)');
    $st->execute([$ip]);
    if ((int)$st->fetchColumn() >= 30) responder_json(['ok' => false, 'error' => 'Demasiadas invitaciones nuevas. Intenta más tarde.'], 429);

    $pdo->beginTransaction();
    $base = slugificar($datos['novia'] . '-y-' . $datos['novio']);
    $slug = $base;
    $existe = $pdo->prepare('SELECT 1 FROM invitaciones WHERE slug = ?');
    for ($i = 0; $i < 20; $i++) {
        $existe->execute([$slug]);
        if (!$existe->fetchColumn()) break;
        $slug = $base . '-' . substr(bin2hex(random_bytes(3)), 0, 5);
    }
    $token = bin2hex(random_bytes(24));
    $titulo = $datos['novia'] . ' & ' . $datos['novio'] . ' · Nos casamos';
    $fechaEvento = $datos['fecha'] . ' ' . $datos['hora'] . ':00';
    $pdo->prepare('INSERT INTO invitaciones (plantilla_id, slug, token_edicion, contenido_html, ip_creacion, nombre_festejado, titulo, fecha_evento, whatsapp, correo)
                   VALUES (?, ?, ?, \'\', ?, ?, ?, ?, ?, ?)')
        ->execute([$plantilla['id'], $slug, hash('sha256', $token), $ip, mb_substr($datos['novia'] . ' & ' . $datos['novio'], 0, 120), $titulo, $fechaEvento, $datos['whatsapp'], $correo]);
    $id = (int)$pdo->lastInsertId();

    // Fotos: se guardan aparte y la invitación solo guarda su número
    $insFoto = $pdo->prepare('INSERT INTO invitacion_fotos (invitacion_id, sha1, mime, bytes, datos) VALUES (?, ?, ?, ?, ?)
                              ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)');
    $ids = [];
    foreach ($fotos as $f) {
        if (!is_string($f) || !preg_match('#^data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$#', $f, $m)) continue;
        $bin = base64_decode($m[2], true);
        if ($bin === false || strlen($bin) > 8 * 1024 * 1024 || !@getimagesizefromstring($bin)) continue;
        $insFoto->execute([$id, sha1($bin), 'image/' . $m[1], strlen($bin), $bin]);
        $ids[] = (int)$pdo->lastInsertId();
    }
    $datos['fotos'] = array_values(array_unique($ids));

    $pdo->prepare('UPDATE invitaciones SET datos = ? WHERE id = ?')->execute([json_encode($datos, JSON_UNESCAPED_UNICODE), $id]);
    $pdo->commit();

    // ¿Ya había pagado su paquete desde la página? Entonces la invitación nace pagada
    $usada = false;
    if (!empty($p['compra'])) {
        try { asegurar_compras(); $compra = compra_por_enlace($p['compra']); $usada = $compra && usar_compra($compra, $id); }
        catch (Throwable $e) { error_log('crear.php compra: ' . $e->getMessage()); }
    }

    $vista = url_sitio() . 'i/' . $slug . '?t=' . $token;
    responder_json(['ok' => true, 'slug' => $slug, 'token' => $token, 'compra_usada' => $usada, 'vista' => $vista, 'publica' => url_sitio() . 'i/' . $slug,
                    'precio' => precio_paquete('esencial'), 'antes' => PAQUETES['esencial']['antes'], 'prueba' => mp_es_prueba()]);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    error_log('crear.php: ' . $e->getMessage());
    responder_json(['ok' => false, 'error' => error_bd($e)], 500);
}
