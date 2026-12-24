<?php
// Pagar un paquete desde la página principal.
//   comprar.php?paquete=video     → abre el cobro de un complemento (los paquetes se pagan desde la invitación)
//   comprar.php?c=12.clave        → regreso de Mercado Pago: "Ya está pagado", especificaciones y elegir diseño
$_SERVER['SCRIPT_NAME'] = '/api/comprar.php';   // para que las direcciones salgan desde la raíz del sitio
require __DIR__ . '/api/lib/compras.php';
header('X-Robots-Tag: noindex, nofollow'); header('Cache-Control: no-store'); header('Referrer-Policy: no-referrer');
$h = function ($s) { return htmlspecialchars((string)$s, ENT_QUOTES); };
$IMG = ['mariana-y-diego' => 'rosa', 'paulina-y-adrian' => 'paris', 'valeria-y-emiliano' => 'dorado', 'renata-y-emilio' => 'otono', 'julia-y-matias' => 'selva', 'ximena-y-joaquin' => 'olivo',
        'itzel-y-santiago' => 'maya', 'regina-y-tomas' => 'mar', 'daniela-y-alejandro' => 'cancun', 'sofia-y-mateo' => 'jardin', 'isabela-y-rodrigo' => 'gala', 'lucia-y-andres' => 'elegante',
        'camila-y-sebastian' => 'rosas', 'fernanda-y-patricio' => 'irlanda', 'elena-y-nicolas' => 'safari', 'natalia-y-gabriel' => 'navidad'];

$paquete = is_string($_GET['paquete'] ?? null) && se_vende($_GET['paquete']) ? $_GET['paquete'] : '';
$enlace = is_string($_GET['c'] ?? null) ? $_GET['c'] : '';
if ($enlace === '' && $paquete !== '' && !es_complemento($paquete)) { header('Location: ' . base_url() . '#disenos'); exit; }
$c = null; $ver = $paquete !== '' ? 'pagar' : 'nada';
if ($enlace !== '') {
    try {
        asegurar_compras();
        $c = compra_por_enlace($enlace);
        $pagoId = $_GET['payment_id'] ?? $_GET['collection_id'] ?? '';
        if ($c && !(int)$c['pagada'] && is_string($pagoId) && $pagoId !== '') {   // revisar el pago enseguida, sin esperar el aviso
            try { verificar_pago($pagoId, null, (int)$c['id']); } catch (Throwable $e) { error_log('comprar pago: ' . $e->getMessage()); }
            $c = compra_por_enlace($enlace);
        }
    } catch (Throwable $e) { error_log('comprar.php: ' . $e->getMessage()); }
    if ($c) {
        $paquete = $c['paquete'];
        $regreso = ($_GET['pago'] ?? '') !== 'fallo' && (($_GET['pago'] ?? '') === 'pendiente' || in_array($c['mp_estado'], ['pending', 'in_process'], true) || ($_GET['pago'] ?? '') === 'listo');
        $ver = (int)$c['pagada'] ? ($c['invitacion_id'] !== null ? 'usada' : 'pagada') : ($regreso ? 'proceso' : 'fallo');
    }
}
$nombre = $paquete !== '' ? nombre_compra($paquete) : '';
$extra = es_complemento($paquete); $deluxe = $paquete === 'deluxe';
$pide = $extra ? ($paquete === 'dominio' ? 'Escribe el dominio que quieres, el enlace de tu invitación y tu WhatsApp' : 'Pega el enlace de tu invitación y escribe tu WhatsApp')
      : ($deluxe ? 'Menciona las cosas que quieres modificar o agregar en tu invitación' : 'Pon las especificaciones que quieres en tu invitación');
$ej = $extra ? ($paquete === 'dominio' ? 'Ej. anayluis.com' : 'Ej. invitacionesdigitalesbodas.mx/i/ana-y-luis')
    : ($deluxe ? 'Ej. Quiero que el sobre se abra con mariposas y que salga mi perrito' : 'Ej. Que diga “solo adultos” y que los nombres vayan en dorado');
