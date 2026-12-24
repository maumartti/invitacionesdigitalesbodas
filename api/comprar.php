<?php
// POST /api/comprar.php
// Solo los complementos (video y dominio) se pagan aquí; los paquetes se pagan desde la invitación (pagar.php).
//   { accion:"pagar", paquete }              → crea la compra y devuelve la página de pago
//   { accion:"ver", compra }                 → ¿ya está pagada?
//   { accion:"especificaciones", compra, texto }   o   { …, slug, token, texto } desde la invitación ya pagada
require __DIR__ . '/lib/compras.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder_json(['ok' => false, 'error' => 'Usa POST'], 405);
$p = json_decode((string)file_get_contents('php://input', false, null, 0, 60000), true);
if (!is_array($p)) responder_json(['ok' => false, 'error' => 'Datos inválidos'], 400);
$accion = $p['accion'] ?? '';

try {
    asegurar_compras();

    if ($accion === 'pagar') {
        $paquete = is_string($p['paquete'] ?? null) ? $p['paquete'] : '';
        if (!es_complemento($paquete)) responder_json(['ok' => false, 'error' => 'Primero haz tu invitación y ahí mismo la pagas'], 400);
        $ip = substr((string)($_SERVER['REMOTE_ADDR'] ?? ''), 0, 45);
        $st = bd()->prepare('SELECT COUNT(*) FROM compras WHERE ip = ? AND created_at > (NOW() - INTERVAL 1 HOUR)');
        $st->execute([$ip]);
        if ((int)$st->fetchColumn() >= 30) responder_json(['ok' => false, 'error' => 'Demasiados intentos. Prueba más tarde.'], 429);

        $clave = bin2hex(random_bytes(20)); $precio = precio_compra($paquete);
        bd()->prepare('INSERT INTO compras (clave, paquete, precio, ip) VALUES (?, ?, ?, ?)')->execute([$clave, $paquete, $precio, $ip]);
        $id = (int)bd()->lastInsertId();
        $regreso = url_sitio() . 'comprar.php?c=' . $id . '.' . $clave;
        $pref = [
            'items' => [[
                'id' => (es_complemento($paquete) ? 'complemento-' : 'invitacion-') . $paquete,
                'title' => 'Invitación digital de boda · ' . (es_complemento($paquete) ? '' : 'Paquete ') . nombre_compra($paquete),
                'category_id' => 'services',
                'quantity' => 1,
                'currency_id' => 'MXN',
                'unit_price' => $precio,
            ]],
            'external_reference' => 'compra:' . $id,
            'back_urls' => ['success' => $regreso . '&pago=listo', 'pending' => $regreso . '&pago=pendiente', 'failure' => $regreso . '&pago=fallo'],
            'statement_descriptor' => 'INVITACIONES BODAS',
        ];
        // Mercado Pago solo avisa a direcciones públicas (no a localhost)
        if (!preg_match('/^(localhost|127\.|\[::1\])/', $_SERVER['HTTP_HOST'] ?? '')) { $pref['notification_url'] = url_sitio() . 'api/mp-aviso.php'; $pref['auto_return'] = 'approved'; }
        $r = mp_api('POST', '/checkout/preferences', $pref, ['X-Idempotency-Key: ' . bin2hex(random_bytes(16))]);
        $ir = mp_es_prueba() ? ($r['sandbox_init_point'] ?? $r['init_point'] ?? '') : ($r['init_point'] ?? '');
        if (!$ir) throw new RuntimeException('Mercado Pago no devolvió la página de pago');
        responder_json(['ok' => true, 'ir' => $ir]);
    }

    if ($accion === 'ver') {
        $c = compra_por_enlace($p['compra'] ?? null);
        if (!$c) responder_json(['ok' => false, 'error' => 'No encontramos tu compra'], 404);
        responder_json(['ok' => true, 'paquete' => nombre_compra($c['paquete']), 'pagada' => (int)$c['pagada'] === 1,
                        'proceso' => in_array($c['mp_estado'], ['pending', 'in_process'], true), 'usada' => $c['invitacion_id'] !== null]);
    }

    if ($accion === 'especificaciones') {
        $texto = limpiar_especificaciones($p['texto'] ?? '');
        if (isset($p['compra'])) {
            $c = compra_por_enlace($p['compra']);
            if (!$c || (int)$c['pagada'] !== 1) responder_json(['ok' => false, 'error' => 'No encontramos tu compra'], 403);
            if ($texto === '' && es_complemento($c['paquete'])) responder_json(['ok' => false, 'error' => 'Escribe los datos que te pedimos'], 400);
            bd()->prepare('UPDATE compras SET atendida = IF(especificaciones <=> ?, atendida, 0), especificaciones = ? WHERE id = ?')->execute([$texto, $texto, $c['id']]);
            if ($c['invitacion_id'] !== null) guardar_especificaciones((int)$c['invitacion_id'], $texto);
            responder_json(['ok' => true]);
        }
        $slug = is_string($p['slug'] ?? null) ? $p['slug'] : ''; $token = is_string($p['token'] ?? null) ? $p['token'] : '';
        $st = bd()->prepare('SELECT id, token_edicion, pagada FROM invitaciones WHERE slug = ? AND datos IS NOT NULL');
        $st->execute([$slug]);
        $inv = $st->fetch();
        if (!$inv || $token === '' || !hash_equals((string)$inv['token_edicion'], hash('sha256', $token))) responder_json(['ok' => false, 'error' => 'Este enlace no permite editar'], 403);
        if ((int)$inv['pagada'] !== 1) responder_json(['ok' => false, 'error' => 'Primero falta pagarla'], 402);
        guardar_especificaciones((int)$inv['id'], $texto);
        responder_json(['ok' => true]);
    }
    responder_json(['ok' => false, 'error' => 'Datos inválidos'], 400);
} catch (Throwable $e) {
    error_log('comprar.php: ' . $e->getMessage());
    responder_json(['ok' => false, 'error' => $accion === 'pagar' ? 'No se pudo abrir el pago. Intenta de nuevo en un momento.' : 'No se pudo guardar. Intenta de nuevo.'], 502);
}
