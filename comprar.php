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
$pide = ($deluxe ? 'Menciona las cosas que quieres modificar o agregar en tu invitación' : 'Pon las especificaciones que quieres en tu invitación');
$ej = ($deluxe ? 'Ej. Quiero que el sobre se abra con mariposas y que salga mi perrito' : 'Ej. Que diga “solo adultos” y que los nombres vayan en dorado');
// Complementos: cada dato en su cuadro. Se guardan juntos, un renglón por dato ("Nombre: …")
$CAMPOS = $extra ? array_filter([
    'Nombre' => ['Tu nombre completo', 'Ej. Ana López García', 'autocomplete="name"'],
    'WhatsApp' => ['Tu WhatsApp', 'Ej. 961 123 4567', 'type="tel" inputmode="tel" autocomplete="tel"'],
    'Invitación' => ['El enlace de tu invitación', 'Ej. invitacionesdigitalesbodas.mx/i/ana-y-luis', 'autocapitalize="none" autocorrect="off" spellcheck="false"'],
    'Dominio' => $paquete === 'dominio' ? ['El dominio que quieres', 'Ej. anayluis.com', 'autocapitalize="none" autocorrect="off" spellcheck="false"'] : null,
]) : [];
$ya = [];
foreach (explode("\n", (string)($c['especificaciones'] ?? '')) as $r) if (preg_match('/^(\S+): (.*)$/u', $r, $m)) $ya[$m[1]] = $m[2];
$fecha = '';
if ($extra && $c && (int)$c['pagada']) {
    $st = bd()->prepare('SELECT UNIX_TIMESTAMP(pagada_at) FROM compras WHERE id = ?'); $st->execute([$c['id']]);
    $fecha = (new DateTime('@' . (int)$st->fetchColumn()))->setTimezone(new DateTimeZone('America/Mexico_City'))->format('d/m/Y');
}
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
ol{margin:0 0 20px;padding:0 0 0 24px}li{margin:0 0 8px;padding-left:4px}
input{width:100%;font:inherit;color:inherit;background:#fff;border:1.5px solid #f3b6d9;border-radius:16px;padding:13px 16px}.c label{margin:18px 0 6px;font-size:1.02rem}
textarea{width:100%;min-height:150px;font:inherit;color:inherit;background:#fff;border:1.5px solid #f3b6d9;border-radius:16px;padding:14px 16px;resize:vertical}
input:focus,textarea:focus{outline:3px solid #fec0e7;border-color:#c2418f}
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
  <p>$<?= number_format(precio_compra($paquete)) ?> MXN</p>
  <ol>
    <li>Pagas en Mercado Pago.</li>
    <li>Regresas aquí y escribes tu nombre completo, tu WhatsApp<?= $paquete === 'dominio' ? ', el enlace de tu invitación y el dominio que quieres' : ' y el enlace de tu invitación' ?>.</li>
    <li>Nos mandas por WhatsApp la captura de tu pago y <?= $paquete === 'dominio' ? 'ponemos tu dominio' : 'hacemos tu video' ?>.</li>
  </ol>
  <button class="b" id="pagar" type="button">Pagar</button><p class="r" id="error" role="alert"></p>
<?php elseif ($ver === 'pagada' || $ver === 'usada'): ?>
  <div class="ok" aria-hidden="true">✓</div>
  <h1><?= $extra || $deluxe ? '¡Tu pago está <em>listo</em>!' : '¡Ya está <em>pagado</em>!' ?></h1>
  <p><?= $extra ? 'Pagaste: ' . $h($nombre) . '.' : 'Tu paquete ' . $h($nombre) . ' es tuyo.' ?><?= $ver === 'usada' ? ' Tu invitación ya está hecha y la abres con tu enlace.' : '' ?></p>
  <?php if ($extra): ?>
  <form id="datos" class="c">
    <p style="margin:0">Escribe tus datos para <?= $paquete === 'dominio' ? 'poner tu dominio' : 'hacer tu video' ?>.</p>
    <?php foreach ($CAMPOS as $k => $x) echo '<label for="c-' . $h($k) . '">' . $h($x[0]) . '</label><input id="c-' . $h($k) . '" data-k="' . $h($k) . '" maxlength="200" required placeholder="' . $h($x[1]) . '" value="' . $h($ya[$k] ?? '') . '" ' . $x[2] . '>'; ?>
    <button class="b" id="guardar">Guardar</button><p class="r" id="error" role="alert"></p>
  </form>
  <section id="aviso" hidden>
    <h2>Guardado ✓</h2><p>Ahora mándanos la captura de tu pago. El mensaje ya va escrito con tus datos: solo agrégale la foto.</p>
    <a class="b" id="wa" href="#" target="_blank" rel="noopener">Mandar mi comprobante por WhatsApp</a>
    <button class="otra" id="corregir" type="button" style="width:100%;border:0;background:none;font:inherit;color:#a83279;text-decoration:underline;cursor:pointer;min-height:44px">Corregir mis datos</button>
  </section>
  <?php else: ?>
  <form id="esp">
    <label for="t"><?= $h($pide) ?></label>
    <textarea id="t" maxlength="<?= ESPECIFICACIONES_MAX ?>" placeholder="<?= $h($ej) ?>"><?= $h($c['especificaciones']) ?></textarea>
    <button class="b" id="guardar"><?= $ver === 'usada' ? 'Guardar' : 'Guardar y elegir mi diseño' ?></button><p class="r" id="error" role="alert"></p>
  </form>
  <?php endif; ?>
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
  // Se recuerda en este celular para que el formulario sepa que ya está pagado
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
  }
  if($("datos")){
    $("datos").noValidate = true;
    $("datos").onsubmit = function(e){
      e.preventDefault(); var ins = [].slice.call(this.querySelectorAll("input")), g = $("guardar"), t = [];
      for(var i = 0; i < ins.length; i++){
        var v = ins[i].value.replace(/\s+/g, " ").trim(), k = ins[i].dataset.k;
        if(!v || (k === "WhatsApp" && v.replace(/\D/g, "").length < 10)){ $("error").textContent = !v ? "Falta: " + ins[i].previousElementSibling.textContent.toLowerCase() : "Tu WhatsApp debe tener 10 números"; ins[i].focus(); return; }
        t.push(k + ": " + v);
      }
      t = t.join("\n"); g.disabled = true; g.textContent = "Guardando…"; $("error").textContent = "";
      pide({ accion: "especificaciones", compra: C, texto: t }).then(function(){
        g.disabled = false; g.textContent = "Guardar"; $("datos").hidden = true; $("aviso").hidden = false; $("aviso").scrollIntoView({ block: "center" });
        $("wa").href = "https://wa.me/529618021667?text=" + encodeURIComponent("¡Hola! Ya pagué: " + <?= json_encode($nombre) ?> + " 💍\n\n" + t + "\nFecha de pago: " + <?= json_encode($fecha) ?> + "\nNúmero de pago: " + <?= json_encode((string)($c['mp_pago_id'] ?? '')) ?> + "\n\nAquí va la captura de mi pago:");
      }, function(x){ g.disabled = false; g.textContent = "Guardar"; $("error").textContent = x.message; });
    };
    $("corregir").onclick = function(){ $("aviso").hidden = true; $("datos").hidden = false; };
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
