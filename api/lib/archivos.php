<?php
// Archivos grandes del paquete Premium: el video de la pareja y su canción.
// Se guardan en la base de datos en pedazos de menos de 1 MB, así no hace falta dar permisos ni cambiar nada en el servidor.
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === basename(__FILE__)) { http_response_code(404); exit; }
require_once __DIR__ . '/bd.php';

const PEDAZO = 900 * 1024;
const ARCHIVO_MAX = ['video' => 100 * 1024 * 1024, 'cancion' => 20 * 1024 * 1024];
const FOTOS_PREMIUM = 20;
const VERSIONES_PREMIUM = 10;

function asegurar_archivos(): void {
    bd()->exec('CREATE TABLE IF NOT EXISTS invitacion_archivos (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, invitacion_id BIGINT UNSIGNED NOT NULL, tipo VARCHAR(10) NOT NULL, clave CHAR(20) NOT NULL,
        mime VARCHAR(40) NOT NULL DEFAULT \'\', bytes INT UNSIGNED NOT NULL, listo TINYINT(1) NOT NULL DEFAULT 0, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        KEY por_invitacion (invitacion_id, tipo)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
    bd()->exec('CREATE TABLE IF NOT EXISTS invitacion_archivo_pedazos (
        archivo_id INT UNSIGNED NOT NULL, n INT UNSIGNED NOT NULL, datos MEDIUMBLOB NOT NULL, PRIMARY KEY (archivo_id, n)) ENGINE=InnoDB');
}

// $a = ['id' => N, 'k' => clave] guardado en los datos de la invitación
function url_archivo($a, string $base): string {
    return is_array($a) && !empty($a['id']) && !empty($a['k']) ? $base . 'api/archivo.php?id=' . (int)$a['id'] . '&k=' . rawurlencode((string)$a['k']) : '';
}

function borrar_archivo(int $id): void {
    bd()->prepare('DELETE FROM invitacion_archivo_pedazos WHERE archivo_id = ?')->execute([$id]);
    bd()->prepare('DELETE FROM invitacion_archivos WHERE id = ?')->execute([$id]);
}
// Borra los de esta invitación de ese tipo, menos el que se queda (también las subidas que se quedaron a medias)
function limpiar_archivos(int $inv, string $tipo, int $menos = 0): void {
    $st = bd()->prepare('SELECT id FROM invitacion_archivos WHERE invitacion_id = ? AND tipo = ? AND id <> ?');
    $st->execute([$inv, $tipo, $menos]);
    foreach ($st->fetchAll(PDO::FETCH_COLUMN) as $id) borrar_archivo((int)$id);
}

// Cambia algo de los datos de una invitación sin pisar lo que se guarde al mismo tiempo
function cambiar_datos(int $inv, callable $f): array {
    $pdo = bd();
    $pdo->beginTransaction();
    try {
        $st = $pdo->prepare('SELECT datos FROM invitaciones WHERE id = ? FOR UPDATE');
        $st->execute([$inv]);
        $d = json_decode((string)$st->fetchColumn(), true);
        if (!is_array($d)) throw new RuntimeException('Invitación sin datos');
        $d = $f($d);
        $pdo->prepare('UPDATE invitaciones SET datos = ? WHERE id = ?')->execute([json_encode($d, JSON_UNESCAPED_UNICODE), $inv]);
        $pdo->commit();
        return $d;
    } catch (Throwable $e) { if ($pdo->inTransaction()) $pdo->rollBack(); throw $e; }
}

// Qué es de verdad, según sus primeros bytes (no según el nombre)
function mime_archivo(string $tipo, string $ini): string {
    if ($tipo === 'video') {
        if (substr($ini, 4, 4) === 'ftyp') return 'video/mp4';                       // mp4 y mov del celular
        if (substr($ini, 0, 4) === "\x1A\x45\xDF\xA3") return 'video/webm';
        return '';
    }
    if (substr($ini, 0, 3) === 'ID3' || (strlen($ini) > 1 && $ini[0] === "\xFF" && (ord($ini[1]) & 0xE6) === 0xE2)) return 'audio/mpeg';
    return '';
}

// Empieza, recibe pedazos y termina. $inv ya viene revisada (es de la pareja o la sube el negocio).
function recibir_archivo(int $inv, string $tipo): void {
    asegurar_archivos();
    $accion = (string)($_GET['accion'] ?? '');
    $pdo = bd();
    if ($accion === 'iniciar') {
        $p = json_decode(file_get_contents('php://input'), true);
        $bytes = (int)($p['bytes'] ?? 0);
        if ($bytes < 100) responder_json(['ok' => false, 'error' => 'Ese archivo está vacío'], 400);
        if ($bytes > ARCHIVO_MAX[$tipo]) responder_json(['ok' => false, 'error' => $tipo === 'video' ? 'El video pesa más de 100 MB. Recórtalo un poco y súbelo otra vez.' : 'La canción pesa más de 20 MB.'], 413);
        // Las subidas que se quedaron a medias ya no sirven; el archivo que está puesto se queda hasta que llegue el nuevo
        $st = $pdo->prepare('SELECT id FROM invitacion_archivos WHERE invitacion_id = ? AND tipo = ? AND listo = 0');
        $st->execute([$inv, $tipo]);
        foreach ($st->fetchAll(PDO::FETCH_COLUMN) as $v) borrar_archivo((int)$v);
        $pdo->prepare('INSERT INTO invitacion_archivos (invitacion_id, tipo, clave, bytes) VALUES (?, ?, ?, ?)')->execute([$inv, $tipo, bin2hex(random_bytes(10)), $bytes]);
        responder_json(['ok' => true, 'id' => (int)$pdo->lastInsertId(), 'pedazo' => PEDAZO]);
    }
    $id = (int)($_GET['id'] ?? 0);
    $st = $pdo->prepare('SELECT * FROM invitacion_archivos WHERE id = ? AND invitacion_id = ? AND tipo = ? AND listo = 0');
    $st->execute([$id, $inv, $tipo]);
    $a = $st->fetch();
    if (!$a) responder_json(['ok' => false, 'error' => 'La subida se interrumpió. Vuelve a intentarlo.'], 404);
    $total = (int)ceil($a['bytes'] / PEDAZO);
    if ($accion === 'pedazo') {
        $n = (int)($_GET['n'] ?? -1);
        $bin = file_get_contents('php://input');
        $debe = $n === $total - 1 ? $a['bytes'] - $n * PEDAZO : PEDAZO;
        if ($n < 0 || $n >= $total || strlen($bin) !== (int)$debe) responder_json(['ok' => false, 'error' => 'Se cortó la conexión. Vuelve a intentarlo.'], 400);
        if ($n === 0 && mime_archivo($tipo, substr($bin, 0, 16)) === '') { borrar_archivo($id); responder_json(['ok' => false, 'error' => $tipo === 'video' ? 'Ese archivo no es un video que se pueda ver en la página. Prueba con uno de tu celular.' : 'Tiene que ser un archivo MP3.'], 400); }
        $st = $pdo->prepare('REPLACE INTO invitacion_archivo_pedazos (archivo_id, n, datos) VALUES (?, ?, ?)');
        $st->bindValue(1, $id, PDO::PARAM_INT); $st->bindValue(2, $n, PDO::PARAM_INT); $st->bindValue(3, $bin, PDO::PARAM_LOB);
        $st->execute();
        responder_json(['ok' => true]);
    }
    if ($accion === 'terminar') {
        $st = $pdo->prepare('SELECT COUNT(*) c, COALESCE(SUM(LENGTH(datos)), 0) b FROM invitacion_archivo_pedazos WHERE archivo_id = ?');
        $st->execute([$id]);
        $s = $st->fetch();
        if ((int)$s['c'] !== $total || (int)$s['b'] !== (int)$a['bytes']) responder_json(['ok' => false, 'error' => 'Faltó una parte del archivo. Vuelve a intentarlo.'], 400);
        $st = $pdo->prepare('SELECT LEFT(datos, 16) FROM invitacion_archivo_pedazos WHERE archivo_id = ? AND n = 0');
        $st->execute([$id]);
        $mime = mime_archivo($tipo, (string)$st->fetchColumn());
        // Los iPhone pueden grabar en un formato (HEVC) que algunos Android no muestran
        $hevc = false;
        if ($tipo === 'video') {
            $st = $pdo->prepare('SELECT 1 FROM invitacion_archivo_pedazos WHERE archivo_id = ? AND n IN (0, ?) AND (LOCATE(?, datos) > 0 OR LOCATE(?, datos) > 0) LIMIT 1');
            $st->execute([$id, $total - 1, 'hvc1', 'hev1']);
            $hevc = (bool)$st->fetchColumn();
        }
        $pdo->prepare('UPDATE invitacion_archivos SET listo = 1, mime = ? WHERE id = ?')->execute([$mime, $id]);
        cambiar_datos($inv, function ($d) use ($tipo, $id, $a) { $d[$tipo] = array_merge($tipo === 'cancion' && is_array($d['cancion'] ?? null) ? $d['cancion'] : [], ['id' => $id, 'k' => $a['clave']]); return $d; });
        limpiar_archivos($inv, $tipo, $id);
        responder_json(['ok' => true, 'url' => url_archivo(['id' => $id, 'k' => $a['clave']], base_url()), 'hevc' => $hevc]);
    }
    responder_json(['ok' => false, 'error' => 'Datos inválidos'], 400);
}
