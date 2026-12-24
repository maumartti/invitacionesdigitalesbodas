/* Panel "Personaliza los colores y tipografía". Solo lo ve la pareja, cuando su invitación ya está pagada.
   Lo abre el botón "Editar" de la barra (rellenar.js). Los cambios se ven al momento y se guardan con "Guardar". */
window.IDB_EDITOR = function(C, aviso){
  var X = window.IDB_EST, S = window.IDB_SEC, F = window.IDB_FOT, E = window.IDB_ESTILO = Object.assign({ color: "", letra: "", lc: "", ft: "", fx: "", sello: "", sd: "", sl: "" }, window.IDB_ESTILO || {});
  var pareja = C.datos.novia + " & " + C.datos.novio, sucio = false, tocando = false, sub = false, vuelta = 0, enviando = false, repetir = false, conColor = E.color;

  var css = document.createElement("style"); css.className = "idb-css";
  css.textContent =
    ".idb-ui,.idb-ui *{box-sizing:border-box}.idb-ed{position:fixed;left:50%;bottom:0;transform:translate(-50%,105%);width:min(100vw,520px);max-height:min(62vh,560px);z-index:100000;background:#fff;color:#3a1230;border-radius:22px 22px 0 0;box-shadow:0 -14px 44px rgba(58,18,48,.26);font:15px/1.4 Jost,system-ui,sans-serif;transition:transform .32s ease;display:flex;flex-direction:column}" +
    ".idb-ed.on{transform:translate(-50%,0)}.idb-ed button{font:inherit;color:inherit;cursor:pointer}.idb-ed-cab{padding:14px 52px 0 18px;position:relative}.idb-ed-cab b{font-weight:600;font-size:1.05rem}" +
    ".idb-ed-x{position:absolute;top:4px;right:6px;width:44px;height:44px;border:0;background:none;font-size:1.7rem!important;line-height:1;color:#7a5a6e!important}" +
    ".idb-tabs{display:flex;gap:6px;padding:10px 14px 0}.idb-tabs button{flex:1;border:0;background:#fff3fa;border-radius:99px;padding:10px 6px;min-height:42px}.idb-tabs button.on{background:#fec0e7;font-weight:600}" +
    ".idb-cuerpo{overflow:auto;padding:12px 16px 8px;flex:1;-webkit-overflow-scrolling:touch}.idb-cuerpo p{margin:0 0 10px;font-size:.92rem;color:#6d5063}.idb-cuerpo h4{margin:4px 0 8px;font:600 .98rem Jost,system-ui,sans-serif}" +
    ".idb-rest{display:block;border:0;background:none;padding:6px 0 0;font-size:.88rem!important;color:#7a5a6e!important}.idb-cuerpo h4{text-transform:uppercase;letter-spacing:.06em;font-size:.8rem!important;font-weight:500!important}" +
    ".idb-ren{display:flex;align-items:center;gap:14px;width:100%;border:0;background:#fbf4f8;border-radius:14px;padding:11px 14px;margin:0 0 10px;text-align:left;min-height:64px}.idb-ren i{width:42px;height:42px;border-radius:9px;flex:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14)}.idb-ren b{display:block;font-weight:500}.idb-ren small{color:#7a5a6e;font-size:.84rem}" +
    ".idb-letra{margin:16px 0 0}.idb-letra label{display:block;text-transform:uppercase;letter-spacing:.06em;font-size:.8rem;margin:0 0 7px}.idb-letra select{width:100%;font:16px Jost,system-ui,sans-serif;color:#3a1230;background:#fbf4f8;border:1px solid #f1d3e5;border-radius:12px;padding:11px 12px;min-height:46px}.idb-ejemplo{text-align:center;padding:14px 6px 4px;line-height:1.3;color:#3a1230}.idb-ejemplo.t{font-size:1.75rem;color:#a83279}.idb-ejemplo.x{font-size:1rem}" +
    ".idb-seg{padding:0 0 12px!important}.idb-cuad{display:grid;grid-template-columns:repeat(12,1fr);border-radius:12px;overflow:hidden}.idb-cuad button{border:0;padding:0;aspect-ratio:1/.62;min-width:0;border-radius:0}.idb-cuad button.on{outline:3px solid #fff;outline-offset:-3px;box-shadow:inset 0 0 0 5px rgba(0,0,0,.45)}" +
    ".idb-espectro{position:relative;height:160px;border-radius:12px;touch-action:none;cursor:crosshair;box-shadow:inset 0 0 0 1px rgba(0,0,0,.1)}.idb-espectro i{display:none;position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1.5px rgba(0,0,0,.5);pointer-events:none}" +
    ".idb-zona{margin:0 0 12px}.idb-muestra{display:inline-block;vertical-align:middle;width:30px;height:30px;margin:-4px 10px -2px 0;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14)}" +
    ".idb-dos{display:flex;gap:10px;padding:2px 0 10px}.idb-dos button{flex:1;border-radius:99px;min-height:46px;border:1.5px solid #f3b6d9;background:#fff}.idb-dos .g{background:#fec0e7;border-color:#fec0e7;font-weight:600}" +
    ".idb-sec{background:#fbf4f8;border-radius:14px;padding:8px 12px 10px;margin:0 0 10px}.idb-sec-n{display:block;width:100%;text-align:left;border:0;background:none;padding:6px 0;font-weight:500!important}.idb-sec-b{display:flex;flex-wrap:wrap;gap:7px}.idb-sec-b button,.idb-ida button{border:1px solid #f1d3e5;background:#fff;border-radius:99px;padding:7px 13px;min-height:38px;font-size:.88rem!important}.idb-sec .idb-rojo{color:#a3262a!important}.idb-ida{display:flex;justify-content:space-between;align-items:center;gap:10px}" +
    ".idb-ideas{display:flex;gap:7px;overflow-x:auto;padding:0 0 12px}.idb-ideas button{flex:none;border:1px solid #f1d3e5;background:#fbf4f8;border-radius:99px;padding:8px 13px;font-size:.88rem!important}.idb-campo-ed{display:block;font-size:.88rem;color:#7a5a6e;margin:0 0 10px}.idb-campo-ed input,.idb-campo-ed textarea{display:block;width:100%;margin:5px 0 0!important;font:16px/1.4 Jost,system-ui,sans-serif;color:#3a1230;border:1.5px solid #f3b6d9;border-radius:12px;padding:10px 12px;background:#fff}" +
    ".idb-pie{display:flex;gap:10px;padding:10px 16px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #f6e3ee}.idb-pie button{flex:1;border-radius:99px;min-height:46px;border:1.5px solid #f3b6d9;background:#fff}.idb-pie .g{background:#fec0e7;border-color:#fec0e7;font-weight:600}.idb-pie button:disabled{opacity:.55}" +
    ".idb-grande{width:100%;border:0;border-radius:99px;background:#fec0e7;min-height:48px;font-weight:600!important}.idb-ed textarea{width:100%;font:16px/1.4 Jost,system-ui,sans-serif;color:#3a1230;border:1.5px solid #f3b6d9;border-radius:14px;padding:11px 13px;margin:0 0 10px;resize:vertical;min-height:52px;background:#fff}" +
    "body.idb-tocar :is(.idb-toca){outline:1px dashed rgba(194,65,143,.42);outline-offset:2px;cursor:pointer}body.idb-tocar :is(.idb-enbloque.idb-toca,.idb-enbloque .idb-toca,.idb-caja .idb-toca,.idb-ensello,footer,footer .idb-toca,.creditos,.creditos .idb-toca):not(.idb-sel){outline-color:transparent}body.idb-tocar .idb-caja.idb-contexto{outline:1px dashed rgba(194,65,143,.5);outline-offset:3px}.idb-bloque{position:absolute;border:1px dashed rgba(194,65,143,.5);border-radius:8px;pointer-events:none}.idb-toca.idb-sel{outline:2.5px solid #c2418f!important}" +
    ".idb-cinta{position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#3a1230;color:#fff;padding:9px 12px calc(10px + env(safe-area-inset-bottom));font:14px/1.3 Jost,system-ui,sans-serif;display:none;gap:7px 8px;align-items:center;justify-content:center;flex-wrap:wrap}.idb-cinta.on{display:flex}.idb-cinta.on:has(~.idb-cinta.on){visibility:hidden}.idb-cinta span{flex:1 0 100%;text-align:center}.idb-cinta button{border:0;border-radius:99px;background:#fec0e7;color:#3a1230;font:600 14px Jost,system-ui,sans-serif;min-height:42px;padding:0 16px;cursor:pointer}" +
    "body.idb-tocar{padding-bottom:var(--idb-abajo,90px)!important}body.idb-tocar .idb-conmas{margin-bottom:calc(var(--idb-mb,0px) + 50px)!important;transition:none!important}.idb-capa{position:absolute;left:0;top:0;width:100%;height:0;z-index:99990}.idb-pil{position:absolute;display:flex;gap:6px;right:8px;pointer-events:none}.idb-pil button,.idb-mas-b{pointer-events:auto;border:1px solid #f3b6d9;background:rgba(255,255,255,.95);color:#3a1230;border-radius:99px;font:500 13px Jost,system-ui,sans-serif;min-height:34px;padding:0 12px;cursor:pointer;box-shadow:0 3px 10px rgba(58,18,48,.16)}.idb-pil .idb-rojo{color:#a3262a}.idb-mas-b{position:absolute;left:50%;transform:translate(-50%,-50%);white-space:nowrap}" +
    "body.idb-tocar .idb-barra{display:none}.idb-vista{display:block;width:100%;height:170px;object-fit:cover;border-radius:14px;margin:0 0 12px;background:#fbf4f8}.idb-elige{display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;border-radius:99px;background:#fec0e7;min-height:48px;font-weight:600;margin:0 0 10px;cursor:pointer}.idb-elige input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}";
  css.textContent += ".idb-pil .idb-fl{min-width:38px;padding:0;font-size:17px;line-height:1}.idb-pil button:disabled{opacity:.35}" +
    "";
  css.textContent += ".idb-guia{position:fixed;left:0;right:0;top:0;z-index:100001;background:#3a1230;color:#fff;padding:calc(7px + env(safe-area-inset-top)) 12px 7px;font:500 15px/1.25 Jost,system-ui,sans-serif;display:none;align-items:center;justify-content:center;gap:14px}body.idb-tocar .idb-guia{display:flex}.idb-guia div{max-width:640px}.idb-guia span{display:block}.idb-guia small{display:block;font:400 12.5px/1.3 Jost,system-ui,sans-serif;opacity:.92;margin-top:2px}.idb-guia button{flex:none;display:flex;align-items:center;gap:6px;min-height:42px;border:0;border-radius:99px;padding:0 15px;background:#fec0e7;color:#3a1230;font:600 14px Jost,system-ui,sans-serif;cursor:pointer}.idb-guia button:disabled{opacity:.4;cursor:default}" +
    "idb-t{outline:2.5px solid #c2418f;outline-offset:5px;border-radius:3px;background:rgba(255,255,255,.28);-webkit-user-select:text!important;user-select:text!important;pointer-events:auto!important;cursor:text;min-width:1ch;caret-color:#c2418f;white-space:pre-wrap}idb-t:empty::before{content:'\\200b'}" +
    ".idb-partes{display:flex;gap:4px;background:rgba(255,255,255,.13);border-radius:99px;padding:3px}.idb-partes button{background:none!important;color:#fff!important;padding:0 16px!important}.idb-partes button.on{background:#fff!important;color:#3a1230!important}.idb-partes button:disabled{opacity:.6}@media (max-width:480px){.idb-cinta{gap:6px!important}.idb-cinta button{flex:1 1 auto;font-size:14px!important;padding:0 9px!important;min-height:42px;white-space:nowrap}.idb-partes{flex:1 0 100%}}" +
    "body.idb-escribe :is(.idb-cinta,.idb-capa){visibility:hidden!important}.idb-bar{position:fixed;z-index:100000;width:max-content;max-width:min(94vw,400px);background:#fff;color:#3a1230;border-radius:18px;box-shadow:0 10px 34px rgba(58,18,48,.32);padding:8px;font:15px/1.3 Jost,system-ui,sans-serif;display:none}.idb-bar.on{display:block}.idb-bar .idb-campo-ed{display:block;margin:2px 4px 8px;font-size:.88rem;width:min(86vw,376px)}.idb-bar input{display:block;width:100%;font:16px Jost,system-ui,sans-serif;color:#3a1230;border:1.5px solid #f3b6d9;border-radius:12px;padding:9px 11px;margin-top:4px;background:#fff}" +
    ".idb-bar div{display:flex;gap:8px}.idb-bar button{flex:1;min-height:42px;border-radius:99px;border:1.5px solid #f3b6d9;background:#fff;color:#3a1230;padding:0 18px;font:600 15px Jost,system-ui,sans-serif;cursor:pointer;white-space:nowrap}.idb-bar .g{background:#fec0e7;border-color:#fec0e7}" +
    ".idb-tache{position:absolute;width:36px;height:36px;margin:-18px 0 0 -18px;padding:0;border:0;background:none;pointer-events:auto;cursor:pointer;display:grid;place-items:center}.idb-tache::before{content:'×';width:27px;height:27px;border-radius:50%;background:#fff;color:#b3202e;border:1.5px solid #f0b9c4;box-shadow:0 2px 8px rgba(58,18,48,.25);display:grid;place-items:center;font:600 20px/1 Jost,system-ui,sans-serif}.idb-tache.chico{width:26px;height:26px;margin:-13px 0 0 -13px}.idb-tache.chico::before{width:20px;height:20px;font-size:16px;border-color:#f3cdd5;box-shadow:0 1px 4px rgba(58,18,48,.22)}.idb-tache.idb-otra::before{content:'+';background:#fec0e7;color:#3a1230;border-color:#fff}" +
    "body.idb-tocar{-webkit-touch-callout:none}body.idb-tocar :not(input,textarea,idb-t){-webkit-user-select:none;user-select:none}.idb-dibujos{display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:8px;margin:0 0 12px}.idb-dibujos h4{grid-column:1/-1;margin:6px 0 0}.idb-dibujos button{border:1.5px solid #f1d3e5;background:#fff;border-radius:14px;aspect-ratio:1;padding:9px;display:grid;place-items:center}.idb-largos{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:8px}.idb-largos button{aspect-ratio:auto;min-height:54px;padding:6px 8px}.idb-dibujos button.on{border-color:#c2418f;background:#fff0f8}.idb-dibujos svg{width:100%;height:100%;fill:none;stroke:#8d2f66;color:#8d2f66;stroke-linecap:round;stroke-linejoin:round;overflow:visible}" +
    "";
  document.head.appendChild(css);

  function el(t, texto, clase){ var e = document.createElement(t); if(texto) e.textContent = texto; if(clase) e.className = clase; if(t === "button") e.type = "button"; return e; }
  var caja = el("div", "", "idb-ui idb-ed"); caja.setAttribute("role", "dialog"); caja.setAttribute("aria-label", "Personaliza los colores y tipografía");
  var cab = el("div", "", "idb-ed-cab"), tit = el("b", "Personaliza los colores y tipografía"), x = el("button", "×", "idb-ed-x"); x.setAttribute("aria-label", "Cerrar");
  cab.appendChild(tit); cab.appendChild(x);
  var tabs = el("div", "", "idb-tabs"), cuerpo = el("div", "", "idb-cuerpo"), pie = el("div", "", "idb-pie");
  var bR = el("button", "↺ Restaurar plantilla", "idb-rest"), bG = el("button", "Guardar cambios", "g"); cab.appendChild(bR); pie.appendChild(bG);
  [cab, tabs, cuerpo, pie].forEach(function(p){ caja.appendChild(p); }); document.body.appendChild(caja);
  var cinta = el("div", "", "idb-ui idb-cinta"), listo = el("button", "Listo"); var guia = el("div", "", "idb-ui idb-guia"), des = el("button", "", "idb-des"), DICE = "Toca lo que quieras cambiar", AYUDA = "Con × lo quitas. Lo que dejes en blanco no sale.", est = el("span", DICE), ayu = el("small", AYUDA), bCol = el("button", "Colores y letras"), bPar = el("div", "", "idb-partes"), bSob = el("button", "Sobre"), bTar = el("button", "Tarjeta"), bInv = el("button", "Invitación"); listo.textContent = "Terminar"; des.innerHTML = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>'; des.appendChild(document.createTextNode("Deshacer")); des.disabled = true; var gt = el("div"); gt.appendChild(est); gt.appendChild(ayu); guia.appendChild(gt); guia.appendChild(des); document.body.appendChild(guia);
  [bSob, bTar, bInv].forEach(function(b){ bPar.appendChild(b); }); cinta.appendChild(bPar); cinta.appendChild(bCol); cinta.appendChild(listo); document.body.appendChild(cinta);

  // Cada cambio se guarda solo, un momento después
  function salir(e){ e.preventDefault(); e.returnValue = ""; }   // avisa solo si hay cambios sin guardar
  function cambio(){ sucio = true; addEventListener("beforeunload", salir); vuelta++; bG.disabled = false; bG.textContent = "Guardar cambios"; estado("Guardando…"); if(window.IDB_CABE){ clearTimeout(cambio.c); cambio.c = setTimeout(window.IDB_CABE, 350); } clearTimeout(cambio.t); cambio.t = setTimeout(function(){ enviar(); }, 1100); }
  // ---------- Deshacer ----------
  var hist = [], serie = 0;
  function recuerda(f, clave){ var u = hist[hist.length - 1]; if(clave && u && u.k === clave) return; hist.push({ f: f, k: clave }); if(hist.length > 80) hist.shift(); des.disabled = false; }
  function recuerdaE(clave){ var a = Object.assign({}, E); recuerda(function(){ Object.assign(E, a); aplicarColor(); X.letras(E.ft, E.fx); X.sello(E.sello); S.dibujoSello(E.sd); }, clave); }
  des.onclick = function(){
    terminar(); var u = hist.pop(), dis = caja.classList.contains("on") && caja.contains(bR) && bR.style.display !== "none"; des.disabled = !hist.length; if(!u) return;
    u.f(); if(dis) abrir("Diseño", true); else cerrar(); repasar(); cambio();
  };
  function repasar(){ marcarTocables(); if(window.IDB_CENTRAR) window.IDB_CENTRAR(); pildoras(); }
  function aplicarColor(){ X.letra(""); X.color(E.color); clearTimeout(aplicarColor.t); aplicarColor.t = setTimeout(function(){ X.letra(E.letra); S.tintas(); pintarFilas(); }, 420); }

  // ---------- Colores: dos filas, como "Principal / Texto" ----------
  function hex(c){ var m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(c || ""); return m && m[4] !== "0" ? "#" + [1, 2, 3].map(function(i){ return ("0" + (+m[i]).toString(16)).slice(-2); }).join("") : ""; }
  function luz(h){ return (parseInt(h.slice(1, 3), 16) * .3 + parseInt(h.slice(3, 5), 16) * .59 + parseInt(h.slice(5, 7), 16) * .11) / 255; }
  // Lo que se ve ahora, para enseñarlo cuando la pareja no ha elegido nada
  function actualDe(clave){
    if(E[clave]) return E[clave]; if(clave === "sello") return X.selloDe();
    if(clave === "lc"){ var z = document.querySelectorAll(".eyebrow,.caps,.padres small,section small"), y; for(y = 0; y < z.length; y++){ var g = z[y].getClientRects().length && hex(getComputedStyle(z[y]).color); if(g && luz(g) < .7) return g; } }
    var l = document.querySelectorAll(clave === "color" ? "a.btn,a.boton,button.btn,form button" : "section p,.papel p"), i, h;
    for(i = 0; i < l.length; i++){ if(l[i].closest(".idb-ui,.idb-panel,.idb-barra")) continue; h = hex(getComputedStyle(l[i])[clave === "color" ? "backgroundColor" : "color"]); if(h && (clave === "color" ? h !== "#ffffff" : luz(h) < .55)) return h; }
    l = document.querySelectorAll("h2,.titulo"); for(i = 0; i < l.length; i++){ h = hex(getComputedStyle(l[i]).color); if(h && luz(h) < .8) return h; }
    return "#5b3a4a";
  }
  var filas = [];
  function pintarFilas(){ filas.forEach(function(f){ var h = actualDe(f.k); f.i.style.background = h; f.s.textContent = (f.k === "lc" ? "Como “Padres de la novia” · " : "") + (E[f.k] ? h.toUpperCase() : f.k === "color" || f.k === "sello" ? "Original del diseño" : f.k === "lc" ? "Automático" : "Automático, combina solo"); }); }
  function fila(n, k){
    var b = el("button", "", "idb-ren"), i = el("i"), d = el("span"), s = el("small"); d.appendChild(el("b", n)); d.appendChild(s); b.appendChild(i); b.appendChild(d);
    b.onclick = function(){ elegir(n, k); }; filas.push({ k: k, i: i, s: s }); return b;
  }

  // ---------- Selector de color: Cuadrícula y Espectro ----------
  var TONOS = [[255, 59, 48], [255, 204, 0], [52, 199, 89], [50, 200, 220], [0, 102, 255], [175, 82, 222], [255, 59, 48]];
  function mez(a, b, t){ return a.map(function(v, i){ return v + (b[i] - v) * t; }); }
  function aHex(v){ return "#" + v.map(function(x){ return ("0" + Math.round(Math.max(0, Math.min(255, x))).toString(16)).slice(-2); }).join(""); }
  function delEspectro(x, y){ var p = y * 6, i = Math.min(5, Math.floor(p)), c = mez(TONOS[i], TONOS[i + 1], p - i); return aHex(x < .5 ? mez([255, 255, 255], c, x * 2) : mez(c, [0, 0, 0], (x - .5) * 2)); }
  function hsl(h, s, l){ var a = s * Math.min(l, 1 - l); return aHex([0, 8, 4].map(function(n){ var k = (n + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); })); }
  var modoColor = "Cuadrícula";
  function elegir(n, k, suelto){
    if(suelto){ terminar(); quitarSel(); cinta.classList.remove("on"); }
    tabs.style.display = pie.style.display = "none"; bR.style.display = "none"; tit.textContent = n; cuerpo.innerHTML = ""; cuerpo.scrollTop = 0;
    sub = true; serie++; var t2 = el("div", "", "idb-tabs idb-seg"), zona = el("div", "", "idb-zona"), mu = el("i", "", "idb-muestra"), espera;
    function usar(h, ya){
      recuerdaE("c" + serie); E[k] = h; if(k === "color") E.letra = E.lc = ""; mu.style.background = h || actualDe(k); cambio();
      clearTimeout(espera); espera = setTimeout(function(){ if(k === "color") aplicarColor(); else if(k === "sello") X.sello(E.sello); else X.letra(E.letra); marcas(); }, ya ? 0 : 60);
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
      var g = el("div", "", "idb-espectro"), pt = el("i"); g.appendChild(pt); zona.appendChild(g);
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
    ["Cuadrícula", "Espectro"].forEach(function(m){ var b = el("button", m); b.onclick = function(){ ver(m); }; t2.appendChild(b); });
    mu.style.background = actualDe(k); tit.insertBefore(mu, tit.firstChild);   // el tono se ve arriba, junto al título
    cuerpo.appendChild(t2); cuerpo.appendChild(zona);
    var f = el("div", "", "idb-dos"), a = el("button", k === "color" || k === "sello" ? "Color original" : "Automático"), l = el("button", "Listo", "g"); a.onclick = function(){ usar("", true); }; l.onclick = function(){ if(suelto) cerrar(); else abrir("Diseño"); }; if(suelto) sub = false; f.appendChild(a); f.appendChild(l); cuerpo.appendChild(f);
    ver(modoColor); caja.classList.add("on"); if(suelto) acomodar();
  }

  // ---------- Letras: lista y su ejemplo debajo ----------
  var PRIMERO = ["Playfair Display", "Cormorant Garamond", "Great Vibes", "Dancing Script", "Inter", "Lora", "Montserrat", "Nunito", "Source Sans 3", "Outfit"];
  function fuente(n, clave, muestra, clase){
    var g = el("div", "", "idb-letra"), id = "idb-" + clave, la = el("label", n), s = document.createElement("select"), ej = el("div", muestra, "idb-ejemplo " + clase); la.htmlFor = s.id = id;
    var l = X.LETRAS.filter(function(f){ return clave === "ft" || !f[4]; }).map(function(f){ return f[0]; });
    [""].concat(PRIMERO.filter(function(f){ return l.indexOf(f) >= 0; }), l.filter(function(f){ return PRIMERO.indexOf(f) < 0; })).forEach(function(f){ var o = el("option", f || "Original del diseño"); o.value = f; s.appendChild(o); });
    function ver(){ var f = X.LETRAS.filter(function(y){ return y[0] === E[clave]; })[0], o = document.querySelector(clave === "ft" ? ".idb-t,h2,.titulo" : ".idb-x,section p"); ej.style.fontFamily = f ? "'" + f[0] + "'," + f[2] : o ? getComputedStyle(o).fontFamily : ""; }
    s.value = E[clave] || ""; s.onchange = function(){ recuerdaE(); E[clave] = s.value; X.letras(E.ft, E.fx); cambio(); ver(); }; ver();
    g.appendChild(la); g.appendChild(s); g.appendChild(ej); return g;
  }

  // ---------- Secciones: agregar y borrar ----------
  function ir(e){ setTimeout(function(){ var q = e.getBoundingClientRect(); scrollTo({ top: Math.max(0, q.top + scrollY - 70), behavior: "smooth" }); }, 30); }
  // Ideas de cosas que la invitación no trae; en gris va un ejemplo de qué escribir
  var IDEAS = [["Despedida de soltera", "Dónde será\nQuiénes van"], ["Despedida de soltero", "Dónde será\nQuiénes van"], ["Nuestra luna de miel", "Ej. Serán 10 días por el Caribe"], ["Transporte", "De dónde sale, a qué hora y a qué hora regresa"], ["Tornaboda", "Dónde sigue la fiesta y a qué hora"], ["Estacionamiento", "Si hay valet o dónde se pueden estacionar"], ["Cómo estará el clima", "Ej. Refresca en la noche, trae algo para cubrirte"], ["Qué hacer en la ciudad", "Lugares para comer y pasear"], ["En memoria de", "Los nombres de quienes los acompañan desde el cielo"], ["Preguntas frecuentes", "Ej. ¿Puedo llevar acompañante?"]];
  function campo(n, t, v, ay, max){ var l = el("label", n, "idb-campo-ed"), i = document.createElement(t); i.value = v || ""; i.placeholder = ay; i.maxLength = max; if(t === "textarea") i.rows = 4; l.appendChild(i); return [l, i]; }
  function formulario(tras, b){
    var d = b ? b.dato : {}; hoja(b ? "Editar sección" : "Agregar sección");
    var a = campo("Título", "input", d.tit, "El título que tú quieras", 80), c = campo("Texto (un renglón por línea)", "textarea", d.txt, "Escribe aquí lo que quieras contar", 1500), e = campo("Botón (opcional)", "input", d.bt, "Ej. Ver mapa", 40), u = campo("Enlace del botón", "input", d.url, "https://", 500); u[1].inputMode = "url";
    if(!b){ var ch = el("div", "", "idb-ideas"); IDEAS.forEach(function(t){ var q = el("button", t[0]); q.onclick = function(){ a[1].value = t[0]; c[1].placeholder = t[1]; c[1].focus(); }; ch.appendChild(q); }); cuerpo.appendChild(ch); }
    [a, c, e, u].forEach(function(z){ cuerpo.appendChild(z[0]); });
    var f = el("div", "", "idb-dos"), no = el("button", "Cancelar"), si = el("button", b ? "Listo" : "Agregar", "g"); no.onclick = cerrar;
    si.onclick = function(){
      var v = { tit: a[1].value.replace(/\s+/g, " ").trim(), txt: c[1].value.trim(), bt: e[1].value.trim(), url: u[1].value.trim() };
      if(!v.tit && !v.txt){ aviso("Escribe un título o un texto"); a[1].focus(); return; }
      if(v.url && !/^https?:\/\//i.test(v.url)) v.url = "https://" + v.url;
      if(v.bt && !/^https?:\/\/[^\s]+\.[^\s]+/i.test(v.url)){ aviso("Pega el enlace del botón"); u[1].focus(); return; }
      if(!v.bt) v.url = "";
      if(b){ var an = Object.assign({}, b.dato); recuerda(function(){ Object.assign(b.dato, an); S.escribir(b); }); Object.assign(b.dato, v); S.escribir(b); } else { b = S.agregar(tras, v); if(!b){ aviso("No se pudo agregar aquí"); return; } recuerda(function(){ S.quitar(b); }); }
      X.letras(E.ft, E.fx); X.letra(E.letra); S.tintas(); cambio(); cerrar(); modo(true); ir(b.els[0]);
    };
    f.appendChild(no); f.appendChild(si); cuerpo.appendChild(f); caja.classList.add("on");
  }

  // Abre el sobre sin salir de la edición
  // Las partes que se editan: el sobre cerrado, la tarjeta que sale de él (si el diseño la trae) y la invitación
  var TARJ = { "valeria-y-emiliano": ["#entrada", "abierto", ".carta"], "ximena-y-joaquin": ["#sobre", "abriendo", ".s-tarjeta"], "regina-y-tomas": ["#sobre", "abriendo", ".s-tarjeta"], "daniela-y-alejandro": ["#botella", "abriendo", ".perg-papel"] }[C.diseno], tarjeta = false;
  bTar.style.display = TARJ ? "" : "none";
  function partes(s){ var v = !s ? bInv : tarjeta ? bTar : bSob; [bSob, bTar, bInv].forEach(function(b){ b.classList.toggle("on", b === v); b.setAttribute("aria-pressed", b === v); }); }
  function verTarjeta(si){ var r = TARJ && document.querySelector(TARJ[0]); if(!r) return; tarjeta = si; r.classList.toggle(TARJ[1], si); marcarTocables(); acomodar(); }
  function volver(h){ terminar(); [bSob, bTar, bInv].forEach(function(b){ b.disabled = true; }); clearInterval(modo.t); enviar(function(){ removeEventListener("beforeunload", salir); location.hash = h; location.reload(); }); setTimeout(function(){ [bSob, bTar, bInv].forEach(function(b){ b.disabled = false; }); if(tocando) modo(true); }, 6000); }
  bSob.onclick = function(){ terminar(); if(!sobre()) volver("editar"); else if(tarjeta) verTarjeta(false); };
  bTar.onclick = function(){ terminar(); if(!sobre()) volver("tarjeta"); else if(!tarjeta) verTarjeta(true); };
  bInv.onclick = function(){ terminar(); if(!sobre()) return; if(tarjeta) verTarjeta(false); entrar(); setTimeout(function(){ marcarTocables(); pildoras(); }, 2600); };
  function entrar(){ var a = botonSobre(), t = tocando; if(!a) return; tocando = false; a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })); tocando = t; }

  var PARTES = {
    "Diseño": function(){
      filas = []; bR.style.display = "";
      cuerpo.appendChild(el("h4", "Colores"));
      if(X.fijo) cuerpo.appendChild(el("p", "Este diseño conserva su color de fondo. Sí puedes cambiar las letras, los textos y las secciones."));
      else cuerpo.appendChild(fila("Color de fondo", "color"));
      cuerpo.appendChild(fila("Color de letras", "letra")); cuerpo.appendChild(fila("Color de letras pequeñas", "lc")); pintarFilas();
      cuerpo.appendChild(fuente("Fuente de títulos", "ft", pareja, "t")); cuerpo.appendChild(fuente("Fuente de texto", "fx", "Nos casamos y queremos compartir este día tan especial contigo.", "x"));
    }
  }, actual = "Diseño";
  function abrir(n, quieto){
    terminar();
    var alto = quieto ? cuerpo.scrollTop : 0; sub = false;
    actual = n || actual; tabs.style.display = pie.style.display = ""; bR.style.display = "none"; tit.textContent = actual === "Diseño" ? "Personaliza los colores y tipografías" : actual;
    tabs.style.display = "none"; quitarSel();
    cuerpo.innerHTML = ""; PARTES[actual](); cuerpo.scrollTop = alto; caja.classList.add("on"); cinta.classList.remove("on");
  }
  function cerrar(){ caja.classList.remove("on"); caja.style.bottom = ""; sub = false; quitarSel(); if(tocando) cinta.classList.add("on"); acomodar(); }
  x.onclick = function(){ if(sub) abrir(); else cerrar(); };

  // ---------- Todo se edita tocándolo en la invitación ----------
  function editables(e){ return Array.prototype.filter.call(e.childNodes, function(n){ return n.nodeType === 3 && X.textoDe(n); }); }
  function quitarSel(){ document.querySelectorAll(".idb-sel").forEach(function(e){ e.classList.remove("idb-sel"); }); }
  function estado(t){ est.textContent = t; clearTimeout(estado.t); if(t === "Guardado ✓") estado.t = setTimeout(function(){ est.textContent = DICE; }, 2200); }
  function botonSobre(){ return document.getElementById("abrir") || document.getElementById("sobre"); }
  function sobre(){ var a = botonSobre(); if(!a || !a.getClientRects().length) return null; var r = a; while(r.parentElement && r.parentElement !== document.body) r = r.parentElement; var c = getComputedStyle(r); return c.visibility !== "hidden" && +c.opacity > .1 && c.pointerEvents !== "none" ? r : null; }
  function marcarTocables(){ document.querySelectorAll("body *").forEach(function(e){ if(!e.classList.contains("idb-toca") && !e.closest(".idb-ui,.idb-nueva,.idb-barra,.idb-panel") && editables(e).length) e.classList.add("idb-toca"); if(e.classList.contains("idb-toca")) e.classList.toggle("idb-ensello", !!X.enSello(e)); }); }
  function modo(si){
    terminar();
    tocando = si; document.body.classList.toggle("idb-tocar", si); cinta.classList.toggle("on", si && !caja.classList.contains("on")); quitarSel(); clearInterval(modo.t);
    if(si){ marcarTocables(); pildoras(); modo.t = setInterval(acomodar, 350); } else { capa.innerHTML = ""; piezas = []; sinLugar(); caja.classList.remove("on"); }
    libre();
    if(si){ est.textContent = DICE; }
  }
  listo.onclick = function(){ terminar(); modo(false); if(sucio) enviar(); if(conColor && !E.color){ setTimeout(function(){ location.reload(); }, 900); return; } if(window.IDB_AL_TERMINAR) window.IDB_AL_TERMINAR(); };
  bCol.onclick = function(){ abrir("Diseño"); };

  // Botones de cada sección, encima de la invitación (no mueven nada del diseño)
  var capa = el("div", "", "idb-ui idb-capa"), piezas = []; document.body.appendChild(capa);
  function sinLugar(){ document.querySelectorAll(".idb-conmas").forEach(function(e){ e.classList.remove("idb-conmas"); e.style.removeProperty("--idb-mb"); }); }
  // Las barras de arriba y de abajo no tapan nada: al final de la página queda lugar y el botón de música se sube
  function libre(){
    var m = document.getElementById("musica"), b = document.body; while(m && m !== b && getComputedStyle(m).position !== "fixed") m = m.parentElement; if(m === b) m = null; b.style.removeProperty("--idb-abajo"); if(m){ ["top", "bottom"].forEach(function(p){ m.style.removeProperty(p); }); }
    if(!tocando) return; var h = cinta.offsetHeight || libre.h || 64; libre.h = h; b.style.setProperty("--idb-abajo", h + 26 + "px");
    if(m && getComputedStyle(m).position === "fixed"){ var q = m.getBoundingClientRect(); if(q.width && q.top < innerHeight / 2) m.style.setProperty("top", guia.offsetHeight + 8 + "px", "important"); else m.style.setProperty("bottom", h + 12 + "px", "important"); }
  }
  addEventListener("resize", function(){ clearTimeout(libre.t); libre.t = setTimeout(libre, 200); });
  function pildoras(){
    capa.innerHTML = ""; piezas = []; sinLugar(); document.querySelectorAll(".idb-caja,.idb-enbloque").forEach(function(e){ e.classList.remove("idb-caja", "idb-enbloque", "idb-contexto"); });
    S.lista().forEach(function(b){
      var p = el("div", "", "idb-pil"), q;
      if(S.esNueva(b)){ q = el("button", "Escribir más"); q.onclick = function(){ formulario(null, b); }; p.appendChild(q); }
      q = el("button", "Borrar sección", "idb-rojo"); q.onclick = function(){ borrarSeccion(b); }; p.appendChild(q);
      var m = el("button", "+ Agregar sección", "idb-mas-b"); m.onclick = function(){ formulario(b); };
      capa.appendChild(p); capa.appendChild(m); piezas.push([b, p, m]);
      taches(b);
      // "+ Agregar padrino", "+ Agregar hotel"…: en medio, debajo de lo que se repite
      S.agregables(b).forEach(function(k){
        var o = el("button", "+ " + k.t, "idb-mas-b idb-otra-b"), tr = k.g.style.transition, mb;
        // sin animación al medir: si no, el lugar del botón de antes se vuelve a sumar y va quedando un hueco
        k.g.style.setProperty("transition", "none", "important"); mb = parseFloat(getComputedStyle(k.g).marginBottom) || 0; k.g.style.removeProperty("transition"); if(tr) k.g.style.transition = tr;
        o.onclick = function(){
          var c = k.linea ? S.otraLinea(k.e) : k.opciones ? S.otraDistinta(k.e, k.opciones) : S.otra(k.e); recuerda(function(){ S.sacar(c); }); X.letra(E.letra); cambio(); repasar();
          if(k.linea){ var n = Array.prototype.filter.call(c.childNodes, function(x){ return x.nodeType === 3 && x.nodeValue.trim(); })[0], d = n && X.textoDe(n); if(d){ directo(c, n, d); if(ed) getSelection().selectAllChildren(ed.s); return; } }
          aviso("Agregado. Toca el texto para cambiarlo.");
        };
        k.g.style.setProperty("--idb-mb", Math.max(0, mb) + "px"); k.g.classList.add("idb-conmas"); capa.appendChild(o); piezas.push([b, o, null, k.g, "otra", k.e.parentElement]);
      });
    });
    S.zonas().forEach(taches);
    acomodar();
  }
  function borrarSeccion(b){
    b.nombre = S.nombre(b); var dato = S.esNueva(b) ? b.dato : null, l = S.lista(), prev = l[l.indexOf(b) - 1] || l[1]; S.quitar(b);
    recuerda(function(){ if(dato) S.agregar(prev, dato); else S.regresar(b); }); cambio(); repasar(); estado("Borraste “" + b.nombre + "”. Si fue sin querer, toca Deshacer.");
  }
  // Un tache en cada cosa: tarjeta, texto, dibujo, foto, número de la cuenta, pregunta…
  var QUE = { caja: "Quitar ", texto: "Quitar ", dibujo: "Quitar dibujo ", foto: "Quitar foto ", numero: "Quitar ", campo: "Quitar pregunta " };
  // Las secciones agregadas ("Despedida de soltera"): tache en el título, en cada renglón y en su botón
  function tachesNueva(b){
    var c = b.els[0], h = c.querySelector("h2,.titulo"), ps = Array.prototype.slice.call(c.querySelectorAll("p.idb-linea")), a = c.querySelector(".idb-linea a");
    function uno(e, f){
      if(!e || !e.getClientRects().length || !e.textContent.trim()) return; var q = el("button", "", "idb-tache chico"), m = null; q.title = "Quitar"; q.setAttribute("aria-label", "Quitar " + e.textContent.trim().slice(0, 40));
      q.onclick = function(){
        S.leer(b); var an = Object.assign({}, b.dato); f(b.dato); if(!b.dato.tit && !b.dato.txt && !b.dato.bt){ Object.assign(b.dato, an); borrarSeccion(b); return; }
        S.escribir(b); recuerda(function(){ Object.assign(b.dato, an); S.escribir(b); }); X.letra(E.letra); cambio(); repasar();
      }; capa.appendChild(q); if(!e.matches("a")){ m = el("div", "", "idb-bloque"); capa.appendChild(m); e.classList.add("idb-enbloque"); } piezas.push([b, q, m, e, "texto", [e]]);
    }
    uno(h, function(d){ d.tit = ""; });
    ps.forEach(function(p, i){ uno(p, function(d){ d.txt = String(d.txt || "").split("\n").filter(function(x, k){ return k !== i; }).join("\n"); }); });
    uno(a, function(d){ d.bt = d.url = ""; });
  }
  var TIMBRE = ".estampilla,.matasellos";   // la estampilla y su círculo: un solo tache cada uno, y se van completos
  function taches(b){
    if(S.esNueva(b) && b.els[0].classList.contains("idb-nueva")){ tachesNueva(b); return; }
    S.cosas(b).forEach(function(k){
      if(k.t === "caja"){ k.els[0].classList.add("idb-caja"); k.els[0].classList.toggle("idb-contexto", !!k.els[0].textContent.trim()); }
      // Varios nombres uno debajo de otro en el mismo texto: un tache por nombre
      var ren = k.t === "texto" && k.els.length === 1 && !k.els[0].closest(TIMBRE) ? renglones(k.els[0]) : []; if(k.t === "texto" && k.els[0].closest(TIMBRE) && S.tieneLugar(k.els[0].closest(TIMBRE))) k.els = [k.els[0].closest(TIMBRE)]; if(ren.length > 1){ ren.forEach(function(n){
        var q = el("button", "", "idb-tache chico"), m = el("div", "", "idb-bloque"); q.title = "Quitar"; q.setAttribute("aria-label", "Quitar " + n.nodeValue.trim().slice(0, 40)); q.onclick = function(){ quitarRenglon(k.els[0], n); }; capa.appendChild(q); capa.appendChild(m); k.els[0].classList.add("idb-enbloque"); piezas.push([b, q, m, k.els[0], k.t, k.els, [n]]);
      }); return; }
      // "Para brindar" con sus bebidas en el mismo texto: tache grande para el cuadro y uno para el renglón suelto
      var su = k.t === "texto" && k.els.length === 1 ? sueltoDe(k.els[0]) : null; if(su){
        var beb = k.els[0].matches(".menu-bebidas"); if(beb){ k.t = "caja"; k.els[0].classList.add("idb-caja", "idb-contexto"); } var qs = el("button", "", "idb-tache chico"), ms = el("div", "", "idb-bloque"); qs.title = "Quitar"; qs.setAttribute("aria-label", "Quitar " + su.nodeValue.trim().slice(0, 40));
        qs.onclick = function(){ if(textosDe(k.els).length < 2){ quitarParte(k.els); return; } var d = X.textoDe(su), an = d.t; X.ponerTexto(d, ""); recuerda(function(){ X.ponerTexto(d, an); }); cambio(); repasar(); };
        capa.appendChild(qs); capa.appendChild(ms); piezas.push([b, qs, ms, k.els[0], "texto", k.els, [su]]); if(!beb){ k.els[0].classList.add("idb-enbloque"); return; }   // lugar y dirección: un tache por renglón y ya
      }
      var e = k.els[0], t = el("button", "", "idb-tache" + (k.t === "caja" ? "" : " chico")), n = k.els.map(function(x){ return x.textContent; }).join(" ").replace(/\s+/g, " ").trim().slice(0, 40);
      t.setAttribute("aria-label", QUE[k.t] + n); t.title = "Quitar"; t.onclick = function(){ if(k.toda) borrarSeccion(b); else quitarParte(k.els); }; capa.appendChild(t);
      // Un bloque de varios textos lleva un solo cuadro alrededor de todo
      var m = null; if((k.t === "texto" && !e.matches("a,button," + TIMBRE)) || k.t === "numero"){ m = el("div", "", "idb-bloque"); capa.appendChild(m); k.els.forEach(function(x){ x.classList.add("idb-enbloque"); }); }
      piezas.push([b, t, m, e, k.t, k.els]);
    });
  }
  // El único texto suelto que va junto a un letrero en su propio renglón
  function sueltoDe(e){ var h = Array.prototype.some.call(e.children, function(c){ return c.classList.contains("idb-toca") && c.getClientRects().length && getComputedStyle(c).display === "block"; }), l = Array.prototype.filter.call(e.childNodes, function(n){ return n.nodeType === 3 && n.nodeValue.replace(/[\s\u200b]+/g, "") && X.textoDe(n); }); return h && e.tagName === "P" && l.length === 1 ? l[0] : null; }
  function renglones(e){ var r = []; if(!e.querySelector(":scope > br")) return r; Array.prototype.forEach.call(e.childNodes, function(n){ if(n.nodeType === 3 && n.nodeValue.replace(/[\s\u200b]+/g, "") && X.textoDe(n)) r.push(n); }); return r.length === textosDe([e]).filter(function(n){ return n.nodeValue.replace(/[\s\u200b]+/g, ""); }).length ? r : []; }
  function quitarRenglon(e, n){ if(renglones(e).length < 2){ quitarParte(e); return; } var d = X.textoDe(n), a = d.t, br = salto(n); X.ponerTexto(d, ""); if(br) S.sacar(br); recuerda(function(){ if(br) S.meter(br); X.ponerTexto(d, a); }); cambio(); repasar(); }
  // Quita una o varias cosas. Si la tarjeta o la sección se queda vacía, también se va
  function quitarParte(l){
    l = [].concat(l); var fuera = [], sec = S.de(l[0]), pp = l.map(function(e){ return e.parentElement; }), p; l.forEach(function(e){ if(S.sacar(e))fuera.push(e); }); if(!fuera.length) return false;
    for(var pi = 0; pi < pp.length; pi++) for(p = pp[pi]; p && fuera.indexOf(p) >= 0; ) p = p.parentElement, pp[pi] = p;
    for(pi = 0; pi < pp.length; pi++) if((p = pp[pi]) && !p.closest(".idb-fuera")) while(p && S.tieneLugar(p) && !(sec && sec.els.indexOf(p) >= 0) && !S.zonas().some(function(z){ return z.els[0] === p; }) && S.vacio(p)){ S.sacar(p); fuera.push(p); p = p.parentElement; }
    if(!(sec && sec.els.indexOf(fuera[fuera.length - 1]) >= 0)) S.rayas(fuera[fuera.length - 1]).forEach(function(x){ if(S.sacar(x)) fuera.push(x); });
    var toda = sec && sec.els.every(S.vacio); if(toda){ sec.nombre = S.nombre(sec); S.quitar(sec); }
    recuerda(function(){ if(toda) S.regresar(sec); fuera.forEach(function(e){ S.meter(e); }); }); cambio(); repasar(); return true;
  }
  function aLaVista(e){ if(e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false; return !TARJ || !!e.closest(TARJ[2]) === tarjeta; }
  function textosDe(l){ var r = []; l.forEach(function(e){ var t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), n; while((n = t.nextNode())) if(n.nodeValue.trim() && !n.parentElement.closest(".idb-fuera,script,style")) r.push(n); }); return r; }
  function acomodar(){
    if(!tocando) return; var s = sobre(), o; partes(s); capa.style.display = caja.classList.contains("on") ? "none" : ""; if(caja.classList.contains("on")) return;
    o = capa.getBoundingClientRect();
    var ocupa = [], W = document.documentElement.clientWidth;
    var medidas = piezas.map(function(z){   // primero se mide todo y luego se acomoda, para que no se trabe
      if(!s !== !S.tapa(z[0].els[0]) || s && z[3] && !aLaVista(z[3])) return [null];   // con el sobre a la vista, solo sus taches; ya abierto, solo los de la invitación
      if(!z[3]) return [z[0].els[0].getBoundingClientRect().top - o.top + 22, z[0].els[z[0].els.length - 1].getBoundingClientRect().bottom - o.top];
      var q = z[3].getBoundingClientRect(); if(!q.width || !q.height) return [null];
      if(z[4] === "otra"){ var qp = z[5].getBoundingClientRect(); return [q.bottom - o.top + 25, qp.left + qp.width / 2]; }
      if(z[3].matches(TIMBRE)) return z[3].matches(".matasellos") ? [q.top - o.top + 10, q.left + 10] : [q.bottom - o.top - 6, q.right - 8];
      if(z[2]){   // el cuadro de todo el bloque
        var k = [1e9, 1e9, -1e9, -1e9], rg = document.createRange(); (z[6] = z[6] || (z[4] === "numero" ? z[5] : textosDe(z[5]))).forEach(function(n){ if(n.nodeType === 3) rg.selectNodeContents(n); var g = (n.nodeType === 3 ? rg : n).getBoundingClientRect(); if(!g.width) return; k = [Math.min(k[0], g.left), Math.min(k[1], g.top), Math.max(k[2], g.right), Math.max(k[3], g.bottom)]; });
        if(k[2] > k[0]){ k[0] = Math.max(5, k[0] - 8); k[2] = Math.min(W - 5, k[2] + 8); return [k[1] - 5 - o.top, k[2], k[0], k[3] - k[1] + 10]; }
      }
      if(z[4] === "texto" && !z[3].matches("a,button")){ var u = (z[3].matches(".idb-toca") ? z[3] : z[3].querySelector(".idb-toca") || z[3]).getBoundingClientRect(); if(u.width) return [u.top - o.top, u.right]; }
      return z[4] === "caja" ? [q.top - o.top - 5, q.right + 1] : [q.top - o.top + 1, q.right - 2];
    }); medidas.forEach(function(m, i){
      var z = piezas[i]; if(!z[3]){ z[1].style.display = z[2].style.display = m[0] === null ? "none" : ""; if(m[0] === null) return;
        // Que "Borrar sección" no tape el primer texto
        for(var bi = i + 1; bi < piezas.length && piezas[bi][0] === z[0]; bi++) if(medidas[bi].length > 3 || piezas[bi][4] === "texto" && medidas[bi][0] !== null){ if(medidas[bi][0] > m[0] - 30 && medidas[bi][0] < m[0] + 38 && medidas[bi][1] > W - 150) m[0] = medidas[bi][0] - 47; break; }
        z[1].style.top = m[0] + "px"; z[2].style.top = m[1] + "px"; var a = z[1].offsetWidth || 230; ocupa.push([m[0] + 17, W - 8 - a / 2, a / 2 + 12, 28]); return; }
      z[1].style.display = m[0] === null ? "none" : ""; if(z[2]) z[2].style.display = m.length < 4 ? "none" : ""; if(m[0] === null) return;
      if(m.length > 3){ z[2].style.left = m[2] + "px"; z[2].style.top = m[0] + "px"; z[2].style.width = m[1] - m[2] + "px"; z[2].style.height = m[3] + "px"; }
      if(z[4] === "otra"){ var an = z[1].offsetWidth / 2; z[1].style.top = m[0] + "px"; z[1].style.left = Math.max(an + 6, Math.min(m[1], W - an - 6)) + "px"; ocupa.push([m[0], m[1], an + 12, 26]); return; }
      if(m.length > 3 && m[1] - m[2] < 60){ m[1] += 13; m[0] -= 5; }   // una o dos letras: el tache va afuera, para poder tocarlas y borrarlas
      // Si ya hay otro tache ahí, este se pone a un ladito
      var x = Math.max(18, Math.min(m[1], W - 18)), y = m[0], g = z[4] === "caja" || z[4] === "otra" ? 14 : 10, P = [[0, 0], [22, 0], [0, -20], [0, 20], [22, 20], [22, -20], [-22, 0], [-22, -20], [0, 40], [-22, 20], [0, -40], [-44, 0], [0, 60]], j, nx, ny;
      for(j = 0; j < P.length; j++){ nx = Math.max(18, Math.min(x + P[j][0], W - 18)); ny = y + P[j][1]; if(!ocupa.some(function(c){ return Math.abs(c[1] - nx) < (c[2] || c[4] + g) && Math.abs(c[0] - ny) < (c[3] || c[4] + g - 1); })) break; }
      ocupa.push([ny, nx, 0, 0, g]); z[1].style.top = ny + "px"; z[1].style.left = nx + "px";
    });
  }

  // ---------- Escribir directo sobre la invitación ----------
  var ed = null, bar = el("div", "", "idb-ui idb-bar"); document.body.appendChild(bar);
  bar.addEventListener("mousedown", function(ev){ if(ev.target.tagName !== "INPUT") ev.preventDefault(); });
  bar.addEventListener("focusout", soltar);
  function soltar(){ var z = ed; setTimeout(function(){ var a = document.activeElement; if(z && ed === z && a !== z.s && !bar.contains(a) && document.hasFocus()) terminar(); }, 160); }
  function valor(z){ return z.s.textContent.replace(/[\s\u200b]+/g, " ").trim().slice(0, 600); }
  // En una lista de nombres, al quitar uno también se va su renglón
  function salto(n){ var a = n.nextSibling, b = n.previousSibling; return a && a.tagName === "BR" && !a.classList.contains("idb-fuera") && S.tieneLugar(a) ? a : b && b.tagName === "BR" && !b.classList.contains("idb-fuera") && S.tieneLugar(b) ? b : null; }
  function solo(e, n){ return Array.prototype.every.call(e.childNodes, function(c){ return c === n || c.nodeType === 8 || (c.nodeType === 3 && !c.nodeValue.trim()) || (c.nodeType === 1 && !c.textContent.trim() && !c.querySelector("img")); }); }
  // Los nombres se escriben juntos ("Paola & Andrés") aunque el diseño los tenga en tres partes
  function dice(d){ return (d.t !== undefined && d.t !== null ? d.t : d.o).trim(); }
  function editablesEn(r){ var w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), n, l = []; while((n = w.nextNode())){ var d = X.textoDe(n); if(d && d.o && n.parentElement.getClientRects().length && !n.parentElement.closest("svg")) l.push(d); } return l; }
  function trio(n){
    var z = S.zonaDe(n.parentElement) || S.de(n.parentElement); if(!z || n.parentElement.closest("svg,a,button,form")) return null;
    var h = n.parentElement.closest("h1,.nom,.nombres"), l = h ? editablesEn(h) : [], i, k; function nombre(d){ return d.o.length < 40 && !/\d/.test(d.o); }
    if(l.length === 2 && l.every(nombre)) return l;   // con un anillo o un dibujo en medio
    l = []; z.els.forEach(function(e){ l = l.concat(editablesEn(e)); }); i = l.map(function(d){ return d.nodo; }).indexOf(n); if(i < 0) return null;
    for(k = Math.max(0, i - 2); k <= i; k++){
      var a = l[k], b = l[k + 1], c = l[k + 2]; if(!c || !/^(&|y|e)$/i.test(b.o) || !nombre(a) || !nombre(c)) continue;
      var p = b.nodo.parentElement, j = 0; while(p && j < 3 && !(p.contains(a.nodo) && p.contains(c.nodo))){ p = p.parentElement; j++; } if(p && j < 3) return [a, b, c];
    } return null;
  }
  function junta(T){ var v = T.map(dice); return (T.length === 2 ? v.filter(Boolean).join(" & ") : v.filter(Boolean).join(" ")).replace(/\s+/g, " "); }
  function parte(v, n){ var m = /^(.*\S)\s+(&|y|e|\+)\s+(\S.*)$/i.exec(v) || /^(.*?)\s*(&|\+)\s*(.*)$/.exec(v) || [0, v, "", ""]; return n === 2 ? [m[1], m[3]] : [m[1], m[2], m[3]]; }
  // e: elemento · n: su pedacito de texto · d: ficha del texto · op: { nueva: sección agregada }
  function directo(e, n, d, op){
    terminar(); quitarSel(); op = op || {}; var s = document.createElement("idb-t"), a = document.createTextNode(/^\s/.test(n.nodeValue) ? " " : ""), c = document.createTextNode(/\s$/.test(n.nodeValue) ? " " : ""), z;
    s.textContent = n.nodeValue.replace(/[\s\u200b]+/g, " ").trim(); s.setAttribute("contenteditable", "plaintext-only"); if(s.contentEditable !== "plaintext-only") s.setAttribute("contenteditable", "true");
    if(op.trio){ s.textContent = junta(op.trio); op.antes = op.trio.slice(1).map(function(x){ return x.nodo.nodeValue; }); op.trio.slice(1).forEach(function(x){ x.nodo.nodeValue = ""; }); }
    s.setAttribute("role", "textbox"); s.setAttribute("aria-label", "Escribe el texto"); s.spellcheck = false;
    n.parentNode.insertBefore(a, n); n.parentNode.insertBefore(s, n); n.parentNode.insertBefore(c, n); n.remove();
    z = ed = { e: e, n: n, d: d, s: s, a: a, c: c, antes: d.t, op: op }; z.vi = valor(z);
    s.onkeydown = function(k){ k.stopPropagation(); if(k.key === "Enter" || k.key === "Escape"){ k.preventDefault(); terminar(); } else if(k.key === " " && s.closest("button")){ k.preventDefault(); document.execCommand("insertText", false, "\u00a0"); } };
    s.onkeyup = function(k){ if(k.key === " " && s.closest("button")) k.preventDefault(); };
    s.onpaste = function(k){ k.preventDefault(); document.execCommand("insertText", false, (k.clipboardData.getData("text/plain") || "").replace(/\s+/g, " ")); };
    s.oninput = function(){ if(!sucio){ sucio = true; addEventListener("beforeunload", salir); } }; s.onblur = soltar;
    bar.innerHTML = ""; var lk = op.nueva ? (e.closest("a") ? { ahora: op.nueva.dato.url } : null) : F.enlace(e);
    if(lk){
      var mapa = /maps|goo\.gl/i.test(lk.ahora) || /llegar|mapa|maps|ubicaci/i.test(e.textContent), u = campo(mapa ? "Link de Google Maps" : "Link que abre este botón", "input", lk.ahora, mapa ? "Pega aquí el link de Google Maps" : "https://", 500); u[1].inputMode = "url"; u[1].onfocus = function(){ u[1].select(); };
      u[1].onkeydown = function(k){ if(k.key === "Enter"){ k.preventDefault(); terminar(); } }; bar.appendChild(u[0]); z.lk = lk; z.u = u[1];
    }
    var f = el("div"), si = el("button", "Listo", "g"); si.onclick = function(){ terminar(); }; f.appendChild(si); bar.appendChild(f);
    document.body.classList.add("idb-escribe"); bar.classList.add("on"); s.focus({ preventScroll: true });
    var g = getSelection(), r = document.createRange(); r.selectNodeContents(s); r.collapse(false); g.removeAllRanges(); g.addRange(r);
    (function sigue(){ if(ed !== z) return; pegar(z); requestAnimationFrame(sigue); })();
    setTimeout(function(){ if(ed !== z || sobre()) return; var q = s.getBoundingClientRect(), v = vista(); if(q.top < v[0] + 70) scrollBy({ top: q.top - v[0] - 90, behavior: "smooth" }); else if(q.bottom + bar.offsetHeight + 24 > v[1]) scrollBy({ top: q.bottom + bar.offsetHeight + 30 - v[1], behavior: "smooth" }); }, 380);
  }
  function vista(){ var v = window.visualViewport; return v ? [v.offsetTop, v.offsetTop + v.height] : [0, innerHeight]; }
  function pegar(z){
    var q = z.s.getBoundingClientRect(), v = vista(), w = bar.offsetWidth, h = bar.offsetHeight, y = q.bottom + 13; if(y + h > v[1] - 6) y = q.top - h - 13; y = Math.max(v[0] + 60, Math.min(v[1] - h - 6, y));
    bar.style.top = y + "px"; bar.style.left = Math.max(8, Math.min(innerWidth - w - 8, q.left + q.width / 2 - w / 2)) + "px";
  }
  function terminar(){
    if(!ed) return; var z = ed, v = valor(z), b = z.op.nueva, hubo = false; ed = null; if(z.op.trio) z.op.trio.slice(1).forEach(function(x, i){ x.nodo.nodeValue = z.op.antes[i]; }); z.a.remove(); z.c.remove(); z.s.replaceWith(z.n); bar.classList.remove("on"); document.body.classList.remove("idb-escribe");
    var link = null; if(z.lk){ link = z.u.value.trim(); if(link && !/^https?:\/\//i.test(link)) link = "https://" + link; if(link === z.lk.ahora) link = null; else if(!/^https?:\/\/[^\s]+\.[^\s]+/i.test(link)){ aviso("Revisa el link: no parece completo"); link = null; } }
    if(z.op.trio){
      if(v !== z.vi){
        var T = z.op.trio, av = T.map(function(x){ return x.t; }), el3 = T.map(function(x){ return x.nodo.parentElement; });
        if(!v){ var com = el3[0]; while(com && !el3.every(function(q){ return com.contains(q); })) com = com.parentElement; if(com && S.tieneLugar(com) && editablesEn(com).length === T.length && quitarParte(com) || quitarParte(el3.filter(function(q, i){ return el3.indexOf(q) === i; }))) return; }
        var r = parte(v, T.length); recuerda(function(){ T.forEach(function(x, i){ X.ponerTexto(x, av[i]); }); }); T.forEach(function(x, i){ X.ponerTexto(x, r[i]); }); hubo = true;
      }
    } else if(b){
      if(v !== z.vi || link){ var an = Object.assign({}, b.dato); recuerda(function(){ Object.assign(b.dato, an); S.escribir(b); }); X.ponerTexto(z.d, v); S.leer(b); if(link) b.dato.url = link; S.escribir(b); hubo = true; }
    } else {
      if(v !== z.vi){
        hubo = true; var ob = z.e.closest("a") && solo(z.e.closest("a"), z.e) ? z.e.closest("a") : z.e;
        if(!v && solo(z.e, z.n) && S.tieneLugar(ob) && quitarParte(ob)) return;
        else if(!v && salto(z.n)){ var br = salto(z.n); X.ponerTexto(z.d, v); S.sacar(br); recuerda(function(){ S.meter(br); X.ponerTexto(z.d, z.antes); }); }
        else { X.ponerTexto(z.d, v); recuerda(function(){ X.ponerTexto(z.d, z.antes); }); }
      }
      if(link){ var va = z.lk.ahora; F.cambiarEnlace(z.lk, link); recuerda(function(){ F.cambiarEnlace(z.lk, va); }); hubo = true; aviso("Link guardado ✓"); }
    }
    if(hubo){ cambio(); repasar(); } else if(sucio && !enviando) cambio();
  }

  // "Junio | 10 | 2028": la fecha en pedazos es una sola cosa, se toca una vez y se cambia completa
  function fechaPartida(e){
    var RF = /^([\s·.,|\/-]*(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|lun|mar|mi[eé]|jue|vie|s[aá]b|dom|ene|feb|abr|may|jun|jul|ago|sept?|oct|nov|dic|del|de|\d{1,4}))+[\s·.,|\/-]*$/i, i, l;
    if(/^\s*(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)\s*$/i.test(e.textContent)) return true;   // el día suelto también sale de la fecha
    for(i = 0; e && e !== document.body && i < 5; i++, e = e.parentElement){ l = textosDe([e]).filter(function(n){ return n.nodeValue.replace(/[\s\u200b]+/g, "") && !n.parentElement.closest(".idb-ui"); }); if(!l.length || !RF.test(l.map(function(n){ return n.nodeValue; }).join(" "))) return false; if(l.length > 1 && /(^|\D)\d{1,2}(\D|$)/.test(l.map(function(n){ return n.nodeValue; }).join(" ")) && l.some(function(n){ return /[a-z]{3}/i.test(n.nodeValue); })) return true; }
    return false;
  }

  // ¿Qué tocó? Primero el texto exacto; si no, la foto que hay ahí
  function arriba(e){ while(e.parentElement && e.parentElement !== document.body && e.parentElement.tagName !== "MAIN") e = e.parentElement; return e; }
  function textoEn(x, y, raiz, toque){
    textoEn.n = editables(raiz)[0]; var mejor = null, area = 1e12, rg = document.createRange();
    var fijo = getComputedStyle(raiz).position === "fixed";
    raiz.querySelectorAll(".idb-toca").forEach(function(e){
      if(!e.getClientRects().length || (fijo && e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }))) return;
      editables(e).forEach(function(n){ rg.selectNodeContents(n); Array.prototype.forEach.call(rg.getClientRects(), function(q){ if(x >= q.left - 7 && x <= q.right + 7 && y >= q.top - 5 && y <= q.bottom + 5 && q.width * q.height < area){ mejor = e; textoEn.n = n; area = q.width * q.height; } }); });
    });
    // El dedo cayó tantito fuera de la letra (entre dos renglones, al final): cuenta el texto, no el adorno del fondo
    if(!mejor && !(toque && dibujoDe(toque) && !S.suelto(dibujoDe(toque)))) raiz.querySelectorAll(".idb-toca").forEach(function(e){
      if(!e.getClientRects().length || e.closest("svg") || (fijo && e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }))) return;
      editables(e).forEach(function(n){ rg.selectNodeContents(n); var q = rg.getBoundingClientRect(); if(x >= q.left - 14 && x <= q.right + 14 && y >= q.top - 9 && y <= q.bottom + 9 && q.width * q.height < area){ mejor = e; textoEn.n = n; area = q.width * q.height; } });
    });
    return mejor || (raiz.classList.contains("idb-toca") ? raiz : null);
  }
  document.addEventListener("click", function(ev){
    if(!tocando || !ev.isTrusted && !window.IDB_PRUEBA || ev.target.closest(".idb-ui,.idb-barra,.idb-panel,#musica,.musica,#toast")) return;
    ev.preventDefault(); ev.stopPropagation(); if(ev.target.closest("idb-t")) return; terminar();
    var x = ev.clientX, y = ev.clientY, raiz = arriba(ev.target), t, f;
    var nv = ev.target.closest(".idb-nueva"); if(nv && (f = ev.target.closest(".idb-linea,h2,.titulo"))){
      var w = document.createTreeWalker(f, NodeFilter.SHOW_TEXT), k, m = null; while((k = w.nextNode())) if(!m || k.nodeValue.length > m.nodeValue.length) m = k;
      if(m) directo(m.parentElement, m, { nodo: m, crudo: m.nodeValue, n: 1 }, { nueva: S.de(nv) }); return;
    }
    // Tocó el dibujito de un botón: es lo mismo que tocar su texto
    if(!(t = textoEn(x, y, raiz, ev.target)) && !X.enSello(ev.target) && (f = ev.target.closest("a[href],button")) && !f.querySelector("img")){ t = f.classList.contains("idb-toca") ? f : f.querySelector(".idb-toca"); if(t) textoEn.n = editables(t)[0]; }
    if(t && !X.enSello(ev.target) && (!tarjeta || t.closest(TARJ[2])) && fechaPartida(t)){ fecha(); return; }
    if(tarjeta){ if(t && t.closest(TARJ[2])){ var tt = trio(textoEn.n); if(tt) directo(tt[0].nodo.parentElement, tt[0].nodo, tt[0], { trio: tt }); else directo(t, textoEn.n, X.textoDe(textoEn.n)); } return; }   // la tarjeta: solo sus letras
    if(t && TARJ && t.closest(TARJ[2])) t = null;
    // Calendario: tocan el día y ese queda marcado; tocan el mes y eligen otra fecha
    var cal = ev.target.closest(".calendario,.mes-t"); if(cal && S.de(cal)){
      var dia = ev.target.closest(".calendario > span:not(.dia-s):not(.hoy)"), num = dia ? parseInt(dia.textContent, 10) : 0; if(!num){ fecha(); return; }
      var nf = C.datos.fecha.slice(0, 8) + ("0" + num).slice(-2), hoy = new Date(); hoy.setHours(0, 0, 0, 0);
      if(new Date(nf + "T12:00") < hoy){ aviso("Ese día ya pasó. Toca el mes para elegir otra fecha."); return; }
      var ho = cal.querySelector(".hoy"); if(ho){ ho.classList.remove("hoy"); dia.classList.add("hoy"); } aviso("Cambiando la fecha…"); ponerFecha(nf, C.datos.hora); return;
    }
    if(t && X.enSello(ev.target) && !X.enSello(t)) t = null;   // la tarjeta que va escondida detrás del sello
    if(t && X.enSello(t)){ elSello(); return; }
    var ci = !S.tapa(ev.target) && circulo(t || ev.target); if(ci){ var cq = ci.getBoundingClientRect(); if(!t || Math.hypot(x - cq.left - cq.width / 2, y - cq.top - cq.height / 2) > cq.width * .27){ quitarCirculo(ci); return; } }
    var tr = t && textoEn.n && trio(textoEn.n); if(tr){ directo(tr[0].nodo.parentElement, tr[0].nodo, tr[0], { trio: tr }); return; }
    if(t && textoEn.n){
      // Dentro de un botón del formulario o de un dibujo no se puede escribir directo: ahí sí sale el cuadro
      if(X.enSello(t) || t.closest("form button") || t.namespaceURI !== "http://www.w3.org/1999/xhtml" || !X.textoDe(textoEn.n)) escribir(t); else directo(t, textoEn.n, X.textoDe(textoEn.n)); return;
    }
    if(X.selloDe() && document.elementsFromPoint(x, y).some(X.enSello)){ elSello(); return; }
    var dd = document.getElementById("d"); if(dd && ["d", "h", "m", "s"].some(function(i){ var n = document.getElementById(i), q = n && n.getBoundingClientRect(); return q && x > q.left - 14 && x < q.right + 14 && y > q.top - 10 && y < q.bottom + 10; })){ fecha(); return; }
    var sec = S.de(ev.target) || S.zonaDe(ev.target), ad;
    if(sec && !S.tapa(ev.target) && (ad = ev.target.closest("svg:not(.idb-ic)") && dibujoDe(ev.target) || S.adorno(x, y, sec))){ if(ad.tagName === "IMG" || esAdorno(ad)) quitarAdorno(ad); else cambiarDibujo(ad); return; }
    if((f = F.en(x, y, raiz))) cambiarFoto(f);
  }, true);
  function dibujoDe(e){ var s = e.closest("svg"), p; while(s && (p = s.parentElement && s.parentElement.closest("svg"))) s = p; if(!s || !S.tieneLugar(s)) return null; var q = s.getBoundingClientRect(); return q.width <= 420 && Math.min(q.width, q.height) <= 190 ? s : null; }
  // ---------- Dibujos: se cambian por otro o se quitan ----------
  function esAdorno(s){ var q = s.getBoundingClientRect(); return q.width / q.height > 2.2 || q.height / q.width > 2.2 || S.deTitulo(s); }
  function cambiarDibujo(s, adorno){
    var D = window.IDB_DIBUJOS || {}; hoja(adorno ? "Cambia el adorno" : "Cambia el dibujo"); var g = el("div", "", "idb-dibujos"), hoy = function(){ return s.getAttribute("data-idb-ic") || ""; };
    function pon(id){ var a = hoy(); if(a === id) return; recuerda(function(){ S.dibujo(s, a); }); S.dibujo(s, id); cambio(); marca(); }
    function marca(){ Array.prototype.forEach.call(g.querySelectorAll("button"), function(b){ b.classList.toggle("on", b.value === hoy()); }); }
    function grupo(t, s){ var z = g; if(t) g.appendChild(el("h4", t)); if(s === "a"){ z = el("div", "", "idb-largos"); g.appendChild(z); } Object.keys(D).forEach(function(id){ if((D[id][3] || "") !== s) return; var b = el("button"); b.value = id; b.title = D[id][0]; b.setAttribute("aria-label", D[id][0]); b.innerHTML = muestra(D[id]);  b.onclick = function(){ pon(id); }; z.appendChild(b); }); }
    var ropa = /vest|dama|caballer|honor|ellas|ellos/i.test((S.de(s) ? S.nombre(S.de(s)) : "") + (s.parentElement ? s.parentElement.textContent : "")); if(adorno) grupo("Adornos", "a"); if(!ropa) grupo(adorno ? "Dibujos" : "Boda", ""); if(!adorno){ grupo("Vestidos y accesorios", "v"); grupo("Trajes y accesorios", "t"); if(ropa) grupo("Boda", ""); }
    dos(adorno ? "Quitar adorno" : "Quitar dibujo", function(){ cerrar(); quitarDibujo(s); }, "Listo", cerrar); var fila = cuerpo.lastChild, o = el("button", adorno ? "Adorno original" : "Dibujo original", "idb-rest"); o.onclick = function(){ pon(""); };
    cuerpo.appendChild(g); cuerpo.appendChild(o); marca(); asoma(s);
  }
  function quitarDibujo(s){ quitarParte(s); }
  function quitarAdorno(s){
    hoja("Este adorno"); if(s.tagName !== "IMG"){ var c = el("button", "Cambiar adorno", "idb-grande"); c.onclick = function(){ cambiarDibujo(s, true); }; cuerpo.appendChild(c); c.style.marginBottom = "10px"; }
    var q = el("button", "Quitar adorno", "idb-grande"); q.onclick = function(){ cerrar(); quitarDibujo(s); }; cuerpo.appendChild(q); asoma(s);
  }
  function muestra(I){ var m = Array.isArray(I[1]) ? I[1] : [I[1], I[1]]; return '<svg viewBox="0 0 ' + m[0] + " " + m[1] + '" stroke-width="' + (m[0] > m[1] ? 1.3 : m[0] / 52) + '">' + I[2] + "</svg>"; }
  // ---------- Los círculos con iniciales (damas, caballeros, padrinos…) ----------
  function circulo(e){
    var r = null, i, q, k; for(i = 0; e && i < 4 && S.de(e); i++, e = e.parentElement){ q = e.getBoundingClientRect(); k = getComputedStyle(e); if(e.namespaceURI === "http://www.w3.org/1999/xhtml" && S.tieneLugar(e) && q.width > 30 && q.width < 230 && Math.max(q.width, q.height) < Math.min(q.width, q.height) * 1.45 && (k.borderTopLeftRadius === "50%" || parseFloat(k.borderTopLeftRadius) >= q.width / 2 - 1) && /^[^\d\s]{1,3}$/.test(e.textContent.replace(/\s+/g, "")) && !e.querySelector("img,video")) r = e; }
    return r;
  }
  function quitarCirculo(e){ hoja("Este círculo"); var q = el("button", "Quitar círculo", "idb-grande"); q.onclick = function(){ cerrar(); if(quitarParte(e)) aviso("Quitado. Con Deshacer regresa."); }; cuerpo.appendChild(q); asoma(e); }
  // ---------- El sello: sus letras en un solo cuadro, su color y su dibujo ----------
  function elSello(){
    hoja("Tu sello"); function boton(t, f){ var b = el("button", t, "idb-grande"); b.style.margin = "0 0 10px"; b.onclick = f; cuerpo.appendChild(b); }
    boton("Cambiar dibujo", dibujoDelSello); boton("Cambiar letras", letrasDelSello);
    boton("Cambiar color", function(){ elegir("Color del sello", "sello", true); });
  }
  // El sello lleva dibujo o letras: al poner uno se quita el otro
  function ponSello(sd, sl, clave){ var a = E.sd || "", b = E.sl || ""; if(a === sd && b === sl) return; recuerda(function(){ E.sd = a; E.sl = b; S.dibujoSello(a); }, clave); E.sd = sd; E.sl = sl; S.dibujoSello(sd); cambio(); }
  function letrasDelSello(){
    hoja("Letras del sello"); var l = X.letrasSello(), k = "s" + ++serie, c, D = C.datos || {};
    function ini(x){ return (Array.from(String(x || "").trim())[0] || "").toUpperCase(); }
    if(l.length){   // sus propias letras
      ponSello("", ""); if(!l.some(function(d){ return dice(d); })){ var va = l.map(function(d){ return d.t; }); recuerda(function(){ l.forEach(function(d, i){ X.ponerTexto(d, va[i]); }); }); l.forEach(function(d){ X.ponerTexto(d, null); }); cambio(); }
    } else ponSello("", E.sl || [ini(D.novia), ini(D.novio)].filter(Boolean).join("&") || "A&B");   // de origen trae un dibujo
    c = campo("Letras del sello", "input", l.length ? l.map(function(d){ return d.t !== undefined && d.t !== null ? d.t : d.o; }).join("") : E.sl, "Ej. P&A", 5);
    c[1].oninput = function(){
      var v = Array.from(c[1].value.replace(/\s+/g, "")), n = l.length, av, r; if(!n){ ponSello("", v.join(""), k); return; }
      av = l.map(function(d){ return d.t; });
      if(n === 2 && v.length === 3 && /[^A-ZÁÉÍÓÚÑ]/.test(v[1])) v.splice(1, 1); if(n === 3 && v.length === 2) v.splice(1, 0, "");
      r = l.map(function(d, i){ return i < n - 1 ? v[i] || "" : v.slice(i).join(""); }); recuerda(function(){ l.forEach(function(d, i){ X.ponerTexto(d, av[i]); }); }, k); l.forEach(function(d, i){ X.ponerTexto(d, r[i]); }); cambio();
    }; cuerpo.appendChild(c[0]); dos("Regresar", elSello, "Listo", cerrar); c[1].focus({ preventScroll: true });
  }
  function dibujoDelSello(){
    hoja("Dibujo del sello"); var D = window.IDB_DIBUJOS || {}, g = el("div", "", "idb-dibujos");
    function pon(id){ ponSello(id, ""); marca(); }
    function marca(){ Array.prototype.forEach.call(g.children, function(b){ b.classList.toggle("on", b.value === (E.sd || "")); }); }
    Object.keys(D).forEach(function(id){ if(D[id][3]) return; var b = el("button"); b.value = id; b.title = D[id][0]; b.setAttribute("aria-label", D[id][0]); b.innerHTML = muestra(D[id]); b.onclick = function(){ pon(id); }; g.appendChild(b); });
    dos("Sello original", function(){ pon(""); }, "Listo", cerrar); cuerpo.appendChild(g); marca();
  }
  // Que lo que se está cambiando se vea arriba de la ventanita
  function asoma(e){ setTimeout(function(){ if(sobre()) return; var q = e.getBoundingClientRect(), t = innerHeight - caja.offsetHeight; if(q.bottom > t - 20 || q.top < 90) scrollBy({ top: q.top - Math.max(100, t / 2 - q.height / 2), behavior: "smooth" }); }, 60); }

  ["contextmenu", "dragstart"].forEach(function(n){ document.addEventListener(n, function(ev){ if(tocando && !ev.target.closest(".idb-ui,idb-t,input,textarea")) ev.preventDefault(); }, true); });

  function hoja(t){ terminar(); sub = false; quitarSel(); tabs.style.display = pie.style.display = "none"; bR.style.display = "none"; tit.textContent = t; cuerpo.innerHTML = ""; cuerpo.scrollTop = 0; cinta.classList.remove("on"); caja.classList.add("on"); acomodar(); }
  function dos(a, fa, b, fb){ var f = el("div", "", "idb-dos"), p = el("button", a), q = el("button", b, "g"); p.onclick = fa; q.onclick = fb; f.appendChild(p); f.appendChild(q); cuerpo.appendChild(f); return q; }
  function escribir(e){
    hoja("Cambia el texto"); e.classList.add("idb-sel");
    var ns = editables(e), lk = F.enlace(e), primero, k = "s" + ++serie, av = ns.map(function(n){ return X.textoDe(n).t; }); function guarda(){ recuerda(function(){ ns.forEach(function(n, i){ X.ponerTexto(X.textoDe(n), av[i]); }); }, k); }
    ns.forEach(function(n, i){ var d = X.textoDe(n), a = document.createElement("textarea"); a.maxLength = 600; a.value = d.t !== undefined && d.t !== null ? d.t : d.o; a.rows = Math.min(5, Math.ceil(a.value.length / 38) || 1); a.setAttribute("aria-label", "Texto " + (i + 1)); a.oninput = function(){ guarda(); X.ponerTexto(d, a.value.replace(/\s+/g, " ").trim()); cambio(); }; cuerpo.appendChild(a); primero = primero || a; });
    if(lk){ var u = campo("Enlace que abre este botón", "input", lk.ahora, "https://", 500); u[1].inputMode = "url"; u[1].onchange = function(){ var v = u[1].value.trim(); if(v && !/^https?:\/\//i.test(v)) v = "https://" + v; if(v && !/^https?:\/\/[^\s]+\.[^\s]+/i.test(v)){ aviso("Revisa el enlace"); return; } F.cambiarEnlace(lk, v); cambio(); }; cuerpo.appendChild(u[0]); }
    if(e.closest("form") && e.closest("button") && C.datos.confirmar !== false){ var w = campo("WhatsApp donde llegan las confirmaciones", "input", C.datos.whatsapp, "Ej. 52 961 123 4567", 20); w[1].inputMode = "tel"; w[1].onchange = function(){ var v = w[1].value.replace(/\D/g, ""); if(v.length === 10) v = "52" + v; if(v.length < 10){ aviso("Revisa el número"); return; } C.datos.whatsapp = v; extra.whatsapp = v; cambio(); }; cuerpo.appendChild(w[0]); }
    dos("Texto original", function(){ guarda(); ns.forEach(function(n){ X.ponerTexto(X.textoDe(n), null); }); cambio(); escribir(e); }, "Listo", cerrar);
    if(primero) primero.focus({ preventScroll: true });
    setTimeout(function(){ if(!sobre()){ var q = e.getBoundingClientRect(); scrollBy({ top: q.top - 90, behavior: "smooth" }); } }, 60);
  }
  // Que el teclado del celular no tape la ventanita
  if(window.visualViewport) visualViewport.addEventListener("resize", function(){ caja.style.bottom = caja.classList.contains("on") ? Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) + "px" : ""; });

  // ---------- Fotos y fondos ----------
  function cambiarFoto(f){
    hoja("Cambia la foto"); var v = document.createElement("img"), l = el("label", "Elegir foto", "idb-elige"), i = document.createElement("input"); v.className = "idb-vista"; v.alt = ""; v.src = f.ahora; i.type = "file"; i.accept = "image/*"; l.appendChild(i); cuerpo.appendChild(v); cuerpo.appendChild(l);
    function guarda(){ var id = F.fotos()[f.k] || 0; recuerda(function(){ F.cambiar(f, id); }); }
    dos("Foto original", function(){ guarda(); F.cambiar(f, 0); v.src = f.ahora; cambio(); }, "Listo", cerrar);
    if(f.el && S.tieneLugar(f.el) && !S.tapa(f.el) && (f.img || !f.el.textContent.trim())){ var qf = el("button", "Quitar foto", "idb-rest"); qf.onclick = function(){ cerrar(); var a = f.el.closest("a"); quitarParte(a && S.tieneLugar(a) && !a.textContent.trim() ? a : f.el); }; cuerpo.appendChild(qf); }
    i.onchange = function(){
      var a = i.files[0]; if(!a) return; l.firstChild.nodeValue = "Subiendo…"; i.disabled = true;
      achicar(a).then(function(d){ return fetch(C.api + "editar-foto.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: C.slug, token: C.token, foto: d }) }); })
        .then(function(r){ return r.json(); }).then(function(r){ if(!r.ok) throw new Error(r.error); guarda(); F.cambiar(f, r.id); v.src = f.ahora; cambio(); l.firstChild.nodeValue = "Elegir otra"; })
        .catch(function(e){ aviso(e && e.message && e.message !== "Failed to fetch" ? e.message : "No se pudo subir la foto"); l.firstChild.nodeValue = "Elegir foto"; }).then(function(){ i.disabled = false; i.value = ""; });
    };
  }
  function achicar(a){
    return new Promise(function(ok, mal){
      var u = URL.createObjectURL(a), g = new Image(); g.onerror = function(){ URL.revokeObjectURL(u); mal(new Error("Esa foto no se puede usar. Prueba con otra.")); };
      g.onload = function(){ var m = Math.min(1, 1800 / Math.max(g.naturalWidth, g.naturalHeight)), c = document.createElement("canvas"), t = /png/.test(a.type) && a.size < 1500000 ? "image/png" : "image/jpeg"; c.width = Math.max(1, Math.round(g.naturalWidth * m)); c.height = Math.max(1, Math.round(g.naturalHeight * m)); c.getContext("2d").drawImage(g, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL(t, .86)); };
      g.src = u;
    });
  }

  // ---------- Fecha y hora (la cuenta regresiva) ----------
  var extra = {};
  // La fecha va en toda la invitación: se guarda, se vuelve a cargar y regresa a donde estaban
  function ponerFecha(f, h){ extra.fecha = f; if(h) extra.hora = h; sucio = true; vuelta++; enviar(function(){ try { sessionStorage.setItem("idb-vuelve", sobre() ? "" : String(scrollY)); } catch(_){} location.hash = "editar"; location.reload(); }); }
  function fecha(){
    hoja("Fecha y hora de la boda"); var a = campo("Fecha", "input", "", "", 10), b = campo("Hora", "input", "", "", 5); a[1].type = "date"; b[1].type = "time"; a[1].value = C.datos.fecha; b[1].value = C.datos.hora; cuerpo.appendChild(a[0]); cuerpo.appendChild(b[0]);
    cuerpo.appendChild(el("p", "Se cambia en toda la invitación."));
    dos("Cancelar", cerrar, "Guardar", function(){ if(!a[1].value || !b[1].value) return aviso("Pon la fecha y la hora"); ponerFecha(a[1].value, b[1].value.slice(0, 5)); });
  }

  // ---------- Guardar y restaurar ----------
  function enviar(ok){
    clearTimeout(cambio.t); if(ed && !ok){ cambio.t = setTimeout(function(){ enviar(); }, 1500); return; } if(enviando){ repetir = ok || true; return; } enviando = true; var v = vuelta;
    bG.textContent = "Guardar cambios";
    fetch(C.api + "editar.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ slug: C.slug, token: C.token, estilo: E, textos: X.cambios(), secciones: S.estado(), fotos: F.fotos(), enlaces: F.enlaces() }, extra)) })
      .then(function(r){ return r.json(); }).then(function(r){ if(!r.ok) throw new Error(r.error || "No se pudo guardar"); if(v === vuelta){ sucio = false; removeEventListener("beforeunload", salir); estado("Guardado ✓"); } if(typeof ok === "function") ok(); })
      .catch(function(e){ aviso(e.message === "Failed to fetch" ? "Sin conexión. Intenta de nuevo." : e.message); estado("No se guardó. Toca otra vez para reintentar."); bG.textContent = "Guardar cambios"; bG.disabled = false; })
      .then(function(){ enviando = false; if(repetir){ var q = repetir; repetir = false; enviar(q); } });
  }
  bG.onclick = function(){ cerrar(); if(sucio) enviar(function(){ aviso("Cambios guardados ✓"); }); else aviso("Cambios guardados ✓"); };
  // Regresa colores y letras a los de la plantilla; lo escrito y las secciones no se tocan
  bR.onclick = function(){ recuerdaE(); E.color = E.letra = E.lc = E.ft = E.fx = E.sello = E.sd = E.sl = ""; X.sello(""); S.dibujoSello(""); aplicarColor(); X.letras("", ""); cambio(); abrir("Diseño"); aviso("Colores y letras originales"); };
  return function(){ modo(true); var vy = ""; try { vy = sessionStorage.getItem("idb-vuelve") || ""; sessionStorage.removeItem("idb-vuelve"); } catch(_){}
    if(vy) setTimeout(function(){ entrar(); var n = 0; (function baja(){ if(sobre()){ if(n++ < 40) setTimeout(baja, 200); return; } scrollTo({ top: +vy, behavior: "instant" }); setTimeout(function(){ scrollTo({ top: +vy, behavior: "instant" }); acomodar(); aviso("Fecha cambiada ✓"); }, 700); })(); }, 500);
    if(location.hash === "#tarjeta"){ history.replaceState(null, "", location.pathname + location.search + "#editar"); if(TARJ && sobre()) verTarjeta(true); } };
};
