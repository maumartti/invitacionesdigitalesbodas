<?php
// Paquete Premium: hasta 20 fotos en la galería, el video y el enlace de la canción de la pareja.
// POST con encabezados X-Slug y X-Clave (la clave de la pareja).
//   ?accion=fotos          { fotos: [números en su orden] }
//   ?accion=cancion        { nombre: "Canción · Artista", url: enlace de Spotify o YouTube, tras: sección de arriba }   (url vacía = quitarla; también en Esencial)
//   ?accion=quitar-video
//   ?accion=guardar-version { nombre }, usar-version { id }, quitar-version { id }   → otros colores, cada uno con su enlace
//   ?accion=iniciar|pedazo|terminar   → subir el video (lib/archivos.php)
require __DIR__ . '/lib/formulario.php';
require_once __DIR__ . '/lib/archivos.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder_json(['ok' => false, 'error' => 'Usa POST'], 405);
$slug = (string)($_SERVER['HTTP_X_SLUG'] ?? ''); $token = (string)($_SERVER['HTTP_X_CLAVE'] ?? '');
if ($slug === '' || $token === '') responder_json(['ok' => false, 'error' => 'Datos inválidos'], 400);

try {
    $st = bd()->prepare('SELECT id, token_edicion, pagada, paquete FROM invitaciones WHERE slug = ?');
    $st->execute([$slug]);
    $inv = $st->fetch();
    if (!$inv || !hash_equals((string)$inv['token_edicion'], hash('sha256', $token))) responder_json(['ok' => false, 'error' => 'Este enlace no permite editar'], 403);
    $accion = (string)($_GET['accion'] ?? '');
    if ((int)$inv['pagada'] !== 1 || ($accion !== 'cancion' && !es_premium($inv['paquete']))) responder_json(['ok' => false, 'error' => 'Esto viene en el paquete Premium'], 402);
    $id = (int)$inv['id'];

    if ($accion === 'fotos') {
        $p = json_decode(file_get_contents('php://input'), true);
        $ids = array_values(array_unique(array_filter(array_map('intval', is_array($p['fotos'] ?? null) ? $p['fotos'] : []), function ($n) { return $n > 0; })));
        if (count($ids) > FOTOS_PREMIUM) responder_json(['ok' => false, 'error' => 'Son hasta ' . FOTOS_PREMIUM . ' fotos'], 400);
        if ($ids) {   // solo fotos subidas a esta misma invitación
            $st = bd()->prepare('SELECT id FROM invitacion_fotos WHERE invitacion_id = ? AND id IN (' . implode(',', array_fill(0, count($ids), '?')) . ')');
            $st->execute(array_merge([$id], $ids));
            $mias = array_map('intval', $st->fetchAll(PDO::FETCH_COLUMN));
            $ids = array_values(array_filter($ids, function ($n) use ($mias) { return in_array($n, $mias, true); }));
        }
        cambiar_datos($id, function ($d) use ($ids) { $d['fotos'] = $ids; return $d; });
        responder_json(['ok' => true, 'fotos' => $ids]);
    }
    if ($accion === 'cancion') {   // un botón que abre la canción en Spotify o YouTube: aquí no se guarda ni se toca la grabación
        $p = json_decode(file_get_contents('php://input'), true); $p = is_array($p) ? $p : [];
        $nombre = txt($p['nombre'] ?? '', 160); $url = enlace_cancion($p['url'] ?? ''); $quita = ($p['url'] ?? '') === '';
        if (!$quita && $nombre === '') responder_json(['ok' => false, 'error' => 'Escribe la canción y el artista'], 400);
        if (!$quita && $url === '') responder_json(['ok' => false, 'error' => 'Ese no es el enlace de una canción. En Spotify o YouTube toca Compartir y luego Copiar enlace.'], 400);
        cambiar_datos($id, function ($d) use ($nombre, $url, $quita, $p) {
            $s = is_array($d['secciones'] ?? null) ? $d['secciones'] : []; $mas = is_array($s['mas'] ?? null) ? array_values($s['mas']) : []; $i = lugar_cancion($d);
            if ($quita) { if ($i >= 0) array_splice($mas, $i, 1); }
            elseif ($i >= 0) { $mas[$i]['txt'] = $nombre; $mas[$i]['url'] = $url; if (preg_match('/^Escuchar en (Spotify|YouTube)$/', (string)($mas[$i]['bt'] ?? ''))) $mas[$i]['bt'] = boton_cancion($url); }
            else {
                $n = 0; foreach (array_merge($mas, is_array($s['p'] ?? null) ? $s['p'] : []) as $x) $n = max($n, (int)substr((string)($x['id'] ?? 'n0'), 1));
                $mas[] = ['id' => 'n' . ($n + 1), 'tras' => $p['tras'] ?? '', 'm' => '', 'tit' => 'Nuestra canción', 'txt' => $nombre, 'bt' => boton_cancion($url), 'url' => $url];
            }
            $s['mas'] = $mas; $s = limpiar_secciones($s); if ($s) $d['secciones'] = $s; else unset($d['secciones']); return $d;
        });
        responder_json(['ok' => true, 'url' => $url]);
    }
    if (in_array($accion, ['guardar-version', 'usar-version', 'quitar-version'], true)) {
        $p = json_decode(file_get_contents('php://input'), true);
        $nombre = txt($p['nombre'] ?? '', 40); $vid = is_string($p['id'] ?? null) ? $p['id'] : ''; $error = '';
        if ($accion === 'guardar-version' && $nombre === '') responder_json(['ok' => false, 'error' => 'Ponle un nombre a esta versión'], 400);
        $d = cambiar_datos($id, function ($d) use ($accion, $nombre, $vid, &$error) {
            $l = is_array($d['versiones'] ?? null) ? array_values($d['versiones']) : [];
            if ($accion === 'guardar-version') {
                if (count($l) >= VERSIONES_PREMIUM) { $error = 'Ya guardaste ' . VERSIONES_PREMIUM . '. Quita una para guardar otra.'; return $d; }
                do { $n = bin2hex(random_bytes(3)); } while (in_array($n, array_column($l, 'id'), true));
                $e = limpiar_estilo($d['estilo'] ?? null);
                $l[] = ['id' => $n, 'nombre' => $nombre, 'estilo' => $e];
            } else foreach ($l as $k => $x) if (($x['id'] ?? '') === $vid) {
                if ($accion === 'usar-version') $d['estilo'] = limpiar_estilo($x['estilo'] ?? null); else unset($l[$k]);
                break;
            }
            $d['versiones'] = array_values($l); return $d;
        });
        if ($error !== '') responder_json(['ok' => false, 'error' => $error], 400);
        responder_json(['ok' => true, 'versiones' => array_map(function ($x) { return ['id' => $x['id'], 'nombre' => $x['nombre'], 'color' => $x['estilo']['color'] ?? '']; }, $d['versiones'])]);
    }
    if ($accion === 'quitar-video') {
        cambiar_datos($id, function ($d) { unset($d['video']); return $d; });
        limpiar_archivos($id, 'video');
        responder_json(['ok' => true]);
    }
    recibir_archivo($id, 'video');
} catch (Throwable $e) {
    error_log('premium.php: ' . $e->getMessage());
    responder_json(['ok' => false, 'error' => 'No se pudo guardar. Intenta de nuevo.'], 500);
}
