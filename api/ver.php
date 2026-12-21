<?php
// GET /i/{slug}               → la invitación del cliente
// GET /i/{slug}?editar=TOKEN  → la misma invitación en modo edición
require __DIR__ . '/lib/bd.php';

function pagina_error(int $codigo, string $titulo, string $texto): void {
    http_response_code($codigo);
    header('Content-Type: text/html; charset=utf-8');
    $b = htmlspecialchars(base_url());
    echo '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' . htmlspecialchars($titulo) . '</title>'
       . '<style>body{font-family:system-ui,sans-serif;background:#eef5fb;color:#24466e;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:20px}a{color:#4f86bd}</style></head>'
       . '<body><div><h1>' . htmlspecialchars($titulo) . '</h1><p>' . htmlspecialchars($texto) . '</p><p><a href="' . $b . '">invitacionesdigitalesbodas.mx</a></p></div></body></html>';
    exit;
}

$slug = (string)($_GET['slug'] ?? '');
if (!preg_match('/^[a-z0-9-]{1,100}$/', $slug)) pagina_error(404, 'Invitación no encontrada', 'Revisa que el enlace esté completo.');

try {
    $st = bd()->prepare('SELECT i.*, p.archivo, p.clave AS plantilla_clave FROM invitaciones i JOIN plantillas p ON p.id = i.plantilla_id WHERE i.slug = ?');
    $st->execute([$slug]);
    $inv = $st->fetch();
} catch (Throwable $e) {
    error_log('ver.php: ' . $e->getMessage());
    pagina_error(503, 'Volvemos en un momento', 'No pudimos abrir la invitación. Intenta de nuevo en unos minutos.');
}
if (!$inv) pagina_error(404, 'Invitación no encontrada', 'Revisa que el enlace esté completo.');

// Bodas hechas con el formulario (crear.html)
if (!empty($inv['datos'])) { require __DIR__ . '/lib/ver-boda.php'; exit; }

$token    = (string)($_GET['editar'] ?? '');
$editando = $token !== '' && hash_equals($inv['token_edicion'], hash('sha256', $token));
if ($inv['estado'] !== 'publicada' && !$editando) pagina_error(404, 'Invitación no disponible', 'Esta invitación está en pausa.');

$archivo = realpath(PLANTILLAS_DIR . '/' . basename($inv['archivo']));
if (!$archivo || strpos($archivo, realpath(PLANTILLAS_DIR)) !== 0) pagina_error(500, 'Diseño no encontrado', 'Avísanos para revisarlo.');
$html = file_get_contents($archivo);
$ini = strpos($html, '<main id="contenido">');
$fin = strpos($html, '</main>', (int)$ini);
if ($ini === false || $fin === false) pagina_error(500, 'Diseño no compatible', 'Avísanos para revisarlo.');

$base  = base_url();
$nonce = base64_encode(random_bytes(16));

// Solo los scripts del diseño pueden ejecutarse (llevan el nonce); lo escrito por el cliente nunca.
$html = preg_replace('#<script(?=[\s>])#i', '<script nonce="' . $nonce . '"', $html);
$ini = strpos($html, '<main id="contenido">');
$fin = strpos($html, '</main>', $ini);

$ajustes   = json_decode($inv['ajustes'] ?: '{}', true) ?: [];
$contenido = str_replace('{{BASE}}', $base, $inv['contenido_html']);
$main = '<main id="contenido">' . "\n"
      . '<script nonce="' . $nonce . '" type="application/json" id="ajustes">' . json_encode($ajustes, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE) . '</script>' . "\n"
      . $contenido . "\n";
$html = substr($html, 0, $ini) . $main . substr($html, $fin);

// Rutas relativas del diseño (fotos, música) → carpeta /invitaciones
$html = preg_replace('#(?<=["\'(])(?=(?:[\w-]+-img|musica)/[\w.%-])#', $base . 'invitaciones/', $html);
$html = str_replace('href="../index.html"', 'href="' . $base . '"', $html);

// Datos para el editor
$info = ['slug' => $inv['slug'], 'plantilla' => $inv['plantilla_clave'], 'base' => $base, 'url' => $base . 'i/' . $inv['slug']];
if ($editando) $info['token'] = $token;
$html = preg_replace('#<script nonce="' . preg_quote($nonce, '#') . '" id="editor-cfg">#',
        '<script nonce="' . $nonce . '">window.INVITACION = ' . json_encode($info, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES) . ';</script>' . "\n" . '$0', $html, 1);
if ($editando) $html = preg_replace('#<html\b#', '<html data-editor="siempre"', $html, 1);

$titulo = $inv['titulo'] ?: 'Mi invitación';
$html = preg_replace('#<title>.*?</title>#s', '<title>' . htmlspecialchars($titulo) . '</title>' . "\n" . '<meta name="robots" content="noindex">', $html, 1);

if (!$editando) {
    try { bd()->prepare('UPDATE invitaciones SET visitas = visitas + 1, updated_at = updated_at WHERE id = ?')->execute([$inv['id']]); } catch (Throwable $e) {}
}

header('Content-Type: text/html; charset=utf-8');
header("Content-Security-Policy: script-src 'nonce-$nonce'; object-src 'none'; base-uri 'self'");
header('Referrer-Policy: ' . ($editando ? 'no-referrer' : 'strict-origin-when-cross-origin'));
header('Cache-Control: ' . ($editando ? 'no-store' : 'no-cache'));
echo $html;
