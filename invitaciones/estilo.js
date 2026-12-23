/* Estilo elegido por la pareja: un color general, color de letra, dos tipos de letra y textos cambiados.
   Va al final del <head> (así los invitados nunca ven el color anterior). El panel para elegir vive en editor.js.
   La pareja solo elige UN color: aquí se decide cómo se ve en fondos, adornos, botones y letras. */
(function(){
  var DIS = window.IDB_DISENO || "", E = window.IDB_ESTILO || {};
  // Diseños cuyo color no se cambia (jardín, Irlanda, de gala y Hobbiton)
  var FIJOS = { "sofia-y-mateo": 1, "fernanda-y-patricio": 1, "isabela-y-rodrigo": 1, "lucia-y-andres": 1 };
  // En estos el dorado y el café SON el color del diseño, así que también cambian
  var TODO = { "valeria-y-emiliano": 1, "elena-y-nicolas": 1, "renata-y-emilio": 1 };
  // En estos las hojas verdes se quedan verdes
  var HOJAS = { "mariana-y-diego": 1, "paulina-y-adrian": 1, "camila-y-sebastian": 1, "natalia-y-gabriel": 1 };

  // ---------- Color (OKLCH: misma luz a la vista en cualquier tono) ----------
  function lin(c){ c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }
  function gam(c){ return c <= .0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - .055; }
  function aLch(r, g, b){
    r = lin(r); g = lin(g); b = lin(b);
    var l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    var L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
    return [L, Math.sqrt(A * A + B * B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
  }
  function crudo(L, C, H){
    var a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180);
    var l = Math.pow(L + .3963377774 * a + .2158037573 * b, 3), m = Math.pow(L - .1055613458 * a - .0638541728 * b, 3), s = Math.pow(L - .0894841775 * a - 1.291485548 * b, 3);
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
  }
  function aRgb(L, C, H){
    L = Math.max(0, Math.min(1, L)); var v, i;
    for(i = 0; i < 24; i++){ v = crudo(L, C, H); if(v.every(function(x){ return x > -.0008 && x < 1.0008; })) break; C *= .9; }
    return v.map(function(x){ return Math.round(255 * Math.max(0, Math.min(1, gam(Math.max(0, x))))); });
  }
  function dosD(v){ return "#" + v.map(function(k){ return ("0" + k.toString(16)).slice(-2); }).join(""); }
  function deHex(h){ return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }

  function hacerTono(hex){
    var p = aLch.apply(null, deHex(hex)), P = { L: p[0], C: p[1], H: p[2] }, k = Math.min(1.5, P.C / .12), memo = {};
    // Los amarillos oscuros se ven verdosos: se llevan hacia el ámbar
    function tono(L){ return P.H > 80 && P.H < 118 && L < .75 ? P.H - Math.min(38, (P.H - 62)) * Math.min(1, (.75 - L) / .35) : P.H; }
    return function(r, g, b){
      var id = r << 16 | g << 8 | b; if(id in memo) return memo[id];
      var x = aLch(r, g, b), L = x[0], C = x[1], H = x[2], n = null;
      var whats = (r === 37 && g === 211 && b === 102) || (r === 18 && g === 140 && b === 126);
      var dorado = H > 50 && H < 108 && C >= .06, hoja = H >= 108 && H < 172 && C >= .03;
      if(whats || C < .008) n = null;                                                 // blanco, grises, WhatsApp
      else if(L > .985) n = [L, Math.min(C, .012) * Math.min(1, k), tono(L)];          // marfil casi blanco
      else if(L > .86 && C < .06) n = [L, Math.max(.012, Math.min(.034, C)) * Math.min(1.25, k), tono(L)];   // fondos claros
      else if(dorado && !TODO[DIS]) n = null;                                          // detalles dorados y madera
      else if(hoja && HOJAS[DIS]) n = null;
      else if(L < .45 && C < .05) n = [L, Math.max(C, .02) * Math.min(1.4, k), tono(L)];                     // letras y fondos oscuros
      else {
        var dL = Math.max(-.09, Math.min(.03, (P.L - .55) * .3)) * (L > .35 && L < .8 ? 1 : 0);
        n = [L + dL, Math.min(C * k, Math.max(P.C * 1.15, .02)), tono(L + dL)];
      }
      return (memo[id] = n ? aRgb(n[0], n[1], n[2]) : null);
    };
  }
  function pintar(s, f){
    return s.replace(/(#|%23)([0-9a-fA-F]{6})(?![0-9a-zA-Z_-])/g, function(m, p, v){
      var n = f(parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)); return n ? p + dosD(n).slice(1) : m;
    }).replace(/([:,(\s'"])#([0-9a-fA-F]{3})(?=[\s;,)}'"!])(?!\s*[{])/g, function(m, a, v){
      var h = v.split("").map(function(c){ return parseInt(c + c, 16); }), n = f(h[0], h[1], h[2]); return n ? a + dosD(n) : m;
    }).replace(/(rgba?\(\s*)(\d+)(\s*,\s*)(\d+)(\s*,\s*)(\d+)/g, function(m, a, r, c1, g, c2, b){
      var n = f(+r, +g, +b); return n ? a + n[0] + "," + n[1] + "," + n[2] : m;
    });
  }

  // Colores originales de cada parte, para poder cambiar otra vez o restaurar
  var hojas = [], elems = typeof WeakMap === "function" ? new WeakMap() : null, tono = null;
  var ATR = ["fill", "stroke", "stop-color", "flood-color"], PROP = /#[0-9a-f]{3}|%23[0-9a-f]{6}|rgba?\(/i;
  function mia(t){ return t.indexOf(".idb-") >= 0; }
  function guardarHojas(){
    (window.IDB_ORIG || []).forEach(function(o){ if(!hojas.some(function(h){ return h.el === o.el; })) hojas.push({ el: o.el, t: o.t, ini: o.el.textContent }); });
    document.querySelectorAll("style").forEach(function(st){
      if(st.classList.contains("idb-css") || mia(st.textContent) || hojas.some(function(h){ return h.el === st; })) return;
      // Estilo que agregó el color de fábrica: no es del diseño original
      var fabrica = window.IDB_ORIG && hojas.length && st.parentNode === document.head && document.readyState === "complete";
      hojas.push({ el: st, t: fabrica ? "" : st.textContent, ini: st.textContent });
    });
  }
  // Fotos de fondo cambiadas (fotos.js): se escriben junto con el color
  var FOT = {};
  function escribirHojas(){ hojas.forEach(function(h){ var t = tono ? pintar(h.t, tono) : h.ini, u; for(u in FOT) t = t.split(u).join(FOT[u]); if(h.el.textContent !== t) h.el.textContent = t; }); }
  function fotosCss(m){ var hay = Object.keys(m).length || Object.keys(FOT).length; FOT = m; if(hay){ guardarHojas(); escribirHojas(); } }
  function urlsCss(f){ guardarHojas(); var r = []; hojas.forEach(function(h){ f(h.ini).forEach(function(u){ if(r.indexOf(u) < 0) r.push(u); }); }); return r; }
  function cambiaUrl(el, a, b){
    var o = elems && elems.get(el), k, st = el.getAttribute("style") || ""; if(o) for(k in o.s) o.s[k] = o.s[k].split(a).join(b);
    el.setAttribute("style", st.split(a).join(b));
  }
  function guardarElem(el){
    var o = elems.get(el); if(o) return o;
    o = { a: {}, s: {} };
    ATR.forEach(function(a){ var v = el.getAttribute(a); if(v && PROP.test(v)) o.a[a] = v; });
    var st = el.style; if(st) for(var i = 0; i < st.length; i++){ var v = st.getPropertyValue(st[i]); if(PROP.test(v)) o.s[st[i]] = v; }
    elems.set(el, o); return o;
  }
  function color(hex){
    if(FIJOS[DIS] || !elems) return;
    tono = /^#[0-9a-f]{6}$/i.test(hex || "") ? hacerTono(hex) : null;
    guardarHojas();
    escribirHojas();
    if(tono) window.IDB_HEX = function(s){ return pintar(s, tono); };
    if(document.readyState !== "loading") elementos();
  }
  function elementos(){
    if(!elems || FIJOS[DIS]) return;
    if(!tono && !elementos.uso) return; elementos.uso = 1;
    document.querySelectorAll("[style],[fill],[stroke],[stop-color],[flood-color]").forEach(function(el){
      if(el.closest(".idb-ui, .idb-panel, .idb-barra")) return;
      var o = guardarElem(el), k;
      for(k in o.a) el.setAttribute(k, tono ? pintar(" " + o.a[k] + " ", tono).trim() : o.a[k]);
      for(k in o.s) if(!(k === "color" && el.hasAttribute("data-idb-letra"))) el.style.setProperty(k, tono ? pintar(" " + o.s[k] + " ", tono).trim() : o.s[k]);
    });
  }

  // ---------- Partes con letra ----------
  var FUERA = "script,style,select,option,textarea,input,.idb-ui,.idb-panel,.idb-barra,.idb-otros,.idb-abrir,video,#toast,#lightbox,audio,noscript,defs,symbol";
  function conLetra(){
    var r = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, v = new Set();
    while((n = w.nextNode())){ if(!n.nodeValue.trim()) continue; var e = n.parentElement; if(v.has(e)) continue; v.add(e); if(!e.closest(FUERA)) r.push(e); }
    return r;
  }

  // ---------- Color de letra: conserva qué letras son claras y cuáles oscuras ----------
  // Letreros chiquitos en mayúsculas ("Con la bendición de Dios", "Padres de la novia"): ni título ni texto
  var chicas = typeof WeakMap === "function" ? new WeakMap() : null;
  function esChica(e){
    if(chicas.has(e)) return chicas.get(e);
    var cs = getComputedStyle(e), r = e.namespaceURI === "http://www.w3.org/1999/xhtml" && (cs.textTransform === "uppercase" || (/[A-ZÁÉÍÓÚÑ]{3}/.test(e.textContent) && e.textContent === e.textContent.toUpperCase())) && parseFloat(cs.fontSize) < 16.5 && parseFloat(cs.letterSpacing) > .8 && !e.closest("a,button,h1,h2,form label,.cuenta,.contador,#cuenta");
    chicas.set(e, r); return r;
  }
  function luzDe(e){ var m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(getComputedStyle(e).color); return m && m[4] !== "0" ? aLch(+m[1], +m[2], +m[3]) : null; }
  // ¿La sección tiene fondo claro? Se sabe porque su texto normal es oscuro
  function claraLa(e){ var s = e.closest("section,.papel,header,footer") || document.body, o = 0, c = 0; [].slice.call(s.querySelectorAll("p,h2,h3")).slice(0, 14).forEach(function(p){ if(chicas.get(p)) return; var l = luzDe(p); if(l) l[0] < .58 ? o++ : l[0] > .75 && c++; }); return o > 0 && c === 0; }
  function poner(e, c, svg){ e.setAttribute("data-idb-letra", e.style.color || "1"); if(svg) e.style.setProperty("fill", c, "important"); else { e.style.setProperty("color", c, "important"); e.style.setProperty("-webkit-text-fill-color", c, "important"); } }
  function letra(hex){
    var quitar = document.querySelectorAll("[data-idb-letra]");
    quitar.forEach(function(e){ var v = e.getAttribute("data-idb-letra"); e.style.removeProperty("color"); e.style.removeProperty("-webkit-text-fill-color"); e.style.removeProperty("fill"); e.style.removeProperty("font-weight"); if(v !== "1") e.style.setProperty("color", v); e.removeAttribute("data-idb-letra"); });
    if(quitar.length) elementos();
    var bien = /^#[0-9a-f]{6}$/i, lc = (window.IDB_ESTILO || {}).lc || ""; hex = bien.test(hex || "") ? hex : ""; lc = bien.test(lc) ? lc : "";
    function par(h){ var p = aLch.apply(null, deHex(h)); return { o: dosD(aRgb(Math.min(p[0], .52), p[1], p[2])), c: dosD(aRgb(Math.max(p[0], .94), Math.min(p[1], .05), p[2])) }; }
    var P = hex && par(hex), Q = lc && par(lc);
    conLetra().map(function(e){
      var chica = esChica(e), cs = getComputedStyle(e), svg = e.namespaceURI !== "http://www.w3.org/1999/xhtml", m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(svg ? cs.fill : cs.color);
      var oro = !svg && (/text/.test(cs.webkitBackgroundClip || cs.backgroundClip || "") || (m && m[4] === "0")), l = m && !oro ? aLch(+m[1], +m[2], +m[3]) : null, usa = chica && Q ? Q : P;
      if(usa) return [e, (l ? l[0] : .4) > .66 ? usa.c : usa.o, svg, chica];
      // Sin elegir color: que las pequeñas siempre se alcancen a leer
      if(chica && l && l[0] > .5 && l[0] < .9 && claraLa(e)) return [e, dosD(aRgb(.5, l[1] * 1.1, l[2])), svg, true];
      return null;
    }).forEach(function(x){ if(!x) return; poner(x[0], x[1], x[2]); if(x[3] && +getComputedStyle(x[0]).fontWeight < 500) x[0].style.fontWeight = "500"; });
  }

  // ---------- Tipos de letra ----------
  // [nombre, familia de Google, clase, tamaño relativo, ¿manuscrita?, ¿también para textos?]
  var LETRAS = [
    // Solo las que eligió la dueña, en su orden
    ["Playfair Display", "Playfair+Display:ital,wght@0,400;0,600;1,400", "serif", .92, 0, 1],
    ["Cormorant Garamond", "Cormorant+Garamond:ital,wght@0,400;0,600;1,400", "serif", 1.06, 0, 1],
    ["Great Vibes", "Great+Vibes", "cursive", 1.08, 1, 0],
    ["Dancing Script", "Dancing+Script:wght@400;600", "cursive", 1, 1, 0],
    ["Inter", "Inter:wght@300;400;600", "sans-serif", .88, 0, 1],
    ["Lora", "Lora:ital,wght@0,400;0,600;1,400", "serif", .92, 0, 1],
    ["Montserrat", "Montserrat:wght@300;400;600", "sans-serif", .84, 0, 1],
    ["Nunito", "Nunito:wght@300;400;600", "sans-serif", .9, 0, 1],
    ["Source Sans 3", "Source+Sans+3:wght@300;400;600", "sans-serif", .94, 0, 1],
    ["Outfit", "Outfit:wght@300;400;600", "sans-serif", .9, 0, 1]
  ];
  function ficha(n){ return LETRAS.filter(function(l){ return l[0] === n; })[0]; }
  var cargadas = {};
  function cargar(ns){
    ns = ns.filter(function(n){ return ficha(n) && !cargadas[n]; }); if(!ns.length) return;
    ns.forEach(function(n){ cargadas[n] = 1; });
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?" + ns.map(function(n){ return "family=" + ficha(n)[1]; }).join("&") + "&display=swap"; document.head.appendChild(l);
  }
  var clases = false, hoja = null, medidas = typeof WeakMap === "function" ? new WeakMap() : null;
  function clasificar(){
    if(clases) return; clases = true;
    conLetra().map(function(e){
      var cs = getComputedStyle(e), px = parseFloat(cs.fontSize), fam = cs.fontFamily.toLowerCase(), t = e.textContent.trim(), script = /vibes|pinyon|parisienne|caveat|alex|allura|script|cursive/.test(fam);
      if(!/[a-záéíóúñ&]/i.test(t) || e.closest(".cuenta, .contador, #cuenta")) return null;
      var mayus = t.length > 3 && t === t.toUpperCase(), tit = script || ((e.closest("h1,h2,h3,h4") || /titulo|nombres|nom\b|firma/.test(e.className.baseVal === undefined ? e.className : "")) && !(mayus && px < 24));
      return [e, tit ? "idb-t" : "idb-x", px];
    }).forEach(function(x){ if(x){ x[0].classList.add(x[1]); medidas.set(x[0], { px: x[2], ini: x[0].style.fontSize }); } });
  }
  function letras(ft, fx){
    ft = ficha(ft) ? ft : ""; fx = ficha(fx) ? fx : "";
    if(!ft && !fx && !hoja) return;
    clasificar(); cargar([ft, fx]);
    if(!hoja){ hoja = document.createElement("style"); hoja.className = "idb-css"; document.head.appendChild(hoja); }
    function regla(c, n){ var f = ficha(n); return "." + c + "{font-family:'" + f[0] + "'," + f[2] + "!important" + (f[4] ? ";text-transform:none!important;letter-spacing:0!important;font-style:normal!important;font-weight:400!important" : "") + "}"; }
    hoja.textContent = (ft ? regla("idb-t", ft) : "") + (fx ? regla("idb-x", fx) : "");
    document.querySelectorAll(".idb-t,.idb-x").forEach(function(e){
      var n = e.classList.contains("idb-t") ? ft : fx, m = medidas.get(e); if(!m) return;
      e.style.fontSize = m.ini; if(!n) return;
      var f = ficha(n)[3]; if(e.classList.contains("idb-x")) f = Math.max(f, Math.min(1, 12 / m.px));
      e.style.fontSize = (m.px * f).toFixed(1) + "px";
    });
    caber(); if(document.fonts){ var q = [ft, fx].filter(Boolean).map(function(n){ return document.fonts.load("20px '" + n + "'"); }); Promise.all(q).then(caber, caber); }
  }
  // Un título nunca se sale de la pantalla
  function caber(){
    if(!hoja || !hoja.textContent) return;
    document.querySelectorAll(".idb-t").forEach(function(e){
      if(!e.getClientRects().length) return; var b = e; while(getComputedStyle(b).display === "inline" && b.parentElement) b = b.parentElement;
      var cs = getComputedStyle(b), lim = Math.min(document.documentElement.clientWidth - 20, b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)), i = 0, px = parseFloat(getComputedStyle(e).fontSize), r = document.createRange();
      // Cajas que crecen con el texto: se mide contra la hoja que las contiene
      for(var h = b.parentElement, k = 0; h && h !== document.body && k < 2; h = h.parentElement, k++){ var ch = getComputedStyle(h), wh = h.clientWidth - parseFloat(ch.paddingLeft) - parseFloat(ch.paddingRight); if(wh > 40) lim = Math.min(lim, wh); }
      if(lim < 40) return; r.selectNodeContents(e);
      while(i++ < 14 && r.getBoundingClientRect().width > lim + 2){ px *= .94; e.style.fontSize = px.toFixed(1) + "px"; }
      // Renglón armado con varias partes (nombre, &, nombre): se achican juntas
      if(b === e) return; var q = document.createRange(), partes = b.querySelectorAll(".idb-t,.idb-x"); q.selectNodeContents(b); i = 0;
      while(i++ < 14 && q.getBoundingClientRect().width > lim + 2) partes.forEach(function(h){ h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * .94).toFixed(1) + "px"; });
    });
  }

  // La letra nueva llega unos instantes después: al llegar se vuelve a medir
  if(document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", caber);

  // ---------- Textos cambiados: se buscan por su texto y su número de aparición ----------
  var nodos = null, porNodo = typeof Map === "function" ? new Map() : null;
  function prepararTextos(){
    if(nodos) return; nodos = []; var cuenta = {}, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while((n = w.nextNode())){
      var o = n.nodeValue.replace(/\s+/g, " ").trim(), e = n.parentElement; if(!o || e.closest(FUERA) || e.closest(".idb-para, .idb-invitado, #d, #h, #m, #s, #pase-num, #pase-invitado, #cuenta b")) continue;
      cuenta[o] = (cuenta[o] || 0) + 1; var x = { nodo: n, o: o, n: cuenta[o], crudo: n.nodeValue }; nodos.push(x); porNodo.set(n, x);
    }
  }
  function ponerTexto(x, t){ x.t = t; x.nodo.nodeValue = t === undefined || t === null ? x.crudo : x.crudo.replace(/^(\s*)[\s\S]*?(\s*)$/, function(m, a, b){ return a + (t || (x.n ? "" : "\u200b")) + b; }); }
  function textos(l){ prepararTextos(); (l || []).forEach(function(c){ var x = nodos.filter(function(y){ return y.o === c.o && y.n === c.n; })[0]; if(x) ponerTexto(x, c.t); }); }

  // ---------- Para las secciones copiadas o nuevas (secciones.js) ----------
  function clonado(e, c){   // la copia recuerda los colores y tamaños originales
    var a = [e].concat([].slice.call(e.querySelectorAll("*"))), b = [c].concat([].slice.call(c.querySelectorAll("*")));
    a.forEach(function(x, i){ if(elems && elems.get(x)) elems.set(b[i], elems.get(x)); if(medidas && medidas.get(x)) medidas.set(b[i], medidas.get(x)); });
  }
  function sumar(n){ prepararTextos(); if(n.parentElement.closest(FUERA)) return; var o = n.nodeValue.replace(/\s+/g, " ").trim(); if(o) porNodo.set(n, { nodo: n, o: o, n: 0, crudo: n.nodeValue }); }
  function textoNuevo(e){ if(!clases) return; e.classList.add("idb-x"); medidas.set(e, { px: parseFloat(getComputedStyle(e).fontSize), ini: e.style.fontSize }); }

  window.IDB_EST = {
    fotosCss: fotosCss, urlsCss: urlsCss, cambiaUrl: cambiaUrl, clonado: clonado, sumar: sumar, textoNuevo: textoNuevo,
    fijo: !!FIJOS[DIS], LETRAS: LETRAS, cargar: cargar, color: color, letra: letra, letras: letras, textos: textos, ponerTexto: ponerTexto,
    textoDe: function(n){ prepararTextos(); return porNodo.get(n); },
    cambios: function(){ return (nodos || []).filter(function(x){ return x.t !== undefined && x.t !== null && x.t !== x.o; }).map(function(x){ return { o: x.o, n: x.n, t: x.t }; }); },
    repasar: function(){ var e = window.IDB_ESTILO || {}; elementos(); letra(e.letra); letras(e.ft, e.fx); }
  };

  if(E.color) color(E.color);
  if(E.ft || E.fx) cargar([E.ft, E.fx].filter(Boolean));
  document.addEventListener("DOMContentLoaded", function(){
    var e = window.IDB_ESTILO || {}; if(!e.color && !e.letra && !e.lc && !e.ft && !e.fx){ letra(""); return; }
    if(e.color) color(e.color);   // ahora también los estilos que vienen dentro de la página
    elementos(); letras(e.ft, e.fx); letra(e.letra);
    // Adornos que el diseño dibuja un poco después, y títulos al abrir el sobre
    setTimeout(elementos, 1200); addEventListener("load", caber); document.addEventListener("click", function(){ setTimeout(caber, 60); setTimeout(caber, 1600); }, { once: true });
  });
})();
