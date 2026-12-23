/* Panel "Personaliza los colores y tipografía". Solo lo ve la pareja, cuando su invitación ya está pagada.
   Lo abre el botón "Editar" de la barra (rellenar.js). Los cambios se ven al momento y se guardan con "Guardar". */
window.IDB_EDITOR = function(C, aviso){
  var X = window.IDB_EST, E = window.IDB_ESTILO = Object.assign({ color: "", letra: "", ft: "", fx: "" }, window.IDB_ESTILO || {});
  var COLORES = [["Rosa", "#e08aa4"], ["Rojo", "#b3202e"], ["Vino", "#7a1f3d"], ["Naranja", "#d9742b"], ["Dorado", "#c79a3b"], ["Verde", "#3f7f58"], ["Olivo", "#7a8450"], ["Turquesa", "#2f9c9c"], ["Azul", "#3f72b8"], ["Marino", "#23376b"], ["Lila", "#a88bcf"], ["Morado", "#6f3f9a"], ["Café", "#855c3c"], ["Gris", "#6d6d72"]];
  var LETRA = [["Negro", "#26221f"], ["Café", "#5b3a26"], ["Dorado", "#94702a"], ["Vino", "#7a1f3d"], ["Rosa", "#b34a6e"], ["Azul", "#23376b"], ["Verde", "#2d5a40"], ["Morado", "#573080"]];
  var pareja = C.datos.novia + " & " + C.datos.novio, sucio = false, tocando = false, conColor = E.color;

  var css = document.createElement("style"); css.className = "idb-css";
  css.textContent =
    ".idb-ui,.idb-ui *{box-sizing:border-box}.idb-ed{position:fixed;left:50%;bottom:0;transform:translate(-50%,105%);width:min(100vw,520px);max-height:min(58vh,480px);z-index:100000;background:#fff;color:#3a1230;border-radius:22px 22px 0 0;box-shadow:0 -14px 44px rgba(58,18,48,.26);font:15px/1.4 Jost,system-ui,sans-serif;transition:transform .32s ease;display:flex;flex-direction:column}" +
    ".idb-ed.on{transform:translate(-50%,0)}.idb-ed button{font:inherit;color:inherit;cursor:pointer}.idb-ed-cab{padding:14px 52px 0 18px;position:relative}.idb-ed-cab b{font-weight:600;font-size:1.05rem}" +
    ".idb-ed-x{position:absolute;top:4px;right:6px;width:44px;height:44px;border:0;background:none;font-size:1.7rem!important;line-height:1;color:#7a5a6e!important}" +
    ".idb-tabs{display:flex;gap:6px;padding:10px 14px 0}.idb-tabs button{flex:1;border:0;background:#fff3fa;border-radius:99px;padding:10px 6px;min-height:42px}.idb-tabs button.on{background:#fec0e7;font-weight:600}" +
    ".idb-cuerpo{overflow:auto;padding:12px 16px 8px;flex:1;-webkit-overflow-scrolling:touch}.idb-cuerpo p{margin:0 0 10px;font-size:.92rem;color:#6d5063}.idb-cuerpo h4{margin:4px 0 8px;font:600 .98rem Jost,system-ui,sans-serif}" +
    ".idb-mues{display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:10px 6px;margin-bottom:16px}.idb-mues button,.idb-mues label{border:0;background:none;padding:0;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:.78rem;position:relative;cursor:pointer}" +
    ".idb-mues i{width:42px;height:42px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14);display:block}.idb-mues .on i{outline:3px solid #c2418f;outline-offset:2px}.idb-mues input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}" +
    ".idb-arco{background:conic-gradient(#f33,#fb0,#5c3,#0bb,#36f,#a3f,#f33)}.idb-auto{background:linear-gradient(135deg,#fff 48%,#c2418f 49%,#c2418f 51%,#fff 52%)}" +
    ".idb-fu{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:18px}.idb-fu button{border:1.5px solid #f1d3e5;background:#fff;border-radius:14px;padding:10px 8px;min-height:74px;display:flex;flex-direction:column;justify-content:space-between;align-items:center;text-align:center;overflow:hidden}.idb-fu button.on{border-color:#c2418f;background:#fff3fa}" +
    ".idb-fu span{font-size:1.28rem;line-height:1.2;max-width:100%;overflow-wrap:anywhere}.idb-fu .x span{font-size:.98rem}.idb-fu small{font-size:.74rem;color:#7a5a6e;margin-top:6px}" +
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
  var bR = el("button", "Restaurar"), bG = el("button", "Guardar", "g"); pie.appendChild(bR); pie.appendChild(bG);
  [cab, tabs, cuerpo, pie].forEach(function(p){ caja.appendChild(p); }); document.body.appendChild(caja);
  var cinta = el("div", "", "idb-ui idb-cinta"), listo = el("button", "Listo"); cinta.appendChild(el("span", "Toca el texto que quieras cambiar")); cinta.appendChild(listo); document.body.appendChild(cinta);

  function salir(e){ e.preventDefault(); e.returnValue = ""; }   // avisa solo si hay cambios sin guardar
  function cambio(){ sucio = true; addEventListener("beforeunload", salir); bG.disabled = false; bG.textContent = "Guardar"; }
  function muestras(lista, clave, primero, aplicar){
    var g = el("div", "", "idb-mues");
    function marcar(){ g.querySelectorAll("button,label").forEach(function(b){ var v = b.getAttribute("data-v"); b.classList.toggle("on", v === "otro" ? !!E[clave] && !lista.some(function(c){ return c[1] === E[clave]; }) : v === E[clave]); }); }
    function boton(n, v, clase){ var b = el("button"), i = el("i", "", clase); if(!clase) i.style.background = v; b.setAttribute("data-v", v); b.appendChild(i); b.appendChild(document.createTextNode(n)); b.onclick = function(){ E[clave] = v; aplicar(); cambio(); marcar(); }; g.appendChild(b); }
    boton(primero, "", "idb-auto"); lista.forEach(function(c){ boton(c[0], c[1]); });
    var l = el("label"), i = el("i", "", "idb-arco"), inp = document.createElement("input"), espera; inp.type = "color"; inp.value = E[clave] || "#c2418f"; inp.setAttribute("aria-label", "Otro color");
    l.setAttribute("data-v", "otro"); l.appendChild(i); l.appendChild(document.createTextNode("Otro color")); l.appendChild(inp); g.appendChild(l);
    inp.oninput = function(){ clearTimeout(espera); espera = setTimeout(function(){ E[clave] = inp.value.toLowerCase(); aplicar(); cambio(); marcar(); }, 70); };
    marcar(); return g;
  }
  function aplicarColor(){ X.letra(""); X.color(E.color); if(E.letra) setTimeout(function(){ X.letra(E.letra); }, 420); }
  function fuentes(clave, lista, muestra, clase){
    var g = el("div", "", "idb-fu");
    [["", "", ""]].concat(lista).forEach(function(f){
      var b = el("button", "", clase + (E[clave] === f[0] ? " on" : "")), s = el("span", muestra);
      if(f[0]) s.style.fontFamily = "'" + f[0] + "'," + f[2]; else s.textContent = "La del diseño";
      b.appendChild(s); b.appendChild(el("small", f[0] || "Original"));
      b.onclick = function(){ E[clave] = f[0]; X.letras(E.ft, E.fx); cambio(); g.querySelectorAll("button").forEach(function(o){ o.classList.toggle("on", o === b); }); };
      g.appendChild(b);
    });
    return g;
  }
  var PARTES = {
    Color: function(){
      if(X.fijo) cuerpo.appendChild(el("p", "Este diseño conserva sus colores. Sí puedes cambiar las letras y los textos."));
      else { cuerpo.appendChild(el("h4", "Color de tu invitación")); cuerpo.appendChild(el("p", "Elige uno y toda la invitación cambia a sus tonos. Las fotos no cambian.")); cuerpo.appendChild(muestras(COLORES, "color", "Original", aplicarColor)); }
      cuerpo.appendChild(el("h4", "Color de la letra")); cuerpo.appendChild(muestras(LETRA, "letra", "Automático", function(){ X.letra(E.letra); }));
    },
    Letra: function(){
      X.cargar(X.LETRAS.map(function(l){ return l[0]; }));
      cuerpo.appendChild(el("h4", "Fuente de títulos")); cuerpo.appendChild(fuentes("ft", X.LETRAS, pareja, "t"));
      cuerpo.appendChild(el("h4", "Fuente de texto")); cuerpo.appendChild(fuentes("fx", X.LETRAS.filter(function(l){ return l[5]; }), "Nos hará muy felices verte ese día", "x"));
    },
    Textos: function(){
      cuerpo.appendChild(el("p", "Baja por tu invitación, toca cualquier texto y escribe lo que tú quieras."));
      var b = el("button", "Tocar un texto", "idb-grande"); b.onclick = function(){ modo(true); }; cuerpo.appendChild(b);
    }
  }, actual = "Color";
  function abrir(n){
    actual = n || actual; tabs.style.display = pie.style.display = ""; tit.textContent = "Personaliza los colores y tipografía";
    tabs.innerHTML = ""; Object.keys(PARTES).forEach(function(k){ var b = el("button", k, k === actual ? "on" : ""); b.onclick = function(){ abrir(k); }; tabs.appendChild(b); });
    cuerpo.innerHTML = ""; cuerpo.scrollTop = 0; PARTES[actual](); caja.classList.add("on"); cinta.classList.remove("on");
  }
  function cerrar(){ caja.classList.remove("on"); modo(false, true); }
  x.onclick = function(){ if(tit.textContent === "Cambia el texto") modo(true); else { cerrar(); if(sucio) aviso("Recuerda guardar tus cambios"); } };

  // ---------- Tocar y cambiar textos ----------
  function editables(e){ return Array.prototype.filter.call(e.childNodes, function(n){ return n.nodeType === 3 && X.textoDe(n); }); }
  function modo(si, callado){
    tocando = si; document.body.classList.toggle("idb-tocar", si); cinta.classList.toggle("on", si); quitarSel();
    if(si){ caja.classList.remove("on"); document.querySelectorAll("body *").forEach(function(e){ if(!e.classList.contains("idb-toca") && !e.closest(".idb-ui") && editables(e).length) e.classList.add("idb-toca"); }); }
    else if(!callado) abrir("Textos");
  }
  function quitarSel(){ document.querySelectorAll(".idb-sel").forEach(function(e){ e.classList.remove("idb-sel"); }); }
  listo.onclick = function(){ modo(false); };
  document.addEventListener("click", function(ev){
    if(!tocando || ev.target.closest(".idb-ui, .idb-barra, .idb-panel, #abrir")) return;
    var t = ev.target.closest(".idb-toca"); if(!t && ev.target.querySelector) t = ev.target.querySelector(".idb-toca") && ev.target.children.length < 4 ? ev.target.querySelector(".idb-toca") : null;
    ev.preventDefault(); ev.stopPropagation(); if(t) escribir(t);
  }, true);
  function escribir(e){
    quitarSel(); e.classList.add("idb-sel"); tabs.style.display = pie.style.display = "none"; tit.textContent = "Cambia el texto"; cuerpo.innerHTML = ""; cinta.classList.remove("on");
    var ns = editables(e);
    ns.forEach(function(n, i){ var d = X.textoDe(n), a = document.createElement("textarea"); a.maxLength = 600; a.value = d.t !== undefined && d.t !== null ? d.t : d.o; a.rows = Math.min(5, Math.ceil(a.value.length / 38) || 1); a.setAttribute("aria-label", "Texto " + (i + 1)); a.oninput = function(){ X.ponerTexto(d, a.value.replace(/\s+/g, " ").trim()); cambio(); }; cuerpo.appendChild(a); });
    var b = el("button", "Listo", "idb-grande"); b.onclick = function(){ modo(true); }; cuerpo.appendChild(b); caja.classList.add("on");
    setTimeout(function(){ e.scrollIntoView({ block: "start", behavior: "smooth" }); scrollBy(0, -90); }, 40);
  }

  // ---------- Guardar y restaurar ----------
  function enviar(estilo, textos, ok){
    bG.disabled = bR.disabled = true; bG.textContent = "Guardando…";
    fetch(C.api + "editar.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: C.slug, token: C.token, estilo: estilo, textos: textos }) })
      .then(function(r){ return r.json(); }).then(function(r){ if(!r.ok) throw new Error(r.error || "No se pudo guardar"); sucio = false; removeEventListener("beforeunload", salir); ok(); })
      .catch(function(e){ aviso(e.message === "Failed to fetch" ? "Sin conexión. Intenta de nuevo." : e.message); bG.textContent = "Guardar"; bG.disabled = false; }).then(function(){ bR.disabled = false; });
  }
  bG.onclick = function(){ enviar(E, X.cambios(), function(){ if(conColor && !E.color){ location.reload(); return; } bG.textContent = "Guardado ✓"; aviso("Cambios guardados ✓"); }); };
  var seguro = 0;
  bR.onclick = function(){
    if(Date.now() - seguro > 5000){ seguro = Date.now(); bR.textContent = "¿Volver al original?"; setTimeout(function(){ bR.textContent = "Restaurar"; }, 5000); return; }
    enviar(null, [], function(){ location.reload(); });
  };
  return function(){ abrir(); };
};
