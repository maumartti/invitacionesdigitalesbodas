<?php
// Página privada del negocio: canciones que pidieron las parejas del paquete Premium.
// Se entra con la contraseña CLAVE_CANCIONES del archivo .env.pagos (vive solo en el servidor).
$_SERVER['SCRIPT_NAME'] = '/api/canciones.php';   // para que las direcciones salgan desde la raíz del sitio
require __DIR__ . '/api/lib/formulario.php';
require_once __DIR__ . '/api/lib/compras.php';

$segura = strpos(url_sitio(), 'https://') === 0;
session_name('canciones');
session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $segura, 'httponly' => true, 'samesite' => 'Strict']);
session_start();
header('X-Robots-Tag: noindex, nofollow'); header('Cache-Control: no-store'); header('X-Frame-Options: DENY'); header('Referrer-Policy: no-referrer');

$clave = (string)env('CLAVE_CANCIONES', '');
$dentro = $clave !== '' && hash_equals(hash('sha256', $clave), (string)($_SESSION['ok'] ?? ''));
$h = function ($s) { return htmlspecialchars((string)$s, ENT_QUOTES); };
$aviso = '';

// ---------- Subir la canción (pedazos) ----------
if (isset($_GET['accion'])) {   // también: marcar como hecho lo que pidieron
    if (!$dentro || $_SERVER['REQUEST_METHOD'] !== 'POST' || !hash_equals((string)($_SESSION['sello'] ?? ''), (string)($_SERVER['HTTP_X_SELLO'] ?? ''))) responder_json(['ok' => false, 'error' => 'Vuelve a entrar con tu contraseña'], 403);
    session_write_close();
    try {
        $id = (int)($_GET['inv'] ?? 0);
        if ($_GET['accion'] === 'atendida') {   // complemento (video o dominio) ya entregado, o de regreso a pendiente
            bd()->prepare('UPDATE compras SET atendida = 1 - atendida WHERE id = ? AND pagada = 1')->execute([$id]);
            responder_json(['ok' => true]);
        }
        if ($_GET['accion'] === 'hecho') {   // ya se hicieron sus especificaciones (o se regresa a pendiente)
            $st = bd()->prepare('SELECT id FROM invitaciones WHERE id = ? AND pagada = 1 AND datos IS NOT NULL');
            $st->execute([$id]);
            if (!$st->fetchColumn()) responder_json(['ok' => false, 'error' => 'No encontramos esa invitación'], 404);
            cambiar_datos($id, function ($d) { if (isset($d['especificaciones'])) $d['especificaciones']['falta'] = empty($d['especificaciones']['falta']); return $d; });
            responder_json(['ok' => true]);
        }
        $st = bd()->prepare("SELECT id FROM invitaciones WHERE id = ? AND pagada = 1 AND paquete IN ('premium','deluxe') AND datos IS NOT NULL");
        $st->execute([$id]);
        if (!$st->fetchColumn()) responder_json(['ok' => false, 'error' => 'No encontramos esa invitación'], 404);
        if ($_GET['accion'] === 'quitar') {
            cambiar_datos($id, function ($d) { if (isset($d['cancion'])) { unset($d['cancion']['id'], $d['cancion']['k']); $d['cancion']['falta'] = true; } return $d; });
            limpiar_archivos($id, 'cancion');
            responder_json(['ok' => true]);
        }
        if ($_GET['accion'] === 'deluxe') {   // ya pagó Deluxe (o se marcó por error): su botón "Cambiar a Deluxe" se quita o regresa
            bd()->prepare("UPDATE invitaciones SET paquete = IF(paquete = 'deluxe', 'premium', 'deluxe') WHERE id = ?")->execute([$id]);
            responder_json(['ok' => true]);
        }
        if ($_GET['accion'] === 'lista') {
            cambiar_datos($id, function ($d) { unset($d['cancion']['falta']); return $d; });
            responder_json(['ok' => true]);
        }
        recibir_archivo($id, 'cancion');
    } catch (Throwable $e) { error_log('canciones.php: ' . $e->getMessage()); responder_json(['ok' => false, 'error' => 'No se pudo guardar. Intenta de nuevo.'], 500); }
}

// ---------- Entrar y salir ----------
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['clave'])) {
    sleep(1);   // que no se pueda adivinar probando muchas seguidas
    if (strlen($clave) >= 8 && hash_equals($clave, (string)$_POST['clave'])) {
        session_regenerate_id(true); $_SESSION['ok'] = hash('sha256', $clave); $_SESSION['sello'] = bin2hex(random_bytes(16));
        header('Location: canciones.php'); exit;
    }
    $aviso = 'Esa contraseña no es. Inténtalo otra vez.';
}
if ($dentro && isset($_POST['salir'])) { $_SESSION = []; session_destroy(); header('Location: canciones.php'); exit; }

