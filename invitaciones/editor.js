/* Panel "Personaliza los colores y tipografía". Solo lo ve la pareja, cuando su invitación ya está pagada.
   Lo abre el botón "Editar" de la barra (rellenar.js). Los cambios se ven al momento y se guardan con "Guardar". */
window.IDB_EDITOR = function(C, aviso){
  var X = window.IDB_EST, S = window.IDB_SEC, E = window.IDB_ESTILO = Object.assign({ color: "", letra: "", ft: "", fx: "" }, window.IDB_ESTILO || {});
  var COLORES = [["Rosa", "#e08aa4"], ["Rojo", "#b3202e"], ["Vino", "#7a1f3d"], ["Naranja", "#d9742b"], ["Dorado", "#c79a3b"], ["Verde", "#3f7f58"], ["Olivo", "#7a8450"], ["Turquesa", "#2f9c9c"], ["Azul", "#3f72b8"], ["Marino", "#23376b"], ["Lila", "#a88bcf"], ["Morado", "#6f3f9a"], ["Café", "#855c3c"], ["Gris", "#6d6d72"]];
  var LETRA = [["Negro", "#26221f"], ["Café", "#5b3a26"], ["Dorado", "#94702a"], ["Vino", "#7a1f3d"], ["Rosa", "#b34a6e"], ["Azul", "#23376b"], ["Verde", "#2d5a40"], ["Morado", "#573080"]];
  var pareja = C.datos.novia + " & " + C.datos.novio, sucio = false, tocando = false, conColor = E.color;

  var css = document.createElement("style"); css.className = "idb-css";
  css.textContent =
    ".idb-ui,.idb-ui *{box-sizing:border-box}.idb-ed{position:fixed;left:50%;bottom:0;transform:translate(-50%,105%);width:min(100vw,520px);max-height:min(62vh,560px);z-index:100000;background:#fff;color:#3a1230;border-radius:22px 22px 0 0;box-shadow:0 -14px 44px rgba(58,18,48,.26);font:15px/1.4 Jost,system-ui,sans-serif;transition:transform .32s ease;display:flex;flex-direction:column}" +
    ".idb-ed.on{transform:translate(-50%,0)}.idb-ed button{font:inherit;color:inherit;cursor:pointer}.idb-ed-cab{padding:14px 52px 0 18px;position:relative}.idb-ed-cab b{font-weight:600;font-size:1.05rem}" +
    ".idb-ed-x{position:absolute;top:4px;right:6px;width:44px;height:44px;border:0;background:none;font-size:1.7rem!important;line-height:1;color:#7a5a6e!important}" +
    ".idb-tabs{display:flex;gap:6px;padding:10px 14px 0}.idb-tabs button{flex:1;border:0;background:#fff3fa;border-radius:99px;padding:10px 6px;min-height:42px}.idb-tabs button.on{background:#fec0e7;font-weight:600}" +
    ".idb-cuerpo{overflow:auto;padding:12px 16px 8px;flex:1;-webkit-overflow-scrolling:touch}.idb-cuerpo p{margin:0 0 10px;font-size:.92rem;color:#6d5063}.idb-cuerpo h4{margin:4px 0 8px;font:600 .98rem Jost,system-ui,sans-serif}" +
    ".idb-rest{display:block;border:0;background:none;padding:6px 0 0;font-size:.88rem!important;color:#7a5a6e!important}.idb-cuerpo h4{text-transform:uppercase;letter-spacing:.06em;font-size:.8rem!important;font-weight:500!important}" +
    ".idb-fila{display:flex;align-items:center;gap:14px;width:100%;border:0;background:#fbf4f8;border-radius:14px;padding:11px 14px;margin:0 0 10px;text-align:left;min-height:64px}.idb-fila i{width:42px;height:42px;border-radius:9px;flex:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14)}.idb-fila b{display:block;font-weight:500}.idb-fila small{color:#7a5a6e;font-size:.84rem}" +
    ".idb-letra{margin:16px 0 0}.idb-letra label{display:block;text-transform:uppercase;letter-spacing:.06em;font-size:.8rem;margin:0 0 7px}.idb-letra select{width:100%;font:16px Jost,system-ui,sans-serif;color:#3a1230;background:#fbf4f8;border:1px solid #f1d3e5;border-radius:12px;padding:11px 12px;min-height:46px}.idb-ejemplo{text-align:center;padding:14px 6px 4px;line-height:1.3;color:#3a1230}.idb-ejemplo.t{font-size:1.75rem;color:#a83279}.idb-ejemplo.x{font-size:1rem}" +
    ".idb-seg{padding:0 0 12px!important}.idb-cuad{display:grid;grid-template-columns:repeat(12,1fr);border-radius:12px;overflow:hidden}.idb-cuad button{border:0;padding:0;aspect-ratio:1/.8;min-width:0;border-radius:0}.idb-cuad button.on{outline:3px solid #fff;outline-offset:-3px;box-shadow:inset 0 0 0 5px rgba(0,0,0,.45)}" +
    ".idb-espectro{position:relative;height:190px;border-radius:12px;touch-action:none;cursor:crosshair;box-shadow:inset 0 0 0 1px rgba(0,0,0,.1)}.idb-espectro i{display:none;position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1.5px rgba(0,0,0,.5);pointer-events:none}" +
    ".idb-abajo{display:flex;gap:16px;align-items:center;margin:14px 0 12px}.idb-muestra{width:72px;height:72px;border-radius:12px;flex:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14)}.idb-puntos{display:grid;grid-template-columns:repeat(5,34px);gap:8px 14px}.idb-puntos button{width:34px;height:34px;border-radius:50%;border:0;padding:0}" +
    ".idb-dos{display:flex;gap:10px;padding:2px 0 10px}.idb-dos button{flex:1;border-radius:99px;min-height:46px;border:1.5px solid #f3b6d9;background:#fff}.idb-dos .g{background:#fec0e7;border-color:#fec0e7;font-weight:600}" +
    ".idb-sec{background:#fbf4f8;border-radius:14px;padding:8px 12px 10px;margin:0 0 10px}.idb-sec-n{display:block;width:100%;text-align:left;border:0;background:none;padding:6px 0;font-weight:500!important}.idb-sec-b{display:flex;flex-wrap:wrap;gap:7px}.idb-sec-b button,.idb-ida button{border:1px solid #f1d3e5;background:#fff;border-radius:99px;padding:7px 13px;min-height:38px;font-size:.88rem!important}.idb-sec .idb-rojo{color:#a3262a!important}.idb-ida{display:flex;justify-content:space-between;align-items:center;gap:10px}" +
    ".idb-ideas{display:flex;gap:7px;overflow-x:auto;padding:0 0 12px}.idb-ideas button{flex:none;border:1px solid #f1d3e5;background:#fbf4f8;border-radius:99px;padding:8px 13px;font-size:.88rem!important}.idb-campo-ed{display:block;font-size:.88rem;color:#7a5a6e;margin:0 0 10px}.idb-campo-ed input,.idb-campo-ed textarea{display:block;width:100%;margin:5px 0 0!important;font:16px/1.4 Jost,system-ui,sans-serif;color:#3a1230;border:1.5px solid #f3b6d9;border-radius:12px;padding:10px 12px;background:#fff}" +
    ".idb-pie{display:flex;gap:10px;padding:10px 16px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #f6e3ee}.idb-pie button{flex:1;border-radius:99px;min-height:46px;border:1.5px solid #f3b6d9;background:#fff}.idb-pie .g{background:#fec0e7;border-color:#fec0e7;font-weight:600}.idb-pie button:disabled{opacity:.55}" +
    ".idb-grande{width:100%;border:0;border-radius:99px;background:#fec0e7;min-height:48px;font-weight:600!important}.idb-ed textarea{width:100%;font:16px/1.4 Jost,system-ui,sans-serif;color:#3a1230;border:1.5px solid #f3b6d9;border-radius:14px;padding:11px 13px;margin:0 0 10px;resize:vertical;min-height:52px;background:#fff}" +
    "body.idb-tocar :is(.idb-toca){outline:1.5px dashed rgba(194,65,143,.75);outline-offset:3px;cursor:pointer}.idb-toca.idb-sel{outline:2.5px solid #c2418f!important}" +
    ".idb-cinta{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:100000;background:#3a1230;color:#fff;border-radius:99px;padding:8px 8px 8px 18px;font:15px/1.3 Jost,system-ui,sans-serif;display:none;gap:12px;align-items:center;white-space:nowrap}.idb-cinta.on{display:flex}.idb-cinta button{border:0;border-radius:99px;background:#fec0e7;color:#3a1230;font:600 15px Jost,system-ui,sans-serif;min-height:40px;padding:0 18px;cursor:pointer}";
  document.head.appendChild(css);

  function el(t, texto, clase){ var e = document.createElement(t); if(texto) e.textContent = texto; if(clase) e.className = clase; if(t === "button") e.type = "button"; return e; }
  var caja = el("div", "", "idb-ui idb-ed"); caja.setAttribute("role", "dialog"); caja.setAttribute("aria-label", "Personaliza los colores y tipografía");
  var cab = el("div", "", "idb-ed-cab"), tit = el("b", "Personaliza los colores y tipografía"), x = el("button", "×", "idb-ed-x"); x.setAttribute("aria-label", "Cerrar");
  cab.appendChild(tit); cab.appendChild(x);
  var tabs = el("div", "", "idb-tabs"), cuerpo = el("div", "", "idb-cuerpo"), pie = el("div", "", "idb-pie");
  var bR = el("button", "↺ Restaurar plantilla", "idb-rest"), bG = el("button", "Guardar cambios", "g"); cab.appendChild(bR); pie.appendChild(bG);
  [cab, tabs, cuerpo, pie].forEach(function(p){ caja.appendChild(p); }); document.body.appendChild(caja);
  var cinta = el("div", "", "idb-ui idb-cinta"), listo = el("button", "Listo"); cinta.appendChild(el("span", "Toca el texto que quieras cambiar")); cinta.appendChild(listo); document.body.appendChild(cinta);

  function cambio(){ sucio = true; bG.disabled = false; bG.textContent = "Guardar cambios"; }
  function aplicarColor(){ X.letra(""); X.color(E.color); clearTimeout(aplicarColor.t); aplicarColor.t = setTimeout(function(){ if(E.letra) X.letra(E.letra); pintarFilas(); }, 420); }

  // ---------- Colores: dos filas, como "Principal / Texto" ----------
  function hex(c){ var m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(c || ""); return m && m[4] !== "0" ? "#" + [1, 2, 3].map(function(i){ return ("0" + (+m[i]).toString(16)).slice(-2); }).join("") : ""; }
  function luz(h){ return (parseInt(h.slice(1, 3), 16) * .3 + parseInt(h.slice(3, 5), 16) * .59 + parseInt(h.slice(5, 7), 16) * .11) / 255; }
  // Lo que se ve ahora, para enseñarlo cuando la pareja no ha elegido nada
  function actualDe(clave){
    if(E[clave]) return E[clave];
    var l = document.querySelectorAll(clave === "color" ? "a.btn,a.boton,button.btn,form button" : "section p,.papel p"), i, h;
    for(i = 0; i < l.length; i++){ if(l[i].closest(".idb-ui,.idb-panel,.idb-barra")) continue; h = hex(getComputedStyle(l[i])[clave === "color" ? "backgroundColor" : "color"]); if(h && (clave === "color" ? h !== "#ffffff" : luz(h) < .55)) return h; }
    l = document.querySelectorAll("h2,.titulo"); for(i = 0; i < l.length; i++){ h = hex(getComputedStyle(l[i]).color); if(h && luz(h) < .8) return h; }
    return "#5b3a4a";
  }
  var filas = [];
  function pintarFilas(){ filas.forEach(function(f){ var h = actualDe(f.k); f.i.style.background = h; f.s.textContent = E[f.k] ? h.toUpperCase() : (f.k === "color" ? "Original del diseño" : "Automático, combina solo"); }); }
  function fila(n, k){
    var b = el("button", "", "idb-fila"), i = el("i"), d = el("span"), s = el("small"); d.appendChild(el("b", n)); d.appendChild(s); b.appendChild(i); b.appendChild(d);
    b.onclick = function(){ elegir(n, k); }; filas.push({ k: k, i: i, s: s }); return b;
  }

  // ---------- Selector de color: Cuadrícula y Espectro ----------
  var TONOS = [[255, 59, 48], [255, 204, 0], [52, 199, 89], [50, 200, 220], [0, 102, 255], [175, 82, 222], [255, 59, 48]];
  function mez(a, b, t){ return a.map(function(v, i){ return v + (b[i] - v) * t; }); }
  function aHex(v){ return "#" + v.map(function(x){ return ("0" + Math.round(Math.max(0, Math.min(255, x))).toString(16)).slice(-2); }).join(""); }
  function delEspectro(x, y){ var p = y * 6, i = Math.min(5, Math.floor(p)), c = mez(TONOS[i], TONOS[i + 1], p - i); return aHex(x < .5 ? mez([255, 255, 255], c, x * 2) : mez(c, [0, 0, 0], (x - .5) * 2)); }
  function hsl(h, s, l){ var a = s * Math.min(l, 1 - l); return aHex([0, 8, 4].map(function(n){ var k = (n + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); })); }
  var modoColor = "Espectro";
  function elegir(n, k){
    tabs.style.display = pie.style.display = "none"; bR.style.display = "none"; tit.textContent = n; cuerpo.innerHTML = ""; cuerpo.scrollTop = 0;
    var t2 = el("div", "", "idb-tabs idb-seg"), zona = el("div", "", "idb-zona"), abajo = el("div", "", "idb-abajo"), mu = el("i", "", "idb-muestra"), pts = el("div", "", "idb-puntos"), espera;
    function usar(h, ya){
      E[k] = h; if(k === "color" ) E.letra = ""; mu.style.background = h || actualDe(k); cambio();
      clearTimeout(espera); espera = setTimeout(function(){ if(k === "color") aplicarColor(); else X.letra(E.letra); marcas(); }, ya ? 0 : 60);
    }
    function marcas(){ zona.querySelectorAll("button").forEach(function(b){ b.classList.toggle("on", b.value === E[k]); }); }
    function cuadricula(){
      var g = el("div", "", "idb-cuad"), c, r, v;
      for(r = 0; r < 10; r++) for(c = 0; c < 12; c++){
        v = r === 0 ? hsl(0, 0, 1 - c / 11) : hsl([345, 0, 16, 32, 46, 62, 95, 150, 185, 212, 238, 280][c], r < 4 ? .85 : .72, [.17, .25, .34, .44, .54, .64, .74, .84, .92][r - 1]);
        var b = el("button"); b.value = v; b.style.background = v; b.setAttribute("aria-label", "Color " + v); b.onclick = function(){ usar(this.value, true); }; g.appendChild(b);
      }
      zona.appendChild(g); marcas();
    }
    function espectro(){
      var g = el("div", "", "idb-espectro"), pt = el("i"); g.appendChild(pt); zona.appendChild(el("p", "Arrastra el dedo para crear tu propio color")); zona.appendChild(g);
      // La bolita empieza en el color que se ve ahora
      var act = actualDe(k), mejor = 1e9, px = .5, py = 0, i, j, h, dd; function n(z, a){ return parseInt(z.slice(a, a + 2), 16); }
      for(i = 0; i <= 40; i++) for(j = 0; j <= 60; j++){ h = delEspectro(i / 40, j / 60); dd = [1, 3, 5].reduce(function(t, a){ return t + Math.pow(n(h, a) - n(act, a), 2); }, 0); if(dd < mejor){ mejor = dd; px = i / 40; py = j / 60; } }
      pt.style.cssText = "display:block;left:" + px * 100 + "%;top:" + py * 100 + "%;background:" + act;
      g.style.background = "linear-gradient(90deg,#fff,rgba(255,255,255,0) 50%,rgba(0,0,0,0) 50%,#000),linear-gradient(" + TONOS.map(function(c){ return "rgb(" + c + ")"; }).join(",") + ")";
      function en(ev){ var q = g.getBoundingClientRect(), x = Math.max(0, Math.min(1, (ev.clientX - q.left) / q.width)), y = Math.max(0, Math.min(1, (ev.clientY - q.top) / q.height)), h = delEspectro(x, y); pt.style.cssText = "display:block;left:" + x * 100 + "%;top:" + y * 100 + "%;background:" + h; usar(h); }
      g.onpointerdown = function(ev){ ev.preventDefault(); try { g.setPointerCapture(ev.pointerId); } catch(_){} g.onpointermove = en; en(ev); };
      g.onpointerup = g.onpointercancel = function(){ g.onpointermove = null; };
    }
    function ver(m){ modoColor = m; t2.querySelectorAll("button").forEach(function(b){ b.classList.toggle("on", b.textContent === m); }); zona.innerHTML = ""; (m === "Espectro" ? espectro : cuadricula)(); }
    ["Espectro", "Cuadrícula"].forEach(function(m){ var b = el("button", m); b.onclick = function(){ ver(m); }; t2.appendChild(b); });
    mu.style.background = actualDe(k); abajo.appendChild(mu);
    (k === "color" ? COLORES : LETRA).slice(0, 10).forEach(function(c){ var b = el("button"); b.style.background = c[1]; b.setAttribute("aria-label", c[0]); b.title = c[0]; b.onclick = function(){ usar(c[1], true); }; pts.appendChild(b); });
    abajo.appendChild(pts); cuerpo.appendChild(t2); cuerpo.appendChild(zona); cuerpo.appendChild(abajo);
    cuerpo.appendChild(el("p", k === "color" ? "Toda la invitación cambia a tonos de ese color y las letras se acomodan solas. Las fotos no cambian." : "Si un color no se alcanza a leer, lo oscurecemos o aclaramos un poquito."));
    var f = el("div", "", "idb-dos"), a = el("button", k === "color" ? "Color original" : "Automático"), l = el("button", "Listo", "g"); a.onclick = function(){ usar("", true); }; l.onclick = function(){ abrir("Diseño"); }; f.appendChild(a); f.appendChild(l); cuerpo.appendChild(f);
    ver(modoColor); caja.classList.add("on");
  }

  // ---------- Letras: lista y su ejemplo debajo ----------
  var PRIMERO = ["Playfair Display", "Cormorant Garamond", "Great Vibes", "Dancing Script", "Inter", "Lora", "Montserrat", "Nunito", "Source Sans 3", "Outfit"];
  function fuente(n, clave, muestra, clase){
    var g = el("div", "", "idb-letra"), id = "idb-" + clave, la = el("label", n), s = document.createElement("select"), ej = el("div", muestra, "idb-ejemplo " + clase); la.htmlFor = s.id = id;
    var l = X.LETRAS.filter(function(f){ return clave === "ft" || !f[4]; }).map(function(f){ return f[0]; });
    [""].concat(PRIMERO.filter(function(f){ return l.indexOf(f) >= 0; }), l.filter(function(f){ return PRIMERO.indexOf(f) < 0; })).forEach(function(f){ var o = el("option", f || "Original del diseño"); o.value = f; s.appendChild(o); });
    function ver(){ var f = X.LETRAS.filter(function(y){ return y[0] === E[clave]; })[0], o = document.querySelector(clave === "ft" ? ".idb-t,h2,.titulo" : ".idb-x,section p"); ej.style.fontFamily = f ? "'" + f[0] + "'," + f[2] : o ? getComputedStyle(o).fontFamily : ""; }
    s.value = E[clave] || ""; s.onchange = function(){ E[clave] = s.value; X.letras(E.ft, E.fx); cambio(); ver(); }; ver();
    g.appendChild(la); g.appendChild(s); g.appendChild(ej); return g;
  }

  // ---------- Secciones: agregar, duplicar y borrar ----------
  function ir(e){ setTimeout(function(){ var q = e.getBoundingClientRect(); scrollTo({ top: Math.max(0, q.top + scrollY - 70), behavior: "smooth" }); }, 30); }
  function renglon(b){
    var r = el("div", "", "idb-sec"), n = el("button", S.nombre(b), "idb-sec-n"), z = el("div", "", "idb-sec-b"), x; n.onclick = function(){ ir(b.els[0]); }; r.appendChild(n);
    if(S.esNueva(b)){ x = el("button", "Editar"); x.onclick = function(){ formulario(null, b); }; z.appendChild(x); }
    x = el("button", "Agregar abajo"); x.onclick = function(){ formulario(b); }; z.appendChild(x);
    if(S.duplicable(b)){ x = el("button", "Duplicar"); x.onclick = function(){ var c = S.duplicar(b); X.letra(E.letra); cambio(); abrir("Secciones", true); ir(c.els[0]); aviso("Sección duplicada"); }; z.appendChild(x); }
    x = el("button", "Borrar", "idb-rojo"); x.onclick = function(){
      var sig = b.els[b.els.length - 1].nextElementSibling; b.nombre = S.nombre(b); S.quitar(b); cambio(); abrir("Secciones", true); if(sig) ir(sig);
    }; z.appendChild(x);
    r.appendChild(z); return r;
  }
  var IDEAS = ["Nuestra historia", "Unas palabras", "Nuestros padres", "Nuestros padrinos", "Damas y caballeros", "Itinerario", "Menú", "Hospedaje", "Transporte", "Nuestra canción", "Regalos"];
  function campo(n, t, v, ay, max){ var l = el("label", n, "idb-campo-ed"), i = document.createElement(t); i.value = v || ""; i.placeholder = ay; i.maxLength = max; if(t === "textarea") i.rows = 4; l.appendChild(i); return [l, i]; }
  function formulario(tras, b){
    var d = b ? b.dato : {}; tabs.style.display = pie.style.display = "none"; bR.style.display = "none"; tit.textContent = b ? "Editar sección" : "Agregar sección"; cuerpo.innerHTML = ""; cuerpo.scrollTop = 0;
    var a = campo("Título", "input", d.tit, "Ej. Transporte", 80), c = campo("Texto (un renglón por línea)", "textarea", d.txt, "Escribe aquí lo que quieras contar", 1500), e = campo("Botón (opcional)", "input", d.bt, "Ej. Ver mapa", 40), u = campo("Enlace del botón", "input", d.url, "https://", 500); u[1].inputMode = "url";
    if(!b){ var ch = el("div", "", "idb-ideas"); IDEAS.forEach(function(t){ var q = el("button", t); q.onclick = function(){ a[1].value = t; c[1].focus(); }; ch.appendChild(q); }); cuerpo.appendChild(ch); }
    [a, c, e, u].forEach(function(z){ cuerpo.appendChild(z[0]); });
    var f = el("div", "", "idb-dos"), no = el("button", "Cancelar"), si = el("button", b ? "Listo" : "Agregar", "g"); no.onclick = function(){ abrir("Secciones"); };
    si.onclick = function(){
      var v = { tit: a[1].value.replace(/\s+/g, " ").trim(), txt: c[1].value.trim(), bt: e[1].value.trim(), url: u[1].value.trim() };
      if(!v.tit && !v.txt){ aviso("Escribe un título o un texto"); a[1].focus(); return; }
      if(v.url && !/^https?:\/\//i.test(v.url)) v.url = "https://" + v.url;
      if(v.bt && !/^https?:\/\/[^\s]+\.[^\s]+/i.test(v.url)){ aviso("Pega el enlace del botón"); u[1].focus(); return; }
      if(!v.bt) v.url = "";
      if(b){ Object.assign(b.dato, v); S.escribir(b); } else { b = S.agregar(tras, v); if(!b){ aviso("No se pudo agregar aquí"); return; } }
      X.letras(E.ft, E.fx); X.letra(E.letra); cambio(); abrir("Secciones"); ir(b.els[0]);
    };
    f.appendChild(no); f.appendChild(si); cuerpo.appendChild(f); caja.classList.add("on");
  }

  // Para editar textos o secciones hay que estar dentro: abre el sobre si sigue cerrado
  function entrar(){ var a = document.getElementById("abrir"); if(a && a.getClientRects().length && getComputedStyle(a).visibility !== "hidden") a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })); }

  var PARTES = {
    "Diseño": function(){
      filas = []; bR.style.display = "";
      cuerpo.appendChild(el("h4", "Colores"));
      if(X.fijo) cuerpo.appendChild(el("p", "Este diseño conserva su color de fondo. Sí puedes cambiar las letras, los textos y las secciones."));
      else cuerpo.appendChild(fila("Color de fondo", "color"));
      cuerpo.appendChild(fila("Color de letras", "letra")); pintarFilas();
      cuerpo.appendChild(fuente("Fuente de títulos", "ft", pareja, "t")); cuerpo.appendChild(fuente("Fuente de texto", "fx", "Nos casamos y queremos compartir este día tan especial contigo.", "x"));
    },
    Textos: function(){
      cuerpo.appendChild(el("p", "Baja por tu invitación, toca cualquier texto y escribe lo que tú quieras."));
      var b = el("button", "Tocar un texto", "idb-grande"); b.onclick = function(){ entrar(); modo(true); }; cuerpo.appendChild(b);
    },
    Secciones: function(){
      entrar(); cuerpo.appendChild(el("p", "Toca el nombre para verla en tu invitación."));
      S.lista().forEach(function(b){ cuerpo.appendChild(renglon(b)); });
      var q = S.quitadas(); if(q.length){ cuerpo.appendChild(el("h4", "Secciones borradas")); q.forEach(function(b){ var r = el("div", "", "idb-sec idb-ida"), x = el("button", "Recuperar"); r.appendChild(el("span", b.nombre || "Sección")); x.onclick = function(){ S.regresar(b); cambio(); abrir("Secciones", true); ir(b.els[0]); }; r.appendChild(x); cuerpo.appendChild(r); }); }
    }
  }, actual = "Diseño";
  function abrir(n, quieto){
    var alto = quieto ? cuerpo.scrollTop : 0;
    actual = n || actual; tabs.style.display = pie.style.display = ""; bR.style.display = "none"; tit.textContent = actual === "Diseño" ? "Personaliza los colores y tipografías" : actual;
    tabs.innerHTML = ""; Object.keys(PARTES).forEach(function(k){ var b = el("button", k, k === actual ? "on" : ""); b.onclick = function(){ abrir(k); }; tabs.appendChild(b); });
    cuerpo.innerHTML = ""; PARTES[actual](); cuerpo.scrollTop = alto; caja.classList.add("on"); cinta.classList.remove("on");
  }
  function cerrar(){ caja.classList.remove("on"); modo(false, true); }
  x.onclick = function(){ if(tit.textContent === "Cambia el texto") modo(true); else if(tabs.style.display === "none") abrir(); else { cerrar(); if(sucio) aviso("Recuerda guardar tus cambios"); } };

  // ---------- Tocar y cambiar textos ----------
  function editables(e){ return Array.prototype.filter.call(e.childNodes, function(n){ return n.nodeType === 3 && X.textoDe(n); }); }
  function modo(si, callado){
    tocando = si; document.body.classList.toggle("idb-tocar", si); cinta.classList.toggle("on", si); quitarSel();
    if(si){ document.querySelectorAll(".idb-nueva").forEach(function(e){ e.classList.add("idb-toca"); }); caja.classList.remove("on"); document.querySelectorAll("body *").forEach(function(e){ if(!e.classList.contains("idb-toca") && !e.closest(".idb-ui,.idb-nueva") && editables(e).length) e.classList.add("idb-toca"); }); }
    else if(!callado) abrir("Textos");
  }
  function quitarSel(){ document.querySelectorAll(".idb-sel").forEach(function(e){ e.classList.remove("idb-sel"); }); }
  listo.onclick = function(){ modo(false); };
  document.addEventListener("click", function(ev){
    if(!tocando || ev.target.closest(".idb-ui, .idb-barra, .idb-panel, #abrir")) return;
    var nv = ev.target.closest(".idb-nueva"); if(nv){ ev.preventDefault(); ev.stopPropagation(); cinta.classList.remove("on"); tocando = false; document.body.classList.remove("idb-tocar"); formulario(null, S.de(nv)); return; }
    var t = ev.target.closest(".idb-toca"); if(!t && ev.target.querySelector) t = ev.target.querySelector(".idb-toca") && ev.target.children.length < 4 ? ev.target.querySelector(".idb-toca") : null;
    ev.preventDefault(); ev.stopPropagation(); if(t) escribir(t);
  }, true);
  function escribir(e){
    quitarSel(); e.classList.add("idb-sel"); tabs.style.display = pie.style.display = "none"; tit.textContent = "Cambia el texto"; cuerpo.innerHTML = ""; cinta.classList.remove("on");
    var ns = editables(e);
    ns.forEach(function(n, i){ var d = X.textoDe(n), a = document.createElement("textarea"); a.maxLength = 600; a.value = d.t !== undefined && d.t !== null ? d.t : d.o; a.rows = Math.min(5, Math.ceil(a.value.length / 38) || 1); a.setAttribute("aria-label", "Texto " + (i + 1)); a.oninput = function(){ X.ponerTexto(d, a.value.replace(/\s+/g, " ").trim()); cambio(); }; cuerpo.appendChild(a); });
    var f = el("div", "", "idb-dos"), v = el("button", "Texto original"), b = el("button", "Listo", "g"); b.onclick = function(){ modo(true); };
    v.onclick = function(){ ns.forEach(function(n){ X.ponerTexto(X.textoDe(n), null); }); cambio(); escribir(e); }; f.appendChild(v); f.appendChild(b); cuerpo.appendChild(f); caja.classList.add("on");
    setTimeout(function(){ e.scrollIntoView({ block: "start", behavior: "smooth" }); scrollBy(0, -90); }, 40);
  }

  // ---------- Guardar y restaurar ----------
  function enviar(ok){
    bG.disabled = true; bG.textContent = "Guardando…";
    fetch(C.api + "editar.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: C.slug, token: C.token, estilo: E, textos: X.cambios(), secciones: S.estado() }) })
      .then(function(r){ return r.json(); }).then(function(r){ if(!r.ok) throw new Error(r.error || "No se pudo guardar"); sucio = false; ok(); })
      .catch(function(e){ aviso(e.message === "Failed to fetch" ? "Sin conexión. Intenta de nuevo." : e.message); bG.textContent = "Guardar cambios"; bG.disabled = false; });
  }
  bG.onclick = function(){ enviar(function(){ if(conColor && !E.color){ location.reload(); return; } bG.textContent = "Guardado ✓"; aviso("Cambios guardados ✓"); }); };
  // Regresa colores y letras a los de la plantilla; lo escrito y las secciones no se tocan
  bR.onclick = function(){ E.color = E.letra = E.ft = E.fx = ""; aplicarColor(); X.letras("", ""); cambio(); abrir("Diseño"); aviso("Colores y letras originales"); };
  addEventListener("beforeunload", function(e){ if(sucio){ e.preventDefault(); e.returnValue = ""; } });
  return function(){ abrir(); };
};
