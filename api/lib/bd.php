<?php
// Conexión a la base de datos y utilidades comunes.
// Lee el .env de la raíz del sitio (mismo formato que Laravel).

if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === basename(__FILE__)) { http_response_code(404); exit; }

define('RAIZ', dirname(__DIR__, 2));                 // carpeta del sitio
define('PLANTILLAS_DIR', RAIZ . '/invitaciones');

function env_cargar(string $archivo): array {
    $vars = [];
    if (!is_file($archivo)) return $vars;
    foreach (file($archivo, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $linea) {
        $linea = trim($linea);
        if ($linea === '' || $linea[0] === '#' || strpos($linea, '=') === false) continue;
        [$k, $v] = array_map('trim', explode('=', $linea, 2));
        if (strlen($v) >= 2 && ($v[0] === '"' || $v[0] === "'") && substr($v, -1) === $v[0]) $v = substr($v, 1, -1);
        $vars[$k] = $v;
    }
    return $vars;
}

function env(string $clave, $defecto = null) {
    static $vars = null;
    if ($vars === null) $vars = env_cargar(RAIZ . '/.env') + env_cargar(RAIZ . '/.env.pagos');
    $v = getenv($clave);                              // una variable del servidor gana sobre el .env
    if ($v !== false) return $v;
    return $vars[$clave] ?? $defecto;
}

function bd(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    // Datos del .env; si falta o no se puede leer, se usan los mismos de los demás proyectos del servidor
    $host = env('DB_HOST', '127.0.0.1'); $puerto = env('DB_PORT', '3306'); $base = env('DB_DATABASE', 'invitacionesdigitalesbodas');
    $usuario = env('DB_USERNAME', 'root'); $clave = env('DB_PASSWORD', '');   // la contraseña vive solo en el .env del servidor
    $intentos = [[$host, $usuario, $clave]];
    $otroHost = $host === '127.0.0.1' ? 'localhost' : ($host === 'localhost' ? '127.0.0.1' : null);
    if ($otroHost) $intentos[] = [$otroHost, $usuario, $clave];
    $opciones = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_TIMEOUT => 5,
    ];
    $primero = null; $vistos = [];
    foreach ($intentos as [$h, $u, $c]) {
        $k = "$h|$u|$c"; if (isset($vistos[$k])) continue; $vistos[$k] = 1;
        try {
            $pdo = new PDO(sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', $h, $puerto, $base), $u, $c, $opciones);
            return $pdo;
        } catch (PDOException $e) {
            $primero = $primero ?? $e;
            $cod = (string)($e->errorInfo[1] ?? $e->getCode());
            if ($cod === '1049') break;              // la base no existe: no sirve probar otra cosa
        }
    }
    throw $primero;
}

// Ruta base del sitio en el dominio ("/" si está en la raíz)
function base_url(): string {
    $b = str_replace('\\', '/', dirname(dirname($_SERVER['SCRIPT_NAME'] ?? '/api/x.php')));
    return rtrim($b, '/') . '/';
}

function responder_json($datos, int $codigo = 200): void {
    http_response_code($codigo);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

// Explica en palabras simples por qué falló la base de datos (sin mostrar contraseñas)
function error_bd(Throwable $e): string {
    $msg = $e->getMessage();
    if (is_file(RAIZ . '/.env') && !is_readable(RAIZ . '/.env')) return 'PHP no puede leer el archivo .env (permisos): ponle chmod 644.';
    if (!is_file(RAIZ . '/.env')) return 'Falta el archivo .env en la raíz del sitio (es un archivo oculto: súbelo).';
    $cod = $e instanceof PDOException ? (string)($e->errorInfo[1] ?? $e->getCode()) : '';
    if ($cod === '1045' || stripos($msg, 'Access denied') !== false)
        return 'No se pudo entrar a la base de datos: revisa DB_USERNAME y DB_PASSWORD en el archivo .env.';
    if ($cod === '1049' || stripos($msg, 'Unknown database') !== false)
        return 'No existe la base de datos "' . env('DB_DATABASE', '') . '": importa el archivo .sql o revisa DB_DATABASE en el .env.';
    if ($cod === '1146' || stripos($msg, "doesn't exist") !== false)
        return 'Faltan las tablas en la base de datos: importa el archivo invitacionesdigitalesbodas.sql.';
    if ($cod === '2002' || $cod === '2005' || stripos($msg, 'Connection refused') !== false || stripos($msg, 'getaddrinfo') !== false || stripos($msg, 'No such file') !== false)
        return 'No se encontró el servidor MySQL: revisa DB_HOST y DB_PORT en el .env (en muchos hostings es "localhost").';
    if (stripos($msg, 'could not find driver') !== false)
        return 'Al servidor le falta la extensión pdo_mysql de PHP: actívala en el panel del hosting.';
    if ($cod === '1153' || stripos($msg, 'max_allowed_packet') !== false)
        return 'Las fotos pesan demasiado para la base de datos: usa menos fotos o súbele max_allowed_packet a MySQL.';
    return 'No se pudo guardar. Intenta de nuevo.';
}

function plantilla_por_clave(string $clave): ?array {
    $st = bd()->prepare('SELECT * FROM plantillas WHERE clave = ? AND activa = 1');
    $st->execute([$clave]);
    return $st->fetch() ?: null;
}

function slugificar(string $texto): string {
    $t = strtr(mb_strtolower($texto, 'UTF-8'), ['á'=>'a','é'=>'e','í'=>'i','ó'=>'o','ú'=>'u','ü'=>'u','ñ'=>'n','à'=>'a','è'=>'e','ì'=>'i','ò'=>'o','ù'=>'u','ç'=>'c']);
    $t = iconv('UTF-8', 'ASCII//IGNORE', $t) ?: $t;
    $t = strtolower(preg_replace('/[^A-Za-z0-9]+/', '-', $t));
    return trim(substr($t, 0, 60), '-') ?: 'invitacion';
}

// Quita del contenido del cliente todo lo que pueda ejecutar código.
// (La página además se sirve con una política CSP que solo deja correr los scripts propios.)
function limpiar_contenido(string $html): string {
    do {
        $antes = $html;
        $html = preg_replace('#<\s*(script|iframe|object|embed|link|meta|base|frame|frameset|applet|noscript|template)\b[^>]*>.*?<\s*/\s*\1\s*>#is', '', $html);
        $html = preg_replace('#<\s*/?\s*(script|iframe|object|embed|link|meta|base|frame|frameset|applet|noscript|template)\b[^>]*>#is', '', $html);
        $html = preg_replace('#\s+on[a-z]+\s*=\s*("[^"]*"|\'[^\']*\'|[^\s>]+)#i', '', $html);
        $html = preg_replace('#(href|src|action|formaction|xlink:href)\s*=\s*(["\']?)\s*(javascript|vbscript|data:text)[^"\'>\s]*\2#i', '$1="#"', $html);
        $html = preg_replace('#\b(contenteditable|spellcheck)\s*=\s*("[^"]*"|\'[^\']*\'|[^\s>]+)#i', '', $html);
    } while ($html !== $antes);
    return $html;
}