$lista = []; $pidieron = []; $sinLlenar = []; $extras = [];
if ($dentro) {
    try {
        asegurar_esquema_formulario(); asegurar_archivos(); asegurar_compras();
        // Lo que cada pareja pidió al pagar (todos los paquetes)
        foreach (bd()->query("SELECT id, paquete, slug, nombre_festejado, whatsapp, JSON_EXTRACT(datos, '$.especificaciones') e FROM invitaciones WHERE pagada = 1 AND datos IS NOT NULL AND (paquete = 'deluxe' OR JSON_EXTRACT(datos, '$.especificaciones') IS NOT NULL) ORDER BY pagada_at DESC LIMIT 300") as $f) {
            $e = json_decode((string)$f['e'], true) ?: [];
            $pidieron[] = ['id' => (int)$f['id'], 'slug' => $f['slug'], 'nombres' => $f['nombre_festejado'], 'paquete' => PAQUETES[$f['paquete']]['nombre'] ?? 'Deluxe', 'tel' => preg_replace('/\D/', '', (string)$f['whatsapp']), 'txt' => (string)($e['txt'] ?? ''), 'falta' => !empty($e['falta'])];
        }
        usort($pidieron, function ($a, $b) { return (int)$b['falta'] <=> (int)$a['falta']; });
        // Pagaron desde la página y todavía no llenan su invitación
        foreach (bd()->query('SELECT id, clave, paquete, correo, especificaciones, pagada_at FROM compras WHERE pagada = 1 AND invitacion_id IS NULL AND paquete IN (\'esencial\', \'premium\', \'deluxe\') ORDER BY pagada_at DESC LIMIT 100') as $f) $sinLlenar[] = $f;
        foreach (bd()->query('SELECT id, clave, paquete, correo, especificaciones, pagada_at, atendida FROM compras WHERE pagada = 1 AND paquete IN (\'video\', \'dominio\') ORDER BY atendida, pagada_at DESC LIMIT 100') as $f) $extras[] = $f;
        foreach (bd()->query("SELECT i.id, i.paquete, i.slug, i.nombre_festejado, i.whatsapp, i.pagada_at, i.datos FROM invitaciones i WHERE i.pagada = 1 AND i.paquete IN ('premium','deluxe') AND i.datos IS NOT NULL ORDER BY i.pagada_at DESC LIMIT 300") as $f) {
            $c = (json_decode($f['datos'], true) ?: [])['cancion'] ?? [];
            $lista[] = ['id' => (int)$f['id'], 'slug' => $f['slug'], 'deluxe' => $f['paquete'] === 'deluxe', 'nombres' => $f['nombre_festejado'], 'tel' => preg_replace('/\D/', '', (string)$f['whatsapp']), 'pedida' => (string)($c['pedida'] ?? ''), 'url' => url_archivo($c, base_url()), 'falta' => !empty($c['falta']) && ($c['pedida'] ?? '') !== ''];
        }
        // Primero las que faltan, luego las listas y al final las que no han pedido
        usort($lista, function ($a, $b) { $o = function ($x) { return $x['falta'] ? 0 : ($x['pedida'] !== '' ? 1 : 2); }; return $o($a) <=> $o($b); });
    } catch (Throwable $e) { error_log('canciones.php: ' . $e->getMessage()); $aviso = error_bd($e); }
}
$faltan = count(array_filter($lista, function ($x) { return $x['falta']; }));
?>
<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Canciones por poner</title>
<style>
*{box-sizing:border-box}[hidden]{display:none!important}
body{margin:0;background:#fffafc;color:#3a1230;font:17px/1.45 Jost,system-ui,sans-serif}
main{max-width:620px;margin:0 auto;padding:26px 16px 60px}
h1{font-size:1.7rem;font-weight:600;margin:0 0 4px}h2{font-size:1.15rem;font-weight:600;margin:0}
p{margin:4px 0 10px;color:#6d5063}a{color:#a83279}
.t{background:#fff;border:1px solid #f3d3e6;border-radius:18px;padding:16px;margin:14px 0}.t.f{border:2px solid #c2418f}
.pide{font-size:1.2rem;color:#3a1230;margin:8px 0 12px}
.b,label.b{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;border:0;border-radius:99px;background:#fec0e7;color:#3a1230;font:600 1.05rem Jost,system-ui,sans-serif;cursor:pointer;margin:0 0 8px}
label.b input{position:absolute;width:1px;height:1px;opacity:0}label.b:focus-within{outline:3px solid #c2418f}
.b.no{opacity:.6;pointer-events:none}.q{border:0;background:none;color:#b3202e;font:500 1rem Jost,system-ui,sans-serif;min-height:42px;cursor:pointer;padding:0}
input[type=password]{width:100%;font:inherit;border:1.5px solid #f3b6d9;border-radius:14px;padding:13px 14px;margin:8px 0 12px}
audio{width:100%;margin:0 0 8px}.e{display:inline-block;border-radius:99px;padding:2px 12px;font-size:.88rem;background:#f3e9f0}.f .e{background:#c2418f;color:#fff}.r{color:#b3202e;font-weight:500}
</style></head><body><main>
<?php if ($clave === '' || strlen($clave) < 8): ?>
  <h1>Falta la contraseña</h1><p>Agrega en el archivo .env.pagos del servidor una línea con CLAVE_CANCIONES= y tu contraseña, de 8 letras o más.</p>
<?php elseif (!$dentro): ?>
  <h1>Canciones</h1><p>Página privada.</p>
  <form method="post"><label for="c">Contraseña</label><input id="c" type="password" name="clave" autocomplete="current-password" required autofocus><button class="b">Entrar</button></form>
  <?php if ($aviso) echo '<p class="r" role="alert">' . $h($aviso) . '</p>'; ?>
<?php else: ?>
  <?php if ($pidieron || $sinLlenar || $extras): ?>
  <h1>Lo que pidieron</h1>
  <?php foreach ($extras as $x): $f = !(int)$x['atendida']; ?>
  <div class="t<?= $f ? ' f' : '' ?> esp" data-inv="<?= (int)$x['id'] ?>">
    <h2><?= $h(nombre_compra($x['paquete'])) ?></h2><span class="e">Pagado · <?= $f ? 'Falta hacerlo' : 'Hecho ✓' ?></span>
    <p class="pide" style="white-space:pre-line;overflow-wrap:anywhere"><?= trim((string)$x['especificaciones']) !== '' ? $h($x['especificaciones']) : 'Todavía no escriben sus datos.' ?></p>
    <p><?= $h($x['correo'] ?: 'Sin correo') ?> · <?= $h($x['pagada_at']) ?></p>
    <?php if (trim((string)$x['especificaciones']) === '') echo '<p>Su enlace para escribirlos:<br><span style="overflow-wrap:anywhere;user-select:all">' . $h(url_sitio() . 'comprar.php?c=' . $x['id'] . '.' . $x['clave']) . '</span></p>'; ?>
    <button class="<?= $f ? 'b' : 'q' ?> hecho" data-a="atendida" type="button"><?= $f ? 'Ya lo hice' : 'Regresar a pendiente' ?></button>
  </div>
  <?php endforeach; ?>
  <?php foreach ($pidieron as $x): ?>
  <div class="t<?= $x['falta'] ? ' f' : '' ?> esp" data-inv="<?= $x['id'] ?>">
    <h2><?= $h($x['nombres']) ?></h2><span class="e"><?= $h($x['paquete']) ?> · <?= $x['txt'] === '' ? 'Todavía no escriben qué quieren' : ($x['falta'] ? 'Falta hacerlo' : 'Hecho ✓') ?></span>
    <p class="pide" style="white-space:pre-line;overflow-wrap:anywhere"><?= $h($x['txt']) ?></p>
    <p><a href="i/<?= $h($x['slug']) ?>" target="_blank" rel="noopener">Ver su invitación</a><?php if (strlen($x['tel']) >= 10) echo ' · <a href="https://wa.me/' . $h($x['tel']) . '" target="_blank" rel="noopener">Escribirles por WhatsApp</a>'; ?></p>
    <?php if ($x['txt'] !== ''): ?><button class="<?= $x['falta'] ? 'b' : 'q' ?> hecho" type="button"><?= $x['falta'] ? 'Ya lo hice' : 'Regresar a pendiente' ?></button><?php endif; ?>
  </div>
  <?php endforeach; ?>
  <?php foreach ($sinLlenar as $x): ?>
  <div class="t">
    <h2>Pagó <?= $h(PAQUETES[$x['paquete']]['nombre'] ?? $x['paquete']) ?> y todavía no llena su invitación</h2>
    <p><?= $h($x['correo'] ?: 'Sin correo') ?> · <?= $h($x['pagada_at']) ?></p>
    <?php if (trim((string)$x['especificaciones']) !== '') echo '<p class="pide" style="white-space:pre-line;overflow-wrap:anywhere">' . $h($x['especificaciones']) . '</p>'; ?>
    <p>Su enlace para seguir, por si lo pierde:<br><span style="overflow-wrap:anywhere;user-select:all"><?= $h(url_sitio() . 'comprar.php?c=' . $x['id'] . '.' . $x['clave']) ?></span></p>
  </div>
  <?php endforeach; ?>
  <?php endif; ?>
  <h1><?= $faltan === 0 ? 'No falta ninguna canción' : ($faltan === 1 ? 'Falta 1 canción' : 'Faltan ' . $faltan . ' canciones') ?></h1><p>Al subirla, empieza a sonar sola en su invitación.</p>
  <?php if ($aviso) echo '<p class="r" role="alert">' . $h($aviso) . '</p>'; ?>
  <?php if (!$lista && !$aviso) echo '<p>Todavía nadie ha comprado Premium.</p>'; ?>
  <?php foreach ($lista as $x): ?>
  <div class="t<?= $x['falta'] ? ' f' : '' ?>" data-inv="<?= $x['id'] ?>">
    <h2><?= $h($x['nombres']) ?></h2>
    <span class="e"><?= $x['falta'] ? 'Falta ponerla' : ($x['url'] ? 'Lista ✓' : 'Todavía no la piden') ?></span>
    <?php if ($x['pedida'] !== '') echo '<p class="pide">🎵 ' . $h($x['pedida']) . '</p>'; ?>
    <?php if ($x['url']) echo '<audio controls preload="none" src="' . $h($x['url']) . '"></audio>'; ?>
    <label class="b"><span><?= $x['url'] ? 'Cambiar canción (MP3)' : 'Subir canción (MP3)' ?></span><input type="file" accept=".mp3,audio/mpeg"></label>
    <p><a href="i/<?= $h($x['slug']) ?>" target="_blank" rel="noopener">Ver su invitación</a><?php if (strlen($x['tel']) >= 10) echo ' · <a href="https://wa.me/' . $h($x['tel']) . '" target="_blank" rel="noopener">Escribirles por WhatsApp</a>'; ?></p>
    <button class="q dx" type="button" style="color:#a83279"><?= $x['deluxe'] ? 'Es Deluxe ✓ · Regresar a Premium' : 'Ya pagó Deluxe' ?></button>
    <?php if ($x['url']) echo '<button class="q" type="button">Quitar canción</button>'; ?>
  </div>
  <?php endforeach; ?>
  <form method="post"><button class="q" name="salir" value="1">Salir</button></form>
  <script>
  (function(){
    var SELLO = <?= json_encode($_SESSION['sello'] ?? '') ?>;
    function pide(q, inv, cuerpo){ return fetch("canciones.php?accion=" + q + "&inv=" + inv, { method: "POST", headers: { "X-Sello": SELLO, "Content-Type": "application/octet-stream" }, body: cuerpo || "" }).then(function(r){ return r.json(); }).then(function(r){ if(!r.ok) throw new Error(r.error); return r; }); }
    document.querySelectorAll(".hecho").forEach(function(b){ b.onclick = function(){ b.disabled = true; pide(b.dataset.a || "hecho", b.closest(".t").dataset.inv).then(function(){ location.reload(); }, function(e){ alert(e.message); b.disabled = false; }); }; });
    document.querySelectorAll(".t[data-inv]:not(.esp)").forEach(function(t){
      var inv = t.dataset.inv, i = t.querySelector("input"), l = i.parentNode, s = l.querySelector("span"), q = t.querySelector(".q:not(.dx)"), dx = t.querySelector(".dx"), antes = s.textContent;
      dx.onclick = function(){ if(confirm(dx.textContent.indexOf("Ya pagó") >= 0 ? "¿Marcar esta invitación como Deluxe?" : "¿Regresarla a Premium?")) pide("deluxe", inv).then(function(){ location.reload(); }, function(e){ alert(e.message); }); };
      i.onchange = function(){
        var a = i.files[0]; if(!a) return; l.classList.add("no"); s.textContent = "Subiendo… 0%";
        pide("iniciar", inv, JSON.stringify({ bytes: a.size })).then(function(r){
          var n = 0, total = Math.ceil(a.size / r.pedazo);
          function sigue(){ if(n >= total) return; return pide("pedazo&id=" + r.id + "&n=" + n, inv, a.slice(n * r.pedazo, (n + 1) * r.pedazo)).then(function(){ n++; s.textContent = "Subiendo… " + Math.round(n / total * 100) + "%"; return sigue(); }); }
          return Promise.resolve(sigue()).then(function(){ return pide("terminar&id=" + r.id, inv); }).then(function(){ return pide("lista", inv); });
        }).then(function(){ location.reload(); }, function(e){ alert(e.message || "No se pudo subir"); l.classList.remove("no"); s.textContent = antes; i.value = ""; });
      };
      if(q) q.onclick = function(){ if(confirm("¿Quitar la canción de esta invitación?")) pide("quitar", inv).then(function(){ location.reload(); }, function(e){ alert(e.message); }); };
    });
  })();
  </script>
<?php endif; ?>
</main></body></html>