?>
<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow">
<title>Tu paquete · Invitaciones Digitales Bodas</title><link rel="icon" href="img/logo.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,wght@0,400;0,500;1,400&family=Jost:wght@400;500;600&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}[hidden]{display:none!important}
body{margin:0;background:#fffafc;color:#3a1230;font:17px/1.5 Jost,system-ui,sans-serif}
.top{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:4px solid #f6d3e8;background:#fff;color:inherit;text-decoration:none}
.top img{width:36px;height:36px;border-radius:50%}.top b{font:500 1.05rem 'Bodoni Moda',serif}
main{max-width:560px;margin:0 auto;padding:30px 18px 60px}
h1,h2{font-family:'Bodoni Moda',serif;font-weight:400;line-height:1.15;margin:0 0 8px}h1{font-size:2rem}h2{font-size:1.5rem}em{color:#c2418f}
p{margin:0 0 18px;color:#6d5063}a{color:#a83279}
.ok{display:grid;place-items:center;width:58px;height:58px;border-radius:50%;background:#fec0e7;font-size:1.7rem;margin:0 0 16px}
label{display:block;font-weight:600;font-size:1.12rem;margin:26px 0 8px}
textarea{width:100%;min-height:150px;font:inherit;color:inherit;background:#fff;border:1.5px solid #f3b6d9;border-radius:16px;padding:14px 16px;resize:vertical}
textarea:focus{outline:3px solid #fec0e7;border-color:#c2418f}
.b{display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;border:0;border-radius:99px;background:#fec0e7;color:#3a1230;font:600 1.08rem Jost,system-ui,sans-serif;text-decoration:none;cursor:pointer;margin:14px 0 0}
.b:disabled{opacity:.6;cursor:wait}.b:focus-visible,.d a:focus-visible{outline:3px solid #c2418f;outline-offset:2px}
.r{color:#b3202e;min-height:1.5em;margin:10px 0 0}
.d{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:18px}.d a{display:block;text-decoration:none;color:inherit;font-weight:500;line-height:1.25}
.d img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:16px;margin-bottom:6px;background:#fdebf5}
.otra{display:block;text-align:center;margin-top:22px}
</style></head><body>
<a class="top" href="./"><img src="img/logo.jpg" alt=""><b>Invitaciones Digitales Bodas</b></a>
<main>
<?php if ($ver === 'pagar'): ?>
  <h1><?= $extra ? '' : 'Paquete ' ?><em><?= $h($nombre) ?></em></h1>
  <p>$<?= number_format(precio_compra($paquete)) ?> MXN. Pagas en Mercado Pago y después <?= $extra ? 'nos escribes tus datos' : 'eliges tu diseño y llenas tu invitación' ?>.</p>
  <button class="b" id="pagar" type="button">Pagar</button><p class="r" id="error" role="alert"></p>
<?php elseif ($ver === 'pagada' || $ver === 'usada'): ?>
  <div class="ok" aria-hidden="true">✓</div>
  <h1><?= $extra || $deluxe ? '¡Tu pago está <em>listo</em>!' : '¡Ya está <em>pagado</em>!' ?></h1>
  <p><?= $extra ? 'Pagaste: ' . $h($nombre) . '.' : 'Tu paquete ' . $h($nombre) . ' es tuyo.' ?><?= $ver === 'usada' ? ' Tu invitación ya está hecha y la abres con tu enlace.' : '' ?></p>
  <form id="esp">
    <label for="t"><?= $h($pide) ?></label>
    <textarea id="t" maxlength="<?= ESPECIFICACIONES_MAX ?>" placeholder="<?= $h($ej) ?>"><?= $h($c['especificaciones']) ?></textarea>
    <button class="b" id="guardar"><?= $ver === 'usada' || $extra ? 'Guardar' : 'Guardar y elegir mi diseño' ?></button><p class="r" id="error" role="alert"></p>
  </form>
  <?php if ($ver === 'pagada' && !$extra): ?>
  <section id="disenos" hidden><h1>Elige tu <em>diseño</em></h1><p><?= $deluxe ? 'Elige el que más te guste para empezar, y sobre ese hacemos tus cambios.' : '' ?> Tócalo y llena tus datos en 5 minutos.</p>
    <div class="d"><?php foreach (DISENOS_FORMULARIO as $k => $x) echo '<a href="crear.html?diseno=' . $h($k) . '"><img src="img/disenos/' . $h($IMG[$k] ?? 'rosa') . '.jpg" alt="" loading="lazy">' . $h($x['nombre']) . '</a>'; ?></div>
  </section>
  <?php endif; ?>
<?php elseif ($ver === 'proceso'): ?>
  <h1>Tu pago está en <em>proceso</em></h1>
  <p>En cuanto Mercado Pago lo confirme, aquí te va a decir que ya está pagado. Guarda esta página.</p>
  <button class="b" type="button" onclick="location.reload()">Revisar otra vez</button>
<?php elseif ($ver === 'fallo'): ?>
  <h1>El pago no se <em>completó</em></h1><p>Puedes intentarlo de nuevo.</p>
  <a class="b" href="<?= $extra ? 'comprar.php?paquete=' . $h($paquete) : './#disenos' ?>">Intentar de nuevo</a>
<?php else: ?>
  <h1>Elige tu <em>paquete</em></h1><p>No encontramos esa compra.</p><a class="b" href="./#precios">Ver los paquetes</a>
<?php endif; ?>
</main>
<script>
(function(){
  var VER = <?= json_encode($ver) ?>, C = <?= json_encode($c ? $enlace : '', JSON_HEX_TAG) ?>, PAQUETE = <?= json_encode($paquete) ?>, K = "idb-compra", EXTRA = <?= json_encode($extra) ?>;
  var $ = function(i){ return document.getElementById(i); };
  function lee(){ try{ return localStorage.getItem(K) || ""; }catch(e){ return ""; } }
  function pide(d){ return fetch("api/comprar.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) }).then(function(r){ return r.json(); }).then(function(r){ if(!r.ok) throw new Error(r.error || "Intenta de nuevo"); return r; }); }
  // Se recuerda en este celular para que no paguen dos veces y para que el formulario sepa que ya está pagado
  try{
    if(!EXTRA && (VER === "pagada" || VER === "proceso")) localStorage.setItem(K, C);
    if((VER === "usada" || VER === "fallo") && lee() === C) localStorage.removeItem(K);
  }catch(e){}
  if(VER === "pagar"){
    var b = $("pagar");
    var ir = function(){
      b.disabled = true; b.textContent = "Abriendo pago…"; $("error").textContent = "";
      pide({ accion: "pagar", paquete: PAQUETE }).then(function(r){ location.href = r.ir; }, function(e){ $("error").textContent = e.message; b.disabled = false; b.textContent = "Pagar"; });
    };
    b.onclick = ir;
    window.addEventListener("pageshow", function(e){ if(e.persisted){ b.disabled = false; b.textContent = "Pagar"; } });
    var volvio = false; try{ volvio = performance.getEntriesByType("navigation")[0].type === "back_forward"; }catch(e){}
    var ya = EXTRA || /[?&]otra=1/.test(location.search) ? "" : lee();
    if(ya) pide({ accion: "ver", compra: ya }).then(function(r){ if((r.pagada || r.proceso) && !r.usada) location.replace("comprar.php?c=" + ya); else if(!volvio) ir(); }, function(){ if(!volvio) ir(); });
    else if(!volvio) ir();   // si regresaron con "atrás" no se les vuelve a mandar al cobro
  }
  if($("esp")) $("esp").onsubmit = function(e){
    e.preventDefault(); var g = $("guardar"), antes = g.textContent; g.disabled = true; g.textContent = "Guardando…"; $("error").textContent = "";
    pide({ accion: "especificaciones", compra: C, texto: $("t").value }).then(function(){
      g.disabled = false; g.textContent = antes;
      if($("disenos")){ $("esp").hidden = true; $("disenos").hidden = false; $("disenos").scrollIntoView({ behavior: "smooth" }); } else g.textContent = "Guardado ✓";
    }, function(x){ g.disabled = false; g.textContent = antes; $("error").textContent = x.message; });
  };
})();
</script>
</body></html>
