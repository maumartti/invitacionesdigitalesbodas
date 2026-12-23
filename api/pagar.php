<?php
// POST /api/pagar.php  { slug, token, paquete: "esencial" | "premium" }
// Crea el cobro en Mercado Pago y devuelve la página de pago.
require __DIR__ . '/lib/formulario.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder_json(['ok' => false, 'error' => 'Usa POST'], 405);
$p = json_decode(file_get_contents('php://input'), true);
if (!is_array($p)) responder_json(['ok' => false, 'error' => 'Datos inválidos'], 400);
$slug = (string)($p['slug'] ?? ''); $token = (string)($p['token'] ?? ''); $paquete = (string)($p['paquete'] ?? '');
if (!isset(PAQUETES[$paquete])) responder_json(['ok' => false, 'error' => 'Elige un paquete'], 400);

try {
    asegurar_esquema_formulario();
    $st = bd()->prepare('SELECT id, slug, token_edicion, pagada, paquete, nombre_festejado, correo FROM invitaciones WHERE slug = ? AND datos IS NOT NULL');
    $st->execute([$slug]);
    $inv = $st->fetch();
    if (!$inv || !hash_equals($inv['token_edicion'], hash('sha256', $token))) responder_json(['ok' => false, 'error' => 'No encontramos tu invitación'], 403);
    // Ya pagó Esencial y quiere Premium: paga solo la diferencia
    $mejora = (int)$inv['pagada'] === 1 && $inv['paquete'] !== 'premium' && $paquete === 'premium' && precio_mejora() > 0;
    if ((int)$inv['pagada'] === 1 && !$mejora) responder_json(['ok' => true, 'pagada' => true]);

    $vista = url_sitio() . 'i/' . $inv['slug'] . '?t=' . $token;
    $precio = $mejora ? precio_mejora() : precio_paquete($paquete);
    $pref = [
        'items' => [[
            'id' => 'invitacion-' . $paquete,
            'title' => $mejora ? 'Invitación digital de boda · Cambio a Premium' : 'Invitación digital de boda · Paquete ' . PAQUETES[$paquete]['nombre'],
            'description' => $inv['nombre_festejado'],
            'category_id' => 'services',
            'quantity' => 1,
            'currency_id' => 'MXN',
            'unit_price' => $precio,
        ]],
        'external_reference' => 'inv:' . $inv['id'] . ':' . ($mejora ? 'mejora' : $paquete),
        'back_urls' => ['success' => $vista . '&pago=listo', 'pending' => $vista . '&pago=pendiente', 'failure' => $vista . '&pago=fallo'],
        'auto_return' => 'approved',
        'statement_descriptor' => 'INVITACIONES BODAS',
    ];
    if ($inv['correo']) $pref['payer'] = ['email' => $inv['correo']];
    // Mercado Pago solo avisa a direcciones públicas (no a localhost)
    $host = $_SERVER['HTTP_HOST'] ?? '';
    if (!preg_match('/^(localhost|127\.|\[::1\])/', $host)) $pref['notification_url'] = url_sitio() . 'api/mp-aviso.php';
    else unset($pref['auto_return']);   // en la compu local Mercado Pago no acepta regresar solo

    $r = mp_api('POST', '/checkout/preferences', $pref, ['X-Idempotency-Key: ' . bin2hex(random_bytes(16))]);
    $ir = mp_es_prueba() ? ($r['sandbox_init_point'] ?? $r['init_point'] ?? '') : ($r['init_point'] ?? '');
    if (!$ir) throw new RuntimeException('Mercado Pago no devolvió la página de pago');
    responder_json(['ok' => true, 'ir' => $ir, 'prueba' => mp_es_prueba()]);
} catch (Throwable $e) {
    error_log('pagar.php: ' . $e->getMessage());
    responder_json(['ok' => false, 'error' => 'No se pudo abrir el pago. Intenta de nuevo en un momento.'], 502);
}
