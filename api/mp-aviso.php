<?php
// Mercado Pago avisa aquí cuando cambia un pago (notification_url).
// No se confía en lo que llega: se vuelve a preguntar el pago a Mercado Pago con nuestra clave.
require __DIR__ . '/lib/formulario.php';

$cuerpo = json_decode(file_get_contents('php://input') ?: '', true);
$tipo = (string)($_GET['type'] ?? $_GET['topic'] ?? ($cuerpo['type'] ?? $cuerpo['topic'] ?? ''));
$id = (string)($_GET['data_id'] ?? $_GET['data.id'] ?? ($cuerpo['data']['id'] ?? $_GET['id'] ?? ''));

if ($tipo === 'payment' && $id !== '') {
    try { verificar_pago($id); }
    catch (Throwable $e) {
        error_log('mp-aviso.php: ' . $e->getMessage());
        if (strpos($e->getMessage(), 'Mercado Pago 404') !== 0) { http_response_code(500); exit; }   // 500 = que Mercado Pago vuelva a avisar
    }
}
http_response_code(200);
echo 'ok';
