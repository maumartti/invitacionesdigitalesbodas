<?php
// Paquetes que se pagan desde la página, antes de hacer la invitación.
// La compra se guarda aquí y, cuando la pareja llena el formulario, su invitación ya nace pagada.
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === basename(__FILE__)) { http_response_code(404); exit; }
require_once __DIR__ . '/formulario.php';
require_once __DIR__ . '/archivos.php';

const ESPECIFICACIONES_MAX = 2000;
// Se pagan aparte y los hace el negocio a mano: no crean ni desbloquean ninguna invitación
const COMPLEMENTOS = [
    'video'   => ['nombre' => 'Video de tu invitación', 'precio_env' => 'PRECIO_VIDEO',   'precio' => 299],
    'dominio' => ['nombre' => 'Dominio propio por 1 año', 'precio_env' => 'PRECIO_DOMINIO', 'precio' => 1200],
];
function es_complemento($k): bool { return is_string($k) && isset(COMPLEMENTOS[$k]); }
function se_vende($k): bool { return is_string($k) && (isset(PAQUETES[$k]) || isset(COMPLEMENTOS[$k])); }
function nombre_compra(string $k): string { return PAQUETES[$k]['nombre'] ?? COMPLEMENTOS[$k]['nombre'] ?? $k; }
function precio_compra(string $k): float {
    if (!es_complemento($k)) return precio_paquete($k);
    $v = (float)env(COMPLEMENTOS[$k]['precio_env'], COMPLEMENTOS[$k]['precio']);
    return $v > 0 ? $v : (float)COMPLEMENTOS[$k]['precio'];
}

function asegurar_compras(): void {
    bd()->exec('CREATE TABLE IF NOT EXISTS compras (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, clave CHAR(40) NOT NULL, paquete VARCHAR(20) NOT NULL, precio DECIMAL(10,2) NOT NULL,
        pagada TINYINT(1) NOT NULL DEFAULT 0, mp_pago_id VARCHAR(40) NULL, mp_estado VARCHAR(30) NULL, correo VARCHAR(160) NULL,
        especificaciones TEXT NULL, invitacion_id BIGINT UNSIGNED NULL, ip VARCHAR(45) NOT NULL DEFAULT \'\',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, pagada_at TIMESTAMP NULL,
        KEY por_invitacion (invitacion_id), KEY por_pago (pagada, invitacion_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
    if (!bd()->query("SHOW COLUMNS FROM compras LIKE 'atendida'")->fetch()) bd()->exec('ALTER TABLE compras ADD COLUMN atendida TINYINT(1) NOT NULL DEFAULT 0');
}

// $c = "12.clave" (lo que lleva el enlace de la pareja)
function compra_por_enlace($c): ?array {
    if (!is_string($c) || !preg_match('/^(\d{1,9})\.([a-f0-9]{40})$/', $c, $m)) return null;
    $st = bd()->prepare('SELECT * FROM compras WHERE id = ?');
    $st->execute([(int)$m[1]]);
    $f = $st->fetch();
    return $f && hash_equals($f['clave'], $m[2]) ? $f : null;
}

// $p = el pago como lo contesta Mercado Pago. Solo cuenta si está aprobado, en pesos y completo.
function aplicar_compra(int $id, array $p, string $pagoId): string {
    $st = bd()->prepare('SELECT precio FROM compras WHERE id = ?');
    $st->execute([$id]);
    $precio = $st->fetchColumn();
    if ($precio === false) return '';
    $estado = (string)($p['status'] ?? '');
    if ($estado === 'approved' && ($p['currency_id'] ?? '') === 'MXN' && (float)($p['transaction_amount'] ?? 0) + 0.001 >= (float)$precio) {
        $correo = filter_var((string)($p['payer']['email'] ?? ''), FILTER_VALIDATE_EMAIL) ?: null;
        bd()->prepare('UPDATE compras SET pagada = 1, mp_pago_id = ?, mp_estado = ?, correo = COALESCE(?, correo), pagada_at = COALESCE(pagada_at, NOW()) WHERE id = ?')->execute([$pagoId, $estado, $correo, $id]);
        pasar_compra_a_invitacion($id);   // por si llenaron el formulario mientras el pago estaba en proceso
    } else {
        bd()->prepare('UPDATE compras SET mp_estado = ? WHERE id = ? AND pagada = 0')->execute([$estado, $id]);
    }
    return $estado;
}

// Si la compra ya está pagada y ya tiene invitación, la invitación queda pagada
function pasar_compra_a_invitacion(int $id): void {
    $st = bd()->prepare('SELECT paquete, mp_pago_id, invitacion_id FROM compras WHERE id = ? AND pagada = 1 AND invitacion_id IS NOT NULL');
    $st->execute([$id]);
    if ($c = $st->fetch()) bd()->prepare('UPDATE invitaciones SET pagada = 1, paquete = ?, mp_pago_id = ?, mp_estado = \'approved\', pagada_at = NOW() WHERE id = ? AND pagada = 0')
        ->execute([$c['paquete'], $c['mp_pago_id'], $c['invitacion_id']]);
}

// Una compra sirve para una sola invitación
function usar_compra(array $c, int $inv): bool {
    if (es_complemento($c['paquete'])) return false;
    $st = bd()->prepare('UPDATE compras SET invitacion_id = ? WHERE id = ? AND invitacion_id IS NULL AND (pagada = 1 OR mp_estado IN (\'pending\', \'in_process\'))');
    $st->execute([$inv, $c['id']]);
    if ($st->rowCount() !== 1) return false;
    pasar_compra_a_invitacion((int)$c['id']);
    if (trim((string)$c['especificaciones']) !== '') guardar_especificaciones($inv, $c['especificaciones']);
    return true;
}

function guardar_especificaciones(int $inv, string $t): void {
    cambiar_datos($inv, function ($d) use ($t) {
        if ($t === '') unset($d['especificaciones']);
        elseif (($d['especificaciones']['txt'] ?? '') !== $t) $d['especificaciones'] = ['txt' => $t, 'falta' => true];
        return $d;
    });
}

// Varios renglones, sin caracteres raros
function limpiar_especificaciones($v): string {
    $s = str_replace("\r", '', is_string($v) ? $v : '');
    $s = preg_replace('/[\x00-\x09\x0B-\x1F\x7F]/u', ' ', $s) ?? '';
    return mb_substr(trim($s), 0, ESPECIFICACIONES_MAX);
}
