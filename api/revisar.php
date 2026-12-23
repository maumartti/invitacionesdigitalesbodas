<?php
// Revisión rápida de la conexión. No muestra contraseñas.
// Solo funciona en la terminal del servidor, desde la carpeta del sitio:  php api/revisar.php
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
header('Content-Type: text/plain; charset=utf-8');
header('X-Robots-Tag: noindex');
$raiz = dirname(__DIR__);
$envf = $raiz . '/.env';
echo "PHP: " . PHP_VERSION . (version_compare(PHP_VERSION, '7.2', '<') ? "  ✗ se necesita PHP 7.2 o más nuevo\n" : "  ✓\n");
echo "pdo_mysql: " . (extension_loaded('pdo_mysql') ? "✓ instalado\n" : "✗ FALTA (instala php-mysql y reinicia Apache)\n");
echo ".env: " . (!is_file($envf) ? "✗ NO EXISTE en $raiz (súbelo; es un archivo oculto)\n" : (!is_readable($envf) ? "✗ existe pero PHP no lo puede leer (permisos: chmod 644 .env)\n" : "✓ encontrado y legible\n"));
if (version_compare(PHP_VERSION, '7.2', '<')) exit;
require __DIR__ . '/lib/bd.php';
foreach (['DB_HOST', 'DB_PORT', 'DB_DATABASE', 'DB_USERNAME'] as $k) echo "$k = " . (env($k) ?? '(vacío)') . "\n";
echo "DB_PASSWORD = " . (env('DB_PASSWORD', '') === '' ? "(vacía)\n" : "(" . strlen(env('DB_PASSWORD')) . " caracteres)\n");
try {
    $n = bd()->query('SELECT COUNT(*) FROM plantillas')->fetchColumn();
    echo "\nConexión: ✓ funciona. Diseños registrados: $n\n";
    $t = bd()->query("SHOW VARIABLES LIKE 'max_allowed_packet'")->fetch();
    if ($t) echo "max_allowed_packet: " . round($t['Value'] / 1048576) . " MB" . ($t['Value'] < 16777216 ? "  ⚠ bajo: las fotos pueden fallar, súbelo a 64M\n" : "  ✓\n");
} catch (Throwable $e) {
    echo "\nConexión: ✗ " . error_bd($e) . "\n";
    if (isset($e->errorInfo[1])) echo "(código MySQL " . $e->errorInfo[1] . ")\n";
}
