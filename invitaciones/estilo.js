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
    var f = function(r, g, b){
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
    }; f.p = P; return f;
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
  // Lo que va alternado (una tabla para un lado y la otra para el otro) se cuenta solo con lo que se ve: al quitar una, las demás se vuelven a intercalar
  var CUENTAN = window.CSS && CSS.supports && CSS.supports("selector(:nth-child(2n of :where(li:not(.idb-fuera))))");
  function intercalar(){
    if(!CUENTAN) return;
    function va(l){ [].forEach.call(l, function(r){
      if(r.cssRules && !r.selectorText){ va(r.cssRules); return; } var a = r.selectorText, b; if(!a || a.indexOf("-child") < 0 && a.indexOf("-of-type") < 0 || a.indexOf(" of ") > 0) return;
      b = a.replace(/([\w.-]*):nth-child\((even|odd|2n(?:\s*\+\s*[01])?)\)/g, function(m, e, n){ return /last|galer|\bm$/.test(e) ? m : e + ":nth-child(" + n + " of :where(:not(.idb-fuera)))"; })
        .replace(/\bli([\w.-]*):nth-of-type\((even|odd|2n(?:\s*\+\s*[01])?)\)/g, "li$1:nth-child($2 of :where(li:not(.idb-fuera)))")
        .replace(/\bli([\w.-]*):first-child/g, "li$1:nth-child(1 of :where(li:not(.idb-fuera)))").replace(/\bli([\w.-]*):last-child/g, "li$1:nth-last-child(1 of :where(li:not(.idb-fuera)))");
      if(b !== a && a.indexOf(":last-child:nth") < 0) try { r.selectorText = b; } catch(_){}
    }); }
    [].forEach.call(document.styleSheets, function(s){ try { if(s.ownerNode && s.ownerNode.tagName === "STYLE") va(s.cssRules); } catch(_){} });
  }
  document.addEventListener("DOMContentLoaded", intercalar);
  // Fotos de fondo cambiadas (fotos.js): se escriben junto con el color
  var FOT = {};
  function escribirHojas(){ hojas.forEach(function(h){ var t = tono ? pintar(h.t, tono) : h.ini, u; for(u in FOT) t = t.split(u).join(FOT[u]); if(h.el.textContent !== t) h.el.textContent = t; }); if(document.readyState !== "loading") intercalar(); }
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
  // El botón del sobre también toma el tono elegido (en algunos diseños es dorado), con su letra siempre legible
  function botonAlTono(hex){
    var id = "idb-boton", s = document.getElementById(id), b = document.getElementById("abrir"); if(s) s.remove(); if(!hex || !b || b.tagName !== "BUTTON" || !b.textContent.trim() || SELLOS[DIS]) return;
    var p = aLch.apply(null, deHex(hex)), c = dosD(aRgb(Math.max(.36, Math.min(.56, p[0])), p[1], p[2])); s = document.createElement("style"); s.id = id; s.className = "idb-css";
    s.textContent = "#abrir{background:" + c + "!important;border-color:" + c + "!important;color:#fff!important;-webkit-text-fill-color:#fff!important;box-shadow:0 10px 26px " + c + "55!important}"; document.head.appendChild(s);
  }
  function color(hex){ if(window.IDB_CABE) window.IDB_CABE.soltar();
    if(FIJOS[DIS] || !elems) return; botonAlTono(/^#[0-9a-f]{6}$/i.test(hex || "") ? hex : ""); if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", function(){ botonAlTono(tono ? hex : ""); });
    tono = /^#[0-9a-f]{6}$/i.test(hex || "") ? hacerTono(hex) : null;
    window.IDB_TONO = tono; clearTimeout(color.t); color.t = setTimeout(function(){ if(window.IDB_PINTA) window.IDB_PINTA(); }, 150);   // lo que el diseño dibuja aparte (el mar)
    guardarHojas();
    escribirHojas(); if(document.readyState !== "loading") ramos();
    if(tono) window.IDB_HEX = function(s){ return pintar(s, tono); };
    if(document.readyState !== "loading") elementos();
  }
  function elementos(){
    if(!elems || FIJOS[DIS]) return;
    if(!tono && !elementos.uso) return; elementos.uso = 1;
    document.querySelectorAll("[style],[fill],[stroke],[stop-color],[flood-color]").forEach(function(el){
      if(el.closest(".idb-ui, .idb-panel, .idb-barra, .idb-ic")) return;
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
  function poner(e, c, svg){ if(e.matches("a.idb-lee")){ var q = e.closest(".idb-nueva"); q = q && q.querySelector("p.idb-linea"); if(q) e.style.setProperty("--idb-k", getComputedStyle(q).color); return; }   // botón de una sección nueva: siempre como su texto
    e.setAttribute("data-idb-letra", e.style.color || "1"); if(svg) e.style.setProperty("fill", c, "important"); else { e.style.setProperty("color", c, "important"); e.style.setProperty("-webkit-text-fill-color", c, "important"); } }
  function letra(hex){ if(window.IDB_CABE) window.IDB_CABE.soltar();
    var quitar = document.querySelectorAll("[data-idb-letra]");
    quitar.forEach(function(e){ var v = e.getAttribute("data-idb-letra"); e.style.removeProperty("color"); e.style.removeProperty("-webkit-text-fill-color"); e.style.removeProperty("fill"); e.style.removeProperty("font-weight"); if(v !== "1") e.style.setProperty("color", v); e.removeAttribute("data-idb-letra"); });
    if(quitar.length) elementos();
    var bien = /^#[0-9a-f]{6}$/i, lc = (window.IDB_ESTILO || {}).lc || ""; hex = bien.test(hex || "") ? hex : ""; lc = bien.test(lc) ? lc : "";
    function par(h){ var p = aLch.apply(null, deHex(h)); return { o: dosD(aRgb(Math.min(p[0], .52), p[1], p[2])), c: dosD(aRgb(Math.max(p[0], .94), Math.min(p[1], .05), p[2])) }; }
    var P = hex && par(hex), Q = lc && par(lc);
    conLetra().map(function(e){
      var chica = esChica(e), cs = getComputedStyle(e), svg = e.namespaceURI !== "http://www.w3.org/1999/xhtml", m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(svg ? cs.fill : cs.color);
      var oro = !svg && (/text/.test(cs.webkitBackgroundClip || cs.backgroundClip || "") || (m && m[4] === "0")), l = m && !oro ? aLch(+m[1], +m[2], +m[3]) : null, usa = chica && Q ? Q : P;
      if(usa){
        var luz = l ? l[0] : oro && DIS === "isabela-y-rodrigo" ? 1 : .4, v;   // De gala: sus letras doradas van sobre fondo oscuro
        // La "y" o "&" de en medio va igual que los nombres; y lo dorado sobre fondo claro no se aclara (se perdería)
        if(!svg && /^\s*(&|y|e)\s*$/i.test(e.textContent)){ v = e.previousElementSibling && e.previousElementSibling.textContent.trim() ? e.previousElementSibling : e.parentElement; v = luzDe(v); if(v && !oro) luz = v[0]; }
        else if(l && luz > .66 && luz < .88 && l[1] > .05 && claraLa(e)) luz = .4;
        return [e, luz > .66 ? usa.c : usa.o, svg, chica];
      }
      // Sin elegir color: que las pequeñas siempre se alcancen a leer
      if(chica && l && l[0] > .5 && l[0] < .9 && claraLa(e)) return [e, dosD(aRgb(.5, l[1] * 1.1, l[2])), svg, true];
      return null;
    }).forEach(function(x){ if(!x) return; poner(x[0], x[1], x[2]); if(x[3] && +getComputedStyle(x[0]).fontWeight < 500) x[0].style.fontWeight = "500"; });
    iconosBoton();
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
  function letras(ft, fx){ if(window.IDB_CABE) window.IDB_CABE.soltar();
    ft = ficha(ft) ? ft : ""; fx = ficha(fx) ? fx : "";
    if(!ft && !fx && !hoja) return;
    clasificar(); cargar([ft, fx]);
    if(!hoja){ hoja = document.createElement("style"); hoja.className = "idb-css"; document.head.appendChild(hoja); }
    function regla(c, n){ var f = ficha(n); return "." + c + "{font-family:'" + f[0] + "'," + f[2] + "!important" + (f[4] ? ";text-transform:none!important;letter-spacing:0!important;font-style:normal!important;font-weight:400!important" : "") + "}"; }
    hoja.textContent = (ft ? regla("idb-t", ft) : "") + (fx ? regla("idb-x", fx) : "") + (fx && !ft ? ".inicial" + regla("idb-t", fx) : "");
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

  // ---------- Color del sello: no se quita, solo cambia de color ----------
  // [qué es el sello en cada diseño, su color, qué tan claro es (0 a 1)]
  var SELLOS = { "mariana-y-diego": ["#sobre svg.monograma", "#f3c6d0", .95], "paulina-y-adrian": ["#sobre svg.monograma", "#8e4a5c", .38], "valeria-y-emiliano": ["svg.sello", "#c9a050", .64], "renata-y-emilio": ["svg.lacre", "#8a4420", .36], "julia-y-matias": ["#sello", "#1f5c40", .28],
    "ximena-y-joaquin": ["svg.sello-svg", "#c39a4e", .6], "itzel-y-santiago": ["#abrir", "#5b9880", .55], "regina-y-tomas": ["svg.sello-svg", "#c39a4e", .6], "sofia-y-mateo": ["svg.sello-svg", "#8fae85", .6], "isabela-y-rodrigo": ["#puertas svg.mono", "#d9b56a", .75], "lucia-y-andres": ["svg.corona", "#b8924a", .6],
    "fernanda-y-patricio": ["#abrir", "#2f6b48", .34], "elena-y-nicolas": ["#abrir svg.monograma", "#b85c28", .45], "natalia-y-gabriel": [".sello-nav", "#a51f28", .28] };
  var selFil = typeof WeakMap === "function" ? new WeakMap() : null;
  function sello(hex){
    var d = SELLOS[DIS], bien = /^#[0-9a-f]{6}$/i.test(hex || ""); if(!d || !selFil) return; var f = document.getElementById("idb-sello");
    if(bien){
      if(!f){ var c = document.createElement("div"); c.setAttribute("aria-hidden", "true"); c.className = "idb-ui"; c.style.cssText = "position:absolute;width:0;height:0;overflow:hidden"; c.innerHTML = '<svg width="0" height="0"><filter id="idb-sello" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table"/><feFuncG type="table"/><feFuncB type="table"/></feComponentTransfer></filter></svg>'; document.body.appendChild(c); f = document.getElementById("idb-sello"); }
      // De la sombra al brillo pasando por el color elegido, para que siga pareciendo cera
      var v = deHex(hex), m = d[2]; ["R", "G", "B"].forEach(function(n, i){ var t = [], k, x; for(k = 0; k <= 20; k++){ x = k / 20; t.push(((x <= m ? v[i] * (.22 + .78 * x / m) : v[i] + (255 - v[i]) * .82 * (x - m) / (1 - m)) / 255).toFixed(3)); } f.querySelector("feFunc" + n).setAttribute("tableValues", t.join(" ")); });
    }
    document.querySelectorAll(d[0]).forEach(function(e){
      if(!selFil.has(e)){ if(!bien) return; var b = getComputedStyle(e).filter; selFil.set(e, b && b !== "none" ? b : ""); }
      if(bien) e.style.setProperty("filter", ("url(#idb-sello) " + selFil.get(e)).trim(), "important"); else e.style.removeProperty("filter");
    });
  }
  function enSello(e){ var d = SELLOS[DIS]; if(!d || !e || !e.closest) return false; var b = e.closest("button"); return !!(e.closest(d[0]) || b && b.querySelector(d[0])); }

  // Las letras del sello, sin repetir las que solo son su sombra
  function letrasSello(){
    var d = SELLOS[DIS], r = [], v = !d ? null : [].filter.call(document.querySelectorAll(d[0]), function(e){ return e.closest("#sobre,#entrada,#puertas,#puerta") && e.getClientRects().length; })[0]; if(!v) return r; prepararTextos();
    var w = document.createTreeWalker(v, NodeFilter.SHOW_TEXT), n; while((n = w.nextNode())) if(porNodo.get(n)) r.push(porNodo.get(n));
    var m = r.length / 2; if(r.length > 3 && m % 1 === 0 && r.slice(0, m).every(function(x, i){ return x.o === r[i + m].o; })) r = r.slice(0, m); return r;
  }
  // El dibujito de un botón ("Cómo llegar") siempre va del mismo color que sus letras
  function iconosBoton(){
    document.querySelectorAll("section a svg,section button svg,main a svg").forEach(function(s){
      var b = s.closest("a,button"), q = s.getBoundingClientRect(), p, c; if(!b || s.parentElement.closest("svg") || !b.textContent.trim() || q.width > 40 || b.closest(".idb-ui")) return;
      p = [].filter.call(b.querySelectorAll("*"), function(e){ return !e.closest("svg") && [].some.call(e.childNodes, function(n){ return n.nodeType === 3 && n.nodeValue.trim(); }); })[0] || b; c = getComputedStyle(p).webkitTextFillColor || getComputedStyle(p).color; if(!c || /, 0\)$/.test(c)) return;
      s.style.setProperty("color", "inherit", "important"); if(getComputedStyle(s).color === c) c = "currentColor";   // así también cambia junto con la letra al pasar el dedo
      [s].concat([].slice.call(s.querySelectorAll("*"))).forEach(function(e){ if(e.closest("defs")) return; e.style.removeProperty("stroke"); e.style.removeProperty("fill"); var k = getComputedStyle(e); if(k.stroke !== "none") e.style.setProperty("stroke", c, "important"); if(k.fill !== "none" && !/, 0\)$/.test(k.fill) && (e !== s || k.stroke === "none")) e.style.setProperty("fill", c, "important"); });
    });
  }

  // ---------- Dorado floral: los arreglos de flores también toman el tono ----------
  var RAMOS = DIS === "valeria-y-emiliano", hechas = {}, turno = 0;
  function ramos(){
    if(!RAMOS) return; var t = tono, yo = ++turno, l = [].slice.call(document.querySelectorAll("img.ramo")); if(!t && !ramos.uso) return; ramos.uso = 1;
    l.forEach(function(i){ if(!i.idbRamo) i.idbRamo = i.getAttribute("src") || i.getAttribute("data-src"); });
    if(!t){ l.forEach(function(i){ i.src = i.idbRamo; i.classList.remove("idb-ramo"); }); return; }
    var us = l.map(function(i){ return i.idbRamo; }).filter(function(u, i, a){ return a.indexOf(u) === i; });
    us.forEach(function(u){
      var g = hechas[u]; if(!g){ g = hechas[u] = new Image(); g.src = u; }
      (g.complete && g.naturalWidth ? Promise.resolve() : new Promise(function(ok, no){ g.addEventListener("load", ok); g.addEventListener("error", no); })).then(function(){
        if(yo !== turno) return; var m = Math.min(1, 640 / Math.max(g.naturalWidth, g.naturalHeight)), c = document.createElement("canvas"), x, d, p, i, k, v, memo = {}; c.width = Math.round(g.naturalWidth * m); c.height = Math.round(g.naturalHeight * m); x = c.getContext("2d"); x.drawImage(g, 0, 0, c.width, c.height); d = x.getImageData(0, 0, c.width, c.height); p = d.data;
        for(i = 0; i < p.length; i += 4){ if(!p[i + 3]) continue; k = (p[i] >> 2) << 12 | (p[i + 1] >> 2) << 6 | p[i + 2] >> 2; v = memo[k]; if(v === undefined) v = memo[k] = tinte(t, p[i], p[i + 1], p[i + 2]); p[i] = v[0]; p[i + 1] = v[1]; p[i + 2] = v[2]; }
        x.putImageData(d, 0, 0); c.toBlob(function(b){ if(!b || yo !== turno) return; var n = URL.createObjectURL(b); l.forEach(function(i){ if(i.idbRamo === u){ i.src = n; i.classList.add("idb-ramo"); } }); });
      }).catch(function(){ l.forEach(function(i){ if(i.idbRamo === u) i.classList.add("idb-ramo"); }); });
    });
  }
  // Conserva la luz y la sombra de cada pétalo y hoja; el color es el elegido
  function tinte(t, r, g, b){ var a = aLch(r, g, b), h = t.p, C = Math.min(.17, h.C * (.35 + a[1] * 5)) * (a[0] > .9 ? .45 : 1); return aRgb(a[0], C, h.H); }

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
  // Las iniciales del sello están dibujadas varias veces (sombra, letra de enfrente, el sello de adentro): cambian juntas
  function gemelos(x){
    function sello(y){ return y.o.length === 1 && y.nodo.parentElement && !!y.nodo.parentElement.closest("svg,.sello,.mono,.monograma,.corona"); }
    if(!nodos || !sello(x)) return []; var l = nodos.filter(function(y){ return y.o === x.o && sello(y); }), i = l.indexOf(x), dos = false;
    if(i < 0) return []; try { var D = JSON.parse(document.getElementById("datos-cliente").textContent).datos; dos = x.o !== "&" && D.novia[0].toUpperCase() === D.novio[0].toUpperCase(); } catch(_){}
    return l.filter(function(y, k){ return y !== x && (!dos || (k - i) % 2 === 0); });   // Ana y Andrés: cada A con las suyas
  }
  function ponerTexto(x, t){ pon1(x, t); gemelos(x).forEach(function(y){ pon1(y, t); }); }
  function pon1(x, t){ x.t = t; x.nodo.nodeValue = t === undefined || t === null ? x.crudo : x.crudo.replace(/^(\s*)[\s\S]*?(\s*)$/, function(m, a, b){ return a + (t || (x.n ? "" : "\u200b")) + b; }); }
  function textos(l){ prepararTextos(); (l || []).forEach(function(c){ var x = nodos.filter(function(y){ return y.o === c.o && y.n === c.n; })[0]; if(x) pon1(x, c.t); });
    nodos.forEach(function(x){ if(x.t !== undefined && x.t !== null) gemelos(x).forEach(function(y){ if(y.t === undefined) pon1(y, x.t); }); }); }

  // ---------- Para las secciones copiadas o nuevas (secciones.js) ----------
  function clonado(e, c){   // la copia recuerda los colores y tamaños originales
    var a = [e].concat([].slice.call(e.querySelectorAll("*"))), b = [c].concat([].slice.call(c.querySelectorAll("*")));
    a.forEach(function(x, i){ if(elems && elems.get(x)) elems.set(b[i], elems.get(x)); if(medidas && medidas.get(x)) medidas.set(b[i], medidas.get(x)); });
  }
  function sumar(n){ prepararTextos(); if(n.parentElement.closest(FUERA)) return; var o = n.nodeValue.replace(/\s+/g, " ").trim(); if(o) porNodo.set(n, { nodo: n, o: o, n: 0, crudo: n.nodeValue }); }
  function textoNuevo(e){ if(!clases) return; e.classList.add("idb-x"); medidas.set(e, { px: parseFloat(getComputedStyle(e).fontSize), ini: e.style.fontSize }); }

  window.IDB_EST = {
    fotosCss: fotosCss, urlsCss: urlsCss, cambiaUrl: cambiaUrl, clonado: clonado, sumar: sumar, textoNuevo: textoNuevo,
    sello: sello, enSello: enSello, selloDe: function(){ return SELLOS[DIS] ? SELLOS[DIS][1] : ""; },
    selloSel: function(){ return SELLOS[DIS] && SELLOS[DIS][0]; }, letrasSello: letrasSello, fijo: !!FIJOS[DIS], LETRAS: LETRAS, cargar: cargar, color: color, letra: letra, letras: letras, textos: textos, ponerTexto: ponerTexto,
    vacios: function(){ return (nodos || []).filter(function(x){ return x.t === ""; }).map(function(x){ return x.nodo; }); },
    textoDe: function(n){ prepararTextos(); return porNodo.get(n); },
    cambios: function(){ return (nodos || []).filter(function(x){ return x.t !== undefined && x.t !== null && x.t !== x.o; }).map(function(x){ return { o: x.o, n: x.n, t: x.t }; }); },
    repasar: function(){ var e = window.IDB_ESTILO || {}; elementos(); letra(e.letra); letras(e.ft, e.fx); }
  };

  // Mientras se pintan las flores no se asoma el color de antes
  if(RAMOS && E.color){ var tapa = document.createElement("style"); tapa.className = "idb-css"; tapa.textContent = "img.ramo:not(.idb-ramo){visibility:hidden}img.ramo.idb-ramo{filter:drop-shadow(0 6px 10px rgba(60,40,40,.14))!important}"; document.head.appendChild(tapa); setTimeout(function(){ tapa.textContent = "img.ramo.idb-ramo{filter:drop-shadow(0 6px 10px rgba(60,40,40,.14))!important}"; }, 5000); }
  else if(RAMOS){ var sinF = document.createElement("style"); sinF.className = "idb-css"; sinF.textContent = "img.ramo.idb-ramo{filter:drop-shadow(0 6px 10px rgba(60,40,40,.14))!important}"; document.head.appendChild(sinF); }
  if(E.color) color(E.color);
  if(E.ft || E.fx) cargar([E.ft, E.fx].filter(Boolean));
  document.addEventListener("DOMContentLoaded", function(){
    var e = window.IDB_ESTILO || {}; if(e.sello) sello(e.sello); if(!e.color && !e.letra && !e.lc && !e.ft && !e.fx){ letra(""); return; }
    if(e.color) color(e.color);   // ahora también los estilos que vienen dentro de la página
    elementos(); letras(e.ft, e.fx); letra(e.letra);
    // Adornos que el diseño dibuja un poco después, y títulos al abrir el sobre
    setTimeout(elementos, 1200); addEventListener("load", caber); document.addEventListener("click", function(){ setTimeout(caber, 60); setTimeout(caber, 1600); }, { once: true });
  });
})();
