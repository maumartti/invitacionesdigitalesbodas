/* Secciones que la pareja quita, duplica o agrega después de pagar. Usa a estilo.js (IDB_EST); el panel vive en editor.js.
   También las cambian de lugar.
   Se guarda: { o: [claves en su orden, solo si movieron alguna], q: [claves quitadas], f: [partes quitadas: clave~lugar], d: {clave~lugar: dibujo}, p: [ {id, de, tras, t:[textos]} ] (tarjetas agregadas), mas: [ {id, tras, de, t:[textos]} | {id, tras, m, tit, txt, bt, url} ] }  (en orden de la página)
   Todo texto se escribe con textContent: nunca entra HTML de la pareja. */
(function(){
  var X = window.IDB_EST; if(!X) return;
  var B = [], sig = 1, movido = false, QUITA = /^(aparece|reveal|visible|visto|vis|on|in|ver|idb-.*)$/;
  function cada(l, f){ Array.prototype.forEach.call(l, f); }
  function clase(e){ return Array.prototype.filter.call(e.classList, function(c){ return !QUITA.test(c); }).join("."); }

  // ---------- Reconocer las secciones del diseño (se llama antes de llenar los datos) ----------
  function hijos(){
    var r = [], main = document.querySelector("body > main");
    cada(document.body.children, function(e){ if(e === main) cada(main.children, function(x){ r.push(x); }); else r.push(e); });
    return r;
  }
  function esBloque(e){
    if(e.id === "lightbox" || e.closest(".idb-ui")) return false;
    if(e.tagName === "SECTION") return true;
    if(e.parentElement.classList.contains("col")) return /^(DIV|P)$/.test(e.tagName) && !e.matches("header,script");
    return e.tagName === "DIV" && e.classList.contains("banda");
  }
  function marcar(){
    var cuenta = {}, l = hijos().filter(esBloque), nuevos = [], pre = B.length ? "x:" : "";
    for(var i = 0; i < l.length; i++){
      var e = l[i]; if(B.some(function(b){ return b.els.indexOf(e) >= 0; })) continue;
      var k = pre + (e.id ? "#" + e.id : e.tagName.toLowerCase() + "." + clase(e)); cuenta[k] = (cuenta[k] || 0) + 1; if(cuenta[k] > 1 || !e.id) k += ":" + cuenta[k];
      var els = [e];
      if(e.tagName === "P" && e.classList.contains("titulo") && l[i + 1] && !l[i + 1].classList.contains("titulo") && !l[i + 1].id && l[i + 1] === e.nextElementSibling) els.push(l[++i]);   // título suelto + su contenido
      nuevos.push({ k: k, els: els });
    }
    B = B.concat(nuevos); ordenar();
  }
  function ordenar(){ B = B.filter(function(b){ return b.els[0].isConnected; }); B.sort(function(a, b){ return a.els[0] === b.els[0] ? 0 : a.els[0].compareDocumentPosition(b.els[0]) & 4 ? -1 : 1; }); }

  // ---------- Cambiar de lugar ----------
  // Cada sección ocupa el lugar de otra; lo que hay entre ellas (avisos, visor de fotos…) no se mueve
  function acomodar(nuevo){
    ordenar(); var viejo = B.slice(), marca = viejo.map(function(b){ var c = document.createComment(""); b.els[0].parentNode.insertBefore(c, b.els[0]); return c; });
    nuevo.forEach(function(b, i){ if(b !== viejo[i]) b.els.forEach(function(e){ marca[i].parentNode.insertBefore(e, marca[i]); }); marca[i].remove(); });
    B = nuevo;
  }
  // l: las secciones que se ven, en su orden nuevo. Las que no se ven se quedan donde estaban
  function reordenar(l){
    ordenar(); var i = 0; movido = true;
    acomodar(B.map(function(b){ return l.indexOf(b) >= 0 ? l[i++] : b; }));
  }
  function segunClaves(o){
    var r = [], sueltas = {}, ant = "";
    B.forEach(function(b){ if(o.indexOf(b.k) >= 0) ant = b.k; else (sueltas[ant] = sueltas[ant] || []).push(b); });
    r = r.concat(sueltas[""] || []);
    o.forEach(function(k, i){ var b = porClave(k); if(!b || o.indexOf(k) !== i) return; r.push(b); r = r.concat(sueltas[k] || []); });
    return r;
  }

  // ---------- Lo que se sabe de cada una ----------
  function busca(b, s){ for(var i = 0; i < b.els.length; i++){ var e = b.els[i]; if(e.matches(s)) return e; e = e.querySelector(s); if(e) return e; } return null; }
  function visible(b){ return !b.q && b.els.some(function(e){ return e.getClientRects().length > 0 && e.offsetHeight > 0; }); }
  function limpio(t){ t = (t || "").replace(/\s+/g, " ").trim(); return t.length > 44 ? t.slice(0, 42).trim() + "…" : t; }
  function titulo(b){ return busca(b, "h2,.titulo"); }
  function nombre(b){
    if(b.dato && b.dato.tit !== undefined) return limpio(b.dato.tit || b.dato.txt) || "Sección nueva";
    if(b.k === "video") return "Video";
    if(busca(b, "#d,#cuenta,.cuenta,.contador") && !busca(b, "form")) return "Cuenta regresiva";
    var h = titulo(b), t = h && limpio(h.textContent); if(t) return t;
    var w = b.els[0].innerText; t = limpio(w && w.split("\n").filter(function(x){ return x.trim().length > 2; })[0]); if(t) return t;
    return busca(b, "img") ? "Foto" : "Adorno";
  }
  // La confirmación, la cuenta regresiva y lo que trae un formulario solo puede existir una vez
  function duplicable(b){ return !busca(b, "form,input,select,textarea,#d,#h,#cuenta,.cuenta,.contador,iframe,audio,video"); }

  // ---------- Copias ----------
  function letras(raices){
    var r = [];
    raices.forEach(function(e){ var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), n; while((n = w.nextNode())) if(n.nodeValue.trim() && !n.parentElement.closest("script,style")) r.push(n); });
    return r;
  }
  function clonar(e){
    var c = e.cloneNode(true); X.clonado(e, c);
    [c].concat(Array.prototype.slice.call(c.querySelectorAll("*"))).forEach(function(x){ x.classList.remove("reveal", "aparece", "idb-toca", "idb-sel", "idb-lleva", "idb-caja", "idb-contexto", "idb-enbloque", "idb-ensello"); });
    c.classList.add("idb-mas"); return c;
  }
  // ---------- Partes sueltas (una tarjeta, un regalo, un texto): cada una tiene su lugar fijo ----------
  var lugar = new WeakMap();
  function va(e, c){ lugar.set(e, c); cada(e.children, function(h, i){ va(h, c + "." + i); }); }
  function numerar(b){ b.els.forEach(function(e, i){ if(!lugar.has(e)) va(e, b.k + "~" + i); }); }
  // Lo que no es una sección (portada, sobre, final): también se le pueden quitar cosas
  var Z = [];
  function zonas(){
    Z = []; hijos().forEach(function(e){
      if(e.matches("script,style,svg,nav,link,audio,template,noscript,main,.creditos,#musica,.musica,#lightbox,#toast") || /(^|\s)idb-/.test(e.getAttribute("class") || "") || de(e)) return;
      var k = "z:" + (e.id ? "#" + e.id : e.tagName.toLowerCase() + "." + clase(e)); if(!/^[\w:#.\- ]+$/.test(k)) return; Z.push({ k: k, els: [e], zona: true }); numerar(Z[Z.length - 1]);
    });
  }
  function de(e){ return B.filter(function(b){ return b.els.some(function(x){ return x.contains(e); }); })[0]; }
  function todos(els){ var r = []; els.forEach(function(e){ r.push(e); cada(e.querySelectorAll("*"), function(x){ r.push(x); }); }); return r; }
  // El sobre y su sello no se quitan ni se cambian por otro dibujo: ahí solo se cambian los textos, la foto de fondo y el color del sello
  function tapa(e){ return !!e.closest("#sobre,#entrada,#puertas,#puerta,#botella"); }
  function fijo(e){ return tapa(e) && (/^(svg|img)$/i.test(e.tagName) || !!e.closest("svg") || X.enSello(e) || !!e.querySelector("svg,img,button") || !lugar.has(e) || !e.textContent.trim() && !/idb-toca/.test(e.getAttribute("class") || "")); }
  function sacar(e){ if(!lugar.has(e) || fijo(e)) return false; e.classList.add("idb-fuera"); obliga(e, false); alFinal(e); return true; }
  // En una lista que alterna izquierda y derecha, lo quitado se va hasta abajo para que lo demás siga alternando
  function alFinal(e){
    var c = clase(e).split(".")[0], p = e.parentElement, u; if(!c || e.idbHueco || !/^(DIV|LI|ARTICLE)$/.test(e.tagName) || e.querySelector("[id],input")) return;
    var h = Array.prototype.filter.call(p.children, function(x){ return x.classList.contains(c); }); u = h[h.length - 1]; if(h.length < 2 || u === e) return;
    e.idbHueco = document.createComment(""); p.insertBefore(e.idbHueco, e); p.insertBefore(e, u.nextSibling);
  }
  function meter(e){ if(e.idbHueco){ if(e.idbHueco.parentNode) e.idbHueco.parentNode.replaceChild(e, e.idbHueco); e.idbHueco = null; } e.classList.remove("idb-fuera"); obliga(e, true); }
  // Al quitar un texto también se van las rayitas que eran suyas (las que quedarían solas o juntas)
  function raya(x){
    if(!x || !x.tagName || !lugar.has(x) || x.textContent.trim() || x.matches("br,img,input,button,video,iframe,canvas") || x.querySelector("img,input,button,video,iframe,a")) return false;
    var q = x.getBoundingClientRect(); return x.tagName === "HR" || q.width <= 4 || q.height <= 4 || (q.width >= q.height * 2.2 && q.height <= 48);
  }
  function junto(e, d){ while((e = e[d])){ if(e.nodeType === 3 && e.nodeValue.trim()) return e; if(e.nodeType === 1 && !e.matches("br,script,style") && seVe(e) && !/absolute|fixed/.test(getComputedStyle(e).position)) return e; } return null; }
  function rayas(e){
    var a = junto(e, "previousSibling"), b = junto(e, "nextSibling"), ra = raya(a), rb = raya(b), r = [], t = e.matches("h1,h2,.titulo") || !!e.querySelector("h1,h2,.titulo");
    if(rb && (t || !a || ra)){ r.push(b); if(ra && !junto(b, "nextSibling")) r.push(a); } else if(ra && !b) r.push(a);
    return r;
  }
  // Un texto que dejaron en blanco: se esconde con todo y sus rayas
  function enBlanco(){
    X.vacios().forEach(function(n){
      var e = n.parentElement; if(!e || e.closest("svg,button")) return; function nada(x){ return !x.textContent.replace(/\u200b/g, "").trim() && !x.querySelector("svg,img,input,select,textarea,video,iframe,button"); }
      if(!nada(e) || !lugar.has(e) || lugarRaiz(e)) return; while(lugar.has(e.parentElement) && !lugarRaiz(e.parentElement) && nada(e.parentElement)) e = e.parentElement; sacar(e);
    });
  }
  // Una pregunta quitada ya no es obligatoria (si no, no dejaría confirmar)
  function obliga(e, si){ [e].concat(Array.prototype.slice.call(e.querySelectorAll("*"))).forEach(function(x){ if(si){ if(x.idbReq){ x.required = true; x.idbReq = false; } } else if(x.required){ x.required = false; x.idbReq = true; } }); }
  // Lo que se repite dentro de una sección (tarjetas, regalos, hoteles, platos, fotos…)
  var JUNTOS = /(^|\s)(razones|hoteles|regalos|regalos-grid|opciones|galeria|padrinos|polaroids|carrusel)(\s|$)/, NO = /^(P|SPAN|B|I|BR|SMALL|STRONG|EM|H[1-6]|SCRIPT|STYLE|svg|use|LABEL|INPUT|TIME)$/;
  var CUENTA = "#d,#h,#m,#s,#cuenta,.cuenta,.contador";
  function seVe(e){ return e.getClientRects().length > 0 && !e.closest(".idb-fuera"); }
  function partes(b){
    var r = [];
    todos(b.els).forEach(function(c){
      if(c.closest("svg,button,form,.idb-fuera") || c.closest(CUENTA)) return;
      var fijo = JUNTOS.test(c.getAttribute("class") || ""), g = {}, quitadas = {};
      cada(c.children, function(h){ if(h.classList.contains("idb-fuera") && !NO.test(h.tagName) && lugar.has(h) && !h.matches("form") && (h.textContent.trim() || h.querySelector("img"))){ var k = h.tagName + "." + (clase(h).split(".")[0] || (h.querySelector("small,h3,h4") ? "col" : "")); quitadas[k] = (quitadas[k] || 0) + 1; } });   // si quitaron su compañera, la que queda sigue siendo tarjeta
      cada(c.children, function(h){ if(NO.test(h.tagName) || !lugar.has(h) || !h.getClientRects().length || h.matches("form," + CUENTA) || h.querySelector("form," + CUENTA) || /absolute|fixed/.test(getComputedStyle(h).position) || !(h.textContent.trim() || h.querySelector("img"))) return; var k = fijo ? h.tagName : h.tagName + "." + (clase(h).split(".")[0] || (h.querySelector("small,h3,h4") ? "col" : "")); (g[k] = g[k] || []).push(h); });
      Object.keys(g).forEach(function(k){ if(g[k].length + (quitadas[k] || 0) < 2 && !fijo || /^DIV\.$/.test(k)) return; g[k].forEach(function(h, i){ if(h.offsetWidth >= 50 && h.offsetHeight >= 28 && !(titulo(b) && h.contains(titulo(b)))){ r.push(h); h.idbUltima = !/\.col$/.test(k) && i === g[k].length - 1; } }); });
    });
    // Si una parte está dentro de otra, manda la de afuera (salvo que adentro haya varias)
    r = r.filter(function(e){ return !r.some(function(o){ return o !== e && o.contains(e) && r.filter(function(h){ return o.contains(h); }).length < 3; }); });
    // Si adentro hay varias tarjetas (papás de la novia y del novio), cada una lleva lo suyo y no hay uno que borre todas
    return r.filter(function(e){ return r.filter(function(h){ return h !== e && e.contains(h); }).length < 2; });
  }
  function enLinea(e){ return /^(inline|contents|ruby)$/.test(getComputedStyle(e).display); }
  function suelto(e){ for(var i = 0; e && i < 3 && !lugarRaiz(e); i++, e = e.parentElement) if(/absolute|fixed/.test(getComputedStyle(e).position)) return true; return false; }
  function lugarRaiz(e){ return B.concat(Z).some(function(b){ return b.els.indexOf(e) >= 0; }); }
  // ¿Queda algo que ver aquí? (los adornos de fondo no cuentan)
  function vacio(e){
    if(!seVe(e)) return true; var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), n;
    while((n = w.nextNode())) if(n.nodeValue.replace(/[\s\u200b]+/g, "") && seVe(n.parentElement) && !n.parentElement.closest("script,style,.idb-ui")) return false;
    return !Array.prototype.some.call(e.querySelectorAll("svg,img,input,select,textarea,video,iframe,button"), function(x){ return seVe(x) && !x.parentElement.closest("svg") && !suelto(x); });
  }
  // TODO lo que se puede quitar de una sección: { els, t: caja | texto | dibujo | foto | numero | campo }
  // ¿hay en c otro texto a la vista, además de e?
  function quedaMas(c, e){ var w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), n; while((n = w.nextNode())) if(n.nodeValue.trim() && !e.contains(n) && !n.parentElement.closest(".idb-fuera")) return true; return false; }
  function cosas(b){
    var r = [], cajas = b.zona ? [] : partes(b), hechos = new Set(cajas), raiz = b.els;
    function raizDe(e){ return raiz.indexOf(e) >= 0; }
    function sube(e){ var p; while((p = e.parentElement) && !raizDe(p) && !raizDe(e) && !hechos.has(p) && lugar.has(p) && Array.prototype.every.call(p.childNodes, function(x){ return x === e || x.nodeType === 8 || (x.nodeType === 3 && !x.nodeValue.trim()) || (x.nodeType === 1 && (!seVe(x) || (!x.textContent.trim() && !x.matches("svg,img,input,button") && !x.querySelector("svg,img,input,button")))); })) e = p; return e; }
    function va(e, t){ if(!e || !lugar.has(e) || (raizDe(e) && !(b.els.length > 1 && e === b.els[0])) || hechos.has(e)) return; hechos.add(e); r.push({ els: [e], t: t }); }
    cajas.forEach(function(e){ r.push({ els: [e], t: "caja", otra: e.idbUltima && !e.closest(".galeria,.carrusel,.polaroids,#carrusel") && !!e.textContent.trim() }); });
    // Cuenta regresiva: un solo tache para toda, con su letrero ("Faltan", "Cuenta regresiva")
    var num = ["d", "h", "m", "s"].map(function(i){ return document.getElementById(i); }).filter(function(e){ return e && seVe(e) && raiz.some(function(x){ return x.contains(e); }); }), celdas = [];
    if(num.length){
      var cu = num[0]; while(cu.parentElement && !num.every(function(o){ return cu.contains(o); })) cu = cu.parentElement;
      while(cu.parentElement && !raizDe(cu) && !raizDe(cu.parentElement) && lugar.has(cu.parentElement) && cu.parentElement.children.length === 1) cu = cu.parentElement;
      var gc = raizDe(cu) || !lugar.has(cu) ? num.map(function(e){ while(e.parentElement && !num.some(function(o){ return o !== e && e.parentElement.contains(o); })) e = e.parentElement; return e; }) : [cu], CR = /falta|cuenta|cada segundo|^\s*hasta el/i, v1, k1, g0 = gc[0], g1 = gc[gc.length - 1], ht = !b.zona && titulo(b);
      ["previousElementSibling", "nextElementSibling"].forEach(function(d){ for(v1 = (d === "previousElementSibling" ? g0 : g1)[d], k1 = 0; v1 && k1 < 3; v1 = v1[d], k1++){ if(!v1.textContent.trim()) continue; if(v1.textContent.length > 60 || !CR.test(v1.textContent) || !lugar.has(v1)) break; gc.push(v1); } });
      if(ht && gc.indexOf(ht) < 0 && ht.textContent.length < 60 && CR.test(ht.textContent) && !gc.some(function(x){ return x.contains(ht); })) gc.push(ht);
      gc = gc.filter(function(x){ return lugar.has(x) && !raizDe(x); }); gc.forEach(function(x){ hechos.add(x); celdas.push(x); }); if(gc.length) r.push({ els: gc, t: "numero" });
    }
    // Un calendario es una sola cosa: un tache para todo el mes, no uno por día
    todos(raiz).forEach(function(e){ if(e.children.length < 28 || e.closest("svg") || !lugar.has(e) || raizDe(e) || !seVe(e) || Array.prototype.filter.call(e.children, function(x){ return /^\s*\d{1,2}\s*$/.test(x.textContent); }).length < 28) return; hechos.add(e); celdas.push(e); r.push({ els: [e], t: "numero" }); });
    // Confirmación: cada pregunta con su letrero
    todos(raiz).filter(function(e){ return e.matches("input,select,textarea") && e.type !== "hidden"; }).forEach(function(e){
      if(hechos.has(e)) return; hechos.add(e); var l = e.closest("label"), g = [e], p;
      if(e.type === "radio" || e.type === "checkbox"){ p = (l || e).parentElement; g = p.matches("form") || raizDe(p) || !lugar.has(p) ? [l || e] : [p]; if(hechos.has(g[0])) return; cada(g[0].querySelectorAll("input"), function(x){ hechos.add(x); }); var an = g[0].previousElementSibling; if(an && an.matches("label,p,.label,small,span") && !an.querySelector("input,select,textarea")) g.push(an); }
      else if(l) g = [l]; else { var et = e.id && document.querySelector("label[for='" + e.id + "']") || e.previousElementSibling; if(et && et.matches("label") && !et.querySelector("input,select,textarea")) g.push(et); }
      if(!seVe(g[0]) || !g.every(function(x){ return lugar.has(x); })) return; g.forEach(function(x){ hechos.add(x); }); r.push({ els: g, t: "campo" });
    });
    function cubierto(e){ return celdas.some(function(c){ return c.contains(e); }) || r.some(function(z){ return z.t === "campo" && z.els.some(function(x){ return x.contains(e); }); }); }
    // Cada texto y cada botón
    raiz.forEach(function(x){ [x].concat(Array.prototype.slice.call(x.querySelectorAll(".idb-toca"))).forEach(function(e){
      if(!e.classList.contains("idb-toca") || !seVe(e) || cubierto(e) || e.closest("svg,.idb-video video,a.flecha")) return;   // la flechita que parpadea para bajar casi no se ve: sin tache
      var q = e.closest("a,button") || e.closest("h1,h2,h3,h4,.titulo"); if(q && !raizDe(q) && lugar.has(q)) e = q; else while(enLinea(e) && !raizDe(e.parentElement)) e = e.parentElement;
      if(b.zona && e.matches("button") || fijo(e)) return; va(sube(e), "texto");
    }); });
    // Cada dibujo y cada foto
    if(!tapa(raiz[0])) todos(raiz).forEach(function(e){
      if(!lugar.has(e) || !seVe(e) || !(e.tagName === "svg" || e.tagName === "IMG" || (e.offsetWidth && /url\(/.test(e.style.backgroundImage || "") && !e.textContent.trim())) || e.parentElement.closest("svg") || cubierto(e) || e.closest("a.btn,a.boton,button,h1,h2,.idb-video video")) return;
      var q = e.getBoundingClientRect(), dib = e.tagName === "svg"; if(q.width < 15 || q.height < 12) return;
      if(suelto(e) && !cajas.some(function(c){ return c.contains(e); }) || dib && q.width > 420) return;   // adornos de fondo: se quitan tocándolos
      var a = sube(e); if(a === e && e.closest("a") && !e.closest("a").textContent.trim() && lugar.has(e.closest("a"))) a = e.closest("a");
      if(!cajas.some(function(c){ return c === a || (!c.textContent.trim() && c.contains(a)); })) va(a, dib ? "dibujo" : "foto");
    });
    // "Paola", "&" y "Andrés" en renglones separados son una sola cosa
    for(var ti = 1; ti < r.length - 1; ti++) if(r[ti].t === "texto" && r[ti - 1].t === "texto" && r[ti + 1].t === "texto" && /^\s*(&|y|e)\s*$/i.test(r[ti].els[0].textContent) && r[ti].els[0].parentElement === r[ti - 1].els[0].parentElement && r[ti].els[0].parentElement === r[ti + 1].els[0].parentElement){ r[ti - 1].els = r[ti - 1].els.concat(r[ti].els, r[ti + 1].els); r.splice(ti, 2); }
    // La "&" de adentro de los nombres, o un cuadro que ya solo tiene un texto, no llevan un segundo tache
    r = r.filter(function(z){ if(z.t !== "texto") return true; var e = z.els[0], s = e.textContent.trim(); return !r.some(function(o){ if(o === z || o.t !== "texto") return false; return o.els.some(function(c){ return c !== e && c.contains(e) && (/^(&|y|e)$/i.test(s) || !quedaMas(c, e)); }); }); });
    // En los cuadros a todo lo ancho cada renglón lleva su tache; en los chiquitos, uno por cuadro. Los dibujos y adornos se cambian o se quitan tocándolos
    r = r.filter(function(z){ return z.t !== "dibujo" && (!/texto|foto/.test(z.t) || !cajas.some(function(c){ return c !== z.els[0] && c.contains(z.els[0]) && !(z.t === "texto" && c.offsetWidth > innerWidth * .55 && quedaMas(c, z.els[0])); })) && !(z.t === "texto" && z.els[0].closest("form") && z.els[0].closest("button")); });
    return bloques(b, r);
  }
  // Cada renglón (letrero, título, frase, firma…) lleva su tache. Solo la fecha completa ("sáb", "10", "junio 2028") es una sola cosa.
  var FECHA = /^[\s·.,|\/-]*((lun|mar|mi[eé]|jue|vie|s[aá]b|dom)[a-z]*|(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[a-z]*|\d{1,4}|de|del|[\s·.,|\/-])+$/i;
  function clasede(b, z){ if(!b.zona) return "t"; var e = z.els[0], s = z.els.map(function(x){ return x.textContent; }).join(" ").trim(); return e.matches("a,button") ? "boton" : e.matches("h1") || e.closest("h1") || z.els.length > 1 ? "nombres" : FECHA.test(s) ? "fecha" : "t"; }
  function bloques(b, r){
    var L = r.slice().sort(function(x, y){ return x.els[0] === y.els[0] ? 0 : x.els[0].compareDocumentPosition(y.els[0]) & 4 ? -1 : 1; }), sale = [], u = null, uc = "";
    L.forEach(function(z){
      if(z.t !== "texto"){ u = null; sale.push(z); return; }
      if(b.zona && z.els[0].closest("footer,.creditos")) return;
      var c = clasede(b, z);
      if(u && b.zona && tapa(b.els[0]) && z.els[0].getBoundingClientRect().top - u.els[u.els.length - 1].getBoundingClientRect().bottom > 80) u = null;   // en el sobre, lo de arriba y lo de abajo van aparte
      if(u && c === uc && c === "fecha") u.els = u.els.concat(z.els.filter(function(e){ return !u.els.some(function(x){ return x.contains(e); }); }));
      else { u = z; uc = c; sale.push(z); }
    });
    if(!b.zona && sale.length === 1 && sale[0].t === "texto") sale[0].toda = true;   // es todo lo que hay: el tache quita la sección
    return sale;
  }
  // El adorno que hay donde tocaron (ramos, flores, conchas…)
  function adorno(x, y, b){
    var mejor = null, area = 1e9;
    todos(b.els).forEach(function(e){
      if(!lugar.has(e) || !(e.tagName === "svg" || e.tagName === "IMG") || e.closest("a,button") || e.parentElement.closest("svg") || !seVe(e)) return;
      var q = e.getBoundingClientRect(); if(q.width < 14 || Math.min(q.width, q.height) > 190 || q.width > 420 || x < q.left - 3 || x > q.right + 3 || y < q.top - 3 || y > q.bottom + 3 || q.width * q.height > area) return;
      if(e.tagName === "IMG" && !suelto(e)) return; if(e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return; mejor = e; area = q.width * q.height;
    }); return mejor;
  }

  // ---------- Dibujos cambiados ----------
  function medidaDe(I){ return Array.isArray(I[1]) ? I[1] : [I[1], I[1]]; }
  function dibujo(s, id){
    var I = (window.IDB_DIBUJOS || {})[id], v = s.querySelector(":scope > .idb-ic"); if(v) v.remove();
    cada(s.children, function(c){ c.classList.toggle("idb-ic0", !!I); }); s.style.overflow = ""; if(s.parentElement) s.parentElement.classList.remove("idb-sinraya"); if(!I){ s.removeAttribute("data-idb-ic"); return; }
    s.setAttribute("data-idb-ic", id); var n = document.createElementNS("http://www.w3.org/2000/svg", "svg"), vb = cuadro(s), m = medidaDe(I);
    n.setAttribute("class", "idb-ic"); n.setAttribute("viewBox", "0 0 " + m[0] + " " + m[1]); n.setAttribute("x", vb ? vb[0] : 0); n.setAttribute("y", vb ? vb[1] : 0); n.setAttribute("width", vb ? vb[2] : "100%"); n.setAttribute("height", vb ? vb[3] : "100%");
    n.innerHTML = I[2]; s.appendChild(n); tinta(s);   // trazos de dibujos.js, nunca de la pareja
  }
  function cuadro(s){ var v = (s.getAttribute("viewBox") || "").split(/[\s,]+/).map(Number); return v.length === 4 ? v : null; }
  // El dibujo nuevo toma el color y lo delgado del trazo que tenía el de antes
  function tinta(s){
    var n = s.querySelector(":scope > .idb-ic"); if(!n) return; var c = "", q = s.getBoundingClientRect(), vb = cuadro(s) || [0, 0, q.width || 100, q.height || 100], m = n.getAttribute("viewBox").split(" ").slice(2).map(Number), an = m[0] > m[1] * 2, px = an ? .9 : 1.15, u;
    function bien(v){ return v && v !== "none" && !/^url|, 0\)$|^rgb\(255, 255, 255\)/.test(v) ? v : ""; }
    [s].concat(Array.prototype.slice.call(s.querySelectorAll(".idb-ic0,.idb-ic0 *"))).some(function(e){ return (c = bien(getComputedStyle(e).stroke)); });
    if(!c) Array.prototype.some.call(s.querySelectorAll(".idb-ic0,.idb-ic0 *"), function(e){ return (c = bien(getComputedStyle(e).fill)); });
    c = c || getComputedStyle(s).color; var ancho = q.width || 48, alto = q.height || 48;
    // Un adorno largo donde había uno chiquito: se dibuja a todo su largo, en medio, y las rayitas de los lados se van
    if(an && cuadro(s) && ancho / alto < 2.2){
      u = vb[2] / ancho; ancho = Math.min(210, Math.max(120, (s.parentElement ? s.parentElement.offsetWidth : 210) - 20)); alto = ancho * m[1] / m[0]; s.style.overflow = "visible"; if(s.parentElement) s.parentElement.classList.add("idb-sinraya");
      n.setAttribute("width", ancho * u); n.setAttribute("height", alto * u); n.setAttribute("x", vb[0] + vb[2] / 2 - ancho * u / 2); n.setAttribute("y", vb[1] + vb[3] / 2 - alto * u / 2);
    }
    var grueso = px / Math.min(ancho / m[0], alto / m[1]);
    n.style.cssText = "display:inline;overflow:visible;fill:none;stroke-width:" + Math.min(grueso, m[1] / (an ? 20 : 30)).toFixed(3) + ";stroke-linecap:round;stroke-linejoin:round;stroke:" + c + ";color:" + c + ";--iz-b:" + (function(m){ return m && m[0] * .3 + m[1] * .59 + m[2] * .11 > 175 ? "#26304a" : "#fff"; })(c.match(/[\d.]+/g));
  }
  // ---------- El dibujo o las letras de en medio del sello ----------
  var MOTIVO = { "paulina-y-adrian": "use", "renata-y-emilio": "use", "julia-y-matias": "g[transform^='translate(60 60)']", "regina-y-tomas": "svg", "fernanda-y-patricio": "use", "elena-y-nicolas": "use", "natalia-y-gabriel": "use", "ximena-y-joaquin": "text,text~path" };
  function dibujoSello(id){
    var D = window.IDB_DISENO, I = (window.IDB_DIBUJOS || {})[id], S = X.selloSel && X.selloSel(), L = I ? "" : (window.IDB_ESTILO || {}).sl || ""; if(!S) return;   // L: letras en un sello que de origen trae dibujo
    cada(document.querySelectorAll(S), function(e){
      var s = e.matches("svg") ? e : e.querySelector("svg"), v; if(!s) return; if((v = s.querySelector(":scope > .idb-ic"))) v.remove();
      var mo = Array.prototype.slice.call(s.querySelectorAll(MOTIVO[D] ? MOTIVO[D].split(",").map(function(x){ return ":scope > " + x; }).join(",") : ":scope > text,:scope > g.mono")).concat(Array.prototype.slice.call((e.matches("svg") ? s.parentElement : e).querySelectorAll(":scope > span"))), c = "";
      if(!mo.length) return; mo.forEach(function(x){ x.classList.remove("idb-ic0"); });
      if(!I && !L) return; var k = getComputedStyle(mo[mo.length - 1]), vb = cuadro(s) || [0, 0, 100, 100], l = vb[2] * (D === "natalia-y-gabriel" ? .92 : .4), n = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      [mo[mo.length - 1]].concat(Array.prototype.slice.call(mo[mo.length - 1].querySelectorAll("*"))).some(function(x){ var g = getComputedStyle(x); return [x.namespaceURI === n.namespaceURI ? g.fill : "", g.color].some(function(z){ return (c = z && z !== "none" && !/^url|, 0\)$|^rgb\(0, 0, 0\)/.test(z) ? z : ""); }); }); if(D === "regina-y-tomas") c = "#7d5a1f";
      mo.forEach(function(x){ x.classList.add("idb-ic0"); });
      if(L){
        var la = vb[2] * (D === "natalia-y-gabriel" ? .95 : .5), te = document.createElementNS(n.namespaceURI, "text"), fs = Math.min(la * .62, la / (Array.from(L).length * .68));
        n.setAttribute("class", "idb-ic idb-ui"); n.style.cssText = "display:inline;overflow:visible;pointer-events:none"; te.setAttribute("x", vb[0] + vb[2] / 2); te.setAttribute("y", vb[1] + vb[3] / 2 + fs * .33); te.setAttribute("text-anchor", "middle");
        te.style.cssText = "font:600 " + fs.toFixed(2) + "px 'Cormorant Garamond','Playfair Display',Georgia,serif;letter-spacing:0;stroke:none;fill:" + (c || k.color); te.textContent = L; n.appendChild(te); s.appendChild(n); return;
      }
      var m = medidaDe(I); n.setAttribute("class", "idb-ic"); n.setAttribute("viewBox", "0 0 " + m[0] + " " + m[1]); n.setAttribute("x", vb[0] + (vb[2] - l) / 2); n.setAttribute("y", vb[1] + (vb[3] - l) / 2); n.setAttribute("width", l); n.setAttribute("height", l);
      c = c || k.color; n.style.cssText = "display:inline;overflow:visible;fill:none;stroke-width:" + (m[0] / 34).toFixed(2) + ";stroke-linecap:round;stroke-linejoin:round;stroke:" + c + ";color:" + c + ";--iz-b:transparent"; n.innerHTML = I[2]; s.appendChild(n);
    });
  }
  function tintas(){ B.forEach(vestir); parejas(); cada(document.querySelectorAll("svg[data-idb-ic]"), tinta); }

  // ---------- Una tarjeta más (otro regalo, otra hora, otro hotel…) ----------
  function pz(e, d){
    var c = clonar(e); c.classList.remove("idb-mas", "idb-fuera"); c.classList.add("idb-pz"); if(e.classList.contains("reveal")) c.classList.add("reveal", "in"); [c].concat(Array.prototype.slice.call(c.querySelectorAll("[id]"))).forEach(function(x){ x.removeAttribute("id"); });
    va(c, d.id + "~0"); c.idbDato = d; return c;
  }
  function meterPz(c, tras, e){ tras.parentNode.insertBefore(c, tras.nextSibling); letras([c]).forEach(X.sumar); if(window.IDB_FOT) IDB_FOT.marcarCopia([c], c.idbDato.id, [e]); }
  function otra(e){ var d = e.idbDato, c = pz(e, { id: idNuevo(), de: d ? d.de : lugar.get(e) }); meterPz(c, e, e); return c; }
  // Cada padrino y cada actividad que se agrega es algo distinto, con su dibujo, hasta que se acaban las opciones
  var OPCIONES = {
    "Agregar padrino": [["Anillos", "a0"], ["Arras", "c29"], ["Lazo", "c30"], ["Velas", "c23"], ["Biblia", "c34"], ["Ramo", "c36"], ["Rosario", "c33"], ["Velación", "c24"], ["Copas", "a32"], ["Pastel", "a15"], ["Brindis", "a8"], ["Velo", "c22"], ["Tocado", "c14"], ["Zapatillas", "c8"], ["Vestido", "a3"], ["Flores", "a29"], ["Música", "a11"], ["Fotografía", "b3"], ["Invitaciones", "a24"], ["Recuerdos", "a23"], ["Banquete", "a10"], ["Bebidas", "a95"], ["Iglesia", "a7"], ["Transporte", "b2"], ["Luna de miel", "b1"]],
    "Agregar actividad": [["Ceremonia", "a7"], ["Cóctel", "a106"], ["Entrada de los novios", "a96"], ["Cena", "a10"], ["Baile", "a11"], ["Primer vals", "a74"], ["Brindis", "a8"], ["Partir el pastel", "a15"], ["Lanzar el ramo", "c36"], ["Lanzar la liga", "a2"], ["Palabras de los padres", "a101"], ["Vals con los papás", "a33"], ["Víbora de la mar", "a62"], ["Hora loca", "a90"], ["Mariachi", "c15"], ["Sesión de fotos", "b3"], ["Boda civil", "c35"], ["Recepción", "a22"], ["Mesa de dulces", "a105"], ["Café y postre", "a91"], ["Tornaboda", "a103"], ["Despedida", "b2"]]
  };
  function plano(t){ return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim().toLowerCase(); }
  function opcion(e, tipo){ var ya = Array.prototype.filter.call(e.parentElement.children, seVe).map(function(x){ return " " + plano(letras([x]).map(function(n){ return n.nodeValue; }).join(" ")) + " "; }); return (OPCIONES[tipo] || []).filter(function(p){ return !ya.some(function(t){ return t.indexOf(" " + plano(p[0]) + " ") >= 0; }); })[0]; }
  function otraDistinta(e, tipo){
    var p = opcion(e, tipo), c = otra(e), HORA = /^\s*(\d{1,2})(:\d\d)?\s*(hrs?\.?|h|[ap]\.?\s?m\.?)?\s*$/i, ls, a, s = null, w = 0; if(!p) return c;
    ls = letras([c]).filter(function(n){ var m = HORA.exec(n.nodeValue), h; if(!m) return n.nodeValue.trim() && !/^\s*(hrs?\.?|h|[ap]\.?\s?m\.?)\s*$/i.test(n.nodeValue);
      if(m[2]){ h = +m[1] + 1; h = /[ap]/i.test(m[3] || "") ? (h > 12 ? 1 : h) : h % 24; X.ponerTexto(X.textoDe(n), n.nodeValue.trim().replace(/^\d+/, m[1].length > 1 && h < 10 ? "0" + h : h)); } return false; });   // una hora después de la anterior
    a = ls[0]; if(!a) return c; X.ponerTexto(X.textoDe(a), /[A-ZÁÉÍÓÚ]{3}/.test(a.nodeValue) ? p[0].toUpperCase() : p[0]);
    ls.slice(1).forEach(function(n, i){ X.ponerTexto(X.textoDe(n), !i && tipo === "Agregar padrino" ? "Nombre y Nombre" : ""); });
    cada(c.querySelectorAll("svg"), function(x){ var q = x.getBoundingClientRect().width; if(lugar.has(x) && !x.closest("time,[class*='hora']") && q > w){ w = q; s = x; } }); if(s) dibujo(s, p[1]); return c;
  }
  // Un nombre más en una lista de nombres (damas, caballeros): un renglón igual a los de arriba
  function unaLinea(c){ var ls = letras([c]); ls.slice(1).forEach(function(n){ n.remove(); }); cada(c.querySelectorAll("br"), function(x){ x.remove(); }); return ls[0]; }
  function otraLinea(e){ var c = pz(e, { id: idNuevo(), de: lugar.get(e) }), n = unaLinea(c), t = e; n.nodeValue = "Nombre"; while(t.nextElementSibling && t.nextElementSibling.idbDato) t = t.nextElementSibling; meterPz(c, t, e); return c; }
  // Lo que se puede agregar en una sección, con su nombre: { e: lo que se repite, g: debajo de qué va el botón, t: letrero }
  var AGREGA = [[/historia|camino|momentos|empez/i, "Agregar momento"], [/itinerario|programa/i, "Agregar actividad"], [/men[uú]|banquete/i, "Agregar platillo"], [/d[oó]nde|ubicacion/i, "Agregar lugar"], [/por qu[eé]/i, "Agregar razón"], [/hosped|hotel/i, "Agregar hotel"], [/detalle|regalo/i, "Agregar regalo"], [/padrin|padres/i, "Agregar padrino"]];
  function agregables(b){
    var r = [], T = todos(b.els), nom = nombre(b) || "", tipo = AGREGA.filter(function(a){ return a[0].test(nom); })[0], grupos = [];
    function va2(e, t, linea){ var p = e.parentElement, s = e, sigue = false; while((s = s.nextElementSibling)) if(seVe(s) && s.textContent.trim() && !s.matches("script,style")) sigue = true; r.push({ e: e, g: sigue || b.els.indexOf(p) >= 0 ? e : p, t: t, linea: linea }); }
    // Listas de nombres: Damas / Caballeros
    T.forEach(function(e){
      if(e.tagName !== "P" || !lugar.has(e) || e.idbDato || !seVe(e) || e.matches(".sub")) return; var p = e.parentElement, m = /^\s*(damas|caballeros)/i.exec(p.textContent);
      if(!m || p.querySelector("h2,.titulo,.persona") || p.querySelectorAll("p:not(.idb-pz)").length !== 1) return; grupos.push(p); r.push({ e: e, g: p, t: /^d/i.test(m[1]) ? "Agregar dama" : "Agregar caballero", linea: true });
    });
    // Damas y caballeros con su círculo
    T.filter(function(e){ return e.matches(".persona") && lugar.has(e) && seVe(e); }).forEach(function(e, i, l){ if(l.some(function(o, j){ return j > i && o.parentElement === e.parentElement; })) return; var x = e.parentElement.closest(".bando,article") || e.parentElement; grupos.push(x); va2(e, /caballero/i.test(x.textContent) ? "Agregar caballero" : "Agregar dama"); });
    cosas(b).forEach(function(z){
      var e = z.els[0], t = e.textContent.trim(); if(!z.otra || /^padres|^mam[aá]|^pap[aá]/i.test(t) || e.matches(".persona,.bando") || grupos.some(function(g){ return g === e || e.contains(g) || g.contains(e); })) return;
      if(/^(carta|palabras|unas palabras)/i.test(nom) || !tipo) return; if(tipo[1] === "Agregar padrino" && (/^(damas|caballeros)/i.test(t) )) return; if(OPCIONES[tipo[1]] && !opcion(e, tipo[1])) return; va2(e, tipo[1]); if(OPCIONES[tipo[1]]) r[r.length - 1].opciones = tipo[1];
    });
    return r;
  }
  function mapa(){ var m = {}; B.concat(Z).forEach(function(b){ todos(b.els).forEach(function(e){ var l = lugar.get(e); if(l) m[l] = e; }); }); return m; }

  function copiar(b, id){
    var els = b.els.map(clonar), a = todos(b.els); todos(els).forEach(function(e, i){ var l = lugar.get(a[i]); if(l) lugar.set(e, id + l.slice(l.indexOf("~"))); });
    // Las tarjetas agregadas también se copian, con su propia clave
    var nid = {}, usados = [id]; function pasa(l){ var k = l.split("~")[0]; return (nid[k] || id) + l.slice(l.indexOf("~")); }
    todos(b.els).forEach(function(e, i){ if(!e.idbDato) return; var c = todos(els)[i], n = idNuevo(usados); usados.push(n); nid[e.idbDato.id] = n; va(c, n + "~0"); c.idbDato = { id: n, de: pasa(e.idbDato.de) }; });
    return { k: id, els: els, origen: b.els, dato: { id: id, de: b.dato && b.dato.de ? b.dato.de : b.k } };
  }

  // ---------- Sección nueva: toma el fondo, el título y el adorno de una sección del mismo diseño ----------
  function sirveModelo(b){ return !b.q && !(b.dato && b.dato.tit !== undefined) && !b.els[1] && titulo(b) && b.els[0] !== titulo(b) && !busca(b, "form,input,.final") && !b.els[0].matches(".final,.cierre,#rsvp"); }
  function modelo(tras){
    var i = B.indexOf(tras), j;
    for(j = i - 1; j >= 0; j--) if(sirveModelo(B[j]) && visible(B[j])) return B[j];
    for(j = i; j < B.length; j++) if(B[j] && sirveModelo(B[j]) && visible(B[j])) return B[j];
    return B.filter(sirveModelo)[0];
  }
  // ¿La sección se ve clara u oscura? Lo dice el color de sus letras
  function claridad(b){
    if(b.dato && b.dato.tn) return b.dato.tn; var l = [];
    b.els.forEach(function(e){ [e].concat(Array.prototype.slice.call(e.querySelectorAll("h2,.titulo,.eyebrow,p"))).forEach(function(x){ if(l.length > 5 || !x.matches("h2,.titulo,.eyebrow,p") || !x.textContent.trim() || x.closest(".idb-fuera")) return; var m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(getComputedStyle(x).color); if(m && m[4] !== "0") l.push((m[1] * .3 + m[2] * .59 + m[3] * .11) / 255); }); });
    l.sort(function(a, c){ return a - c; }); return l.length && l[l.length >> 1] > .62 ? "o" : "c";
  }
  // Una sección nueva nunca queda igual a la de arriba: después de una clara va una oscura, y al revés.
  // Usa otra sección del mismo diseño que tenga ese tono; si el diseño no tiene ninguna, se viste con sus propios colores
  function elige(tras, pista, ocultas){
    function esta(b){ return !b.q && !(ocultas && ocultas.indexOf(b.k) >= 0); }
    var i = B.indexOf(tras), a = i, z = i + 1; while(a > 0 && !esta(B[a])) a--; while(z < B.length && !esta(B[z])) z++;
    var arriba = B[a], abajo = B[z], quiero = claridad(arriba) === "o" ? "c" : "o", usadas = B.filter(function(b){ return b.dato && b.dato.m; }).map(function(b){ return b.dato.m; });
    var l = B.filter(function(b){ return sirveModelo(b) && !b.dato && b !== arriba && b !== abajo && claridad(b) === quiero; });
    if(pista && l.indexOf(pista) >= 0) return { m: pista, tn: "" };
    function vale(b){ return (usadas.indexOf(b.k) < 0 ? 10 : 0) + (busca(b, "li,.regalo,.hotel,.evento") ? 0 : 1) + Math.min(5, Math.abs(B.indexOf(b) - i)); }
    if(l.length) return { m: l.reduce(function(m, b){ return vale(b) > vale(m) ? b : m; }), tn: "" };
    var m = pista && sirveModelo(pista) ? pista : modelo(tras); return m ? { m: m, tn: quiero } : null;
  }
  function hsl(c){ var m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(c || ""); if(!m || m[4] === "0") return null; var r = m[1] / 255, g = m[2] / 255, b = m[3] / 255, x = Math.max(r, g, b), n = Math.min(r, g, b), d = x - n, l = (x + n) / 2; return [d ? Math.round(60 * (x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4)) : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; }
  function vestir(b){
    var c = b.els[0], tn = b.dato && b.dato.tn; if(!tn) return; var col = null;
    cada(document.querySelectorAll("a.btn,a.boton,form button,.eyebrow,h2,.titulo"), function(e){ if(col || e.closest(".idb-ui,.idb-panel,.idb-barra,.idb-tono")) return; var s = getComputedStyle(e), h = hsl(e.matches("a,button") ? s.backgroundColor : s.color); if(h && h[1] > .12 && h[2] > .08 && h[2] < .85) col = h; });
    col = col || [30, .2, .4]; function t(s, l){ return "hsl(" + col[0] + "," + Math.round(Math.min(s, col[1]) * 100) + "%," + l + "%)"; }
    var V = tn === "o" ? [t(.42, 23), t(.46, 14), t(.5, 90), t(.35, 95)] : [t(.5, 98), t(.45, 92), t(.6, 28), t(.3, 27)];
    c.classList.add("idb-tono"); ["--idb-t1", "--idb-t2", "--idb-tt", "--idb-tx"].forEach(function(p, i){ c.style.setProperty(p, V[i]); });
    cada(c.querySelectorAll("*"), function(e){ if(e.closest("svg") || e.tagName === "IMG") return; var k = V[e.closest("h2,.titulo,.eyebrow") ? 2 : 3]; e.style.setProperty("color", k, "important"); e.style.setProperty("-webkit-text-fill-color", k, "important"); if(e.contains(c.querySelector("h2,.titulo")) || e.closest("h2,.titulo")){ e.style.setProperty("background", "none", "important"); } });
  }
  function mudo(e){ return !e.textContent.trim() && !e.matches("img,iframe,form,input,video,canvas,br") && !e.querySelector("img,iframe,form,input,video,button,a"); }
  function nueva(m, d){
    // Solo se quedan los adornos de fondo y la rayita del título, no los dibujos propios de la otra sección
    var o = m.els[0], fondo = new Set(), chico = new Set(), oh = titulo(m), oa = oh.nextElementSibling, od = [o].concat(Array.prototype.slice.call(o.querySelectorAll("*")));
    var c = clonar(o), cd = [c].concat(Array.prototype.slice.call(c.querySelectorAll("*")));
    od.forEach(function(e, i){ if(/absolute|fixed/.test(getComputedStyle(e).position)) fondo.add(cd[i]); if(e === oa && (e.getBoundingClientRect().height || e.offsetHeight || 0) <= 56 && !/dress|vest|dibuj/i.test(e.getAttribute("class") || "")) chico.add(cd[i]); });
    var h = c.querySelector("h2,.titulo"), p = h.parentElement, w = h, s, x, cont = p;
    var muestra = Array.prototype.filter.call(m.els[0].querySelectorAll("p"), function(q){ return q !== titulo(m) && q.textContent.trim().length > 40 && !q.closest("a,li,article,[class*=carta],[class*=cita],blockquote"); })[0];
    for(s = h.previousElementSibling; s; s = x){ x = s.previousElementSibling; if(!mudo(s) || !fondo.has(s)) s.remove(); }
    var adorno = h.nextElementSibling; if(!adorno || !mudo(adorno) || !chico.has(adorno)) adorno = null;
    for(s = (adorno || h).nextElementSibling; s; s = x){ x = s.nextElementSibling; if(!mudo(s) || !fondo.has(s)) s.remove(); }
    while((w = w.parentElement) && w !== c) Array.prototype.slice.call(w.parentElement.children).forEach(function(q){ if(q !== w && (!mudo(q) || !fondo.has(q))) q.remove(); });
    c.classList.add("idb-nueva"); c.idbCont = cont; c.idbClase = muestra ? Array.prototype.filter.call(muestra.classList, function(q){ return !QUITA.test(q); }).join(" ") : "";
    var b = { k: d.id, els: [c], dato: d }; d.m = m.dato ? m.dato.de : m.k; escribir(b); vestir(b); return b;
  }
  // Una sección nueva se mide sola: el mismo aire arriba y abajo en cualquier diseño, sin pegarse a la orilla ni dejar hueco
  function parejo(b){
    var c = b.els[0]; if(!b.dato || b.dato.tit === undefined || !c.isConnected || !c.getClientRects().length) return; ["padding-top", "padding-bottom", "min-height"].forEach(function(p){ c.style.removeProperty(p); });
    var r = document.createRange(), AIRE = innerWidth > 900 ? 76 : 66, PIE = window.IDB_DISENO === "julia-y-matias" && !c.classList.contains("idb-tono") ? 44 : 0;   // Selva: lugar para la guía de arriba y las plantas de abajo
    function mide(){ var q = c.getBoundingClientRect(), a = 1e9, z = -1e9; letras([c]).forEach(function(n){ r.selectNodeContents(n); var g = r.getBoundingClientRect(); if(g.width){ a = Math.min(a, g.top); z = Math.max(z, g.bottom); } }); cada(c.querySelectorAll(".idb-linea a"), function(e){ z = Math.max(z, e.getBoundingClientRect().bottom); }); return a > z ? null : [a - q.top, q.bottom - z]; }
    if(!mide()) return; legible(b); c.style.setProperty("min-height", "0", "important");
    for(var i = 0; i < 2; i++){ var m = mide(), k = getComputedStyle(c); c.style.setProperty("padding-top", Math.max(0, parseFloat(k.paddingTop) + AIRE + PIE / 2 - m[0]) + "px", "important"); m = mide(); c.style.setProperty("padding-bottom", Math.max(0, parseFloat(getComputedStyle(c).paddingBottom) + AIRE + PIE - m[1]) + "px", "important"); }
  }
  // El botón de una sección nueva se lee igual de bien que su texto: sin fondo propio, toma el color de las letras
  function legible(b){
    var c = b.els[0]; if(!b.dato || b.dato.tit === undefined || c.classList.contains("idb-tono")) return; var p = c.querySelector("p.idb-linea") || titulo(b);
    cada(c.querySelectorAll(".idb-linea a"), function(a){ var m = /rgba?\(\d+, \d+, \d+(?:, ([\d.]+))?/.exec(getComputedStyle(a).backgroundColor); if(!p || !m || m[1] === undefined || +m[1] > .3 || /gradient/.test(getComputedStyle(a).backgroundImage)) return; var k = getComputedStyle(p).color; a.classList.add("idb-lee"); a.style.removeProperty("color"); a.style.removeProperty("-webkit-text-fill-color"); a.removeAttribute("data-idb-letra"); a.style.setProperty("--idb-k", k); });
  }
  function parejas(){ B.forEach(parejo); }
  function escribir(b){
    var d = b.dato, c = b.els[0], cont = c.idbCont, h = c.querySelector("h2,.titulo"), ls = letras([h]);
    if(!ls.length){ h.appendChild(document.createTextNode(" ")); ls = [h.lastChild]; }
    var mayor = ls.reduce(function(a, n){ return n.nodeValue.length > a.nodeValue.length ? n : a; }); ls.forEach(function(n){ n.nodeValue = n === mayor ? d.tit || "\u00a0" : ""; }); h.style.display = d.tit ? "" : "none"; var ad = h.nextElementSibling; if(ad && !ad.classList.contains("idb-linea") && mudo(ad) && !/absolute|fixed/.test(getComputedStyle(ad).position)) ad.style.display = d.tit ? "" : "none";
    cada(c.querySelectorAll(".idb-linea"), function(e){ e.remove(); });
    (d.txt || "").split("\n").forEach(function(t){
      t = t.trim(); if(!t) return; var p = document.createElement("p"); p.textContent = t; p.className = (c.idbClase + " idb-linea").trim(); p.style.cssText = "display:block;max-width:34em;margin:0 auto .75em;text-align:center"; cont.appendChild(p); X.textoNuevo(p);
    });
    if(d.bt && /^https?:\/\//i.test(d.url || "")){
      var mod = document.querySelector("a.btn:not(.copiar),a.boton"), q = document.createElement("div"), a = document.createElement("a"); q.className = "idb-linea"; q.style.cssText = "text-align:center;margin-top:1.2em";
      a.textContent = d.bt; a.href = d.url; a.target = "_blank"; a.rel = "noopener noreferrer"; if(mod) a.className = Array.prototype.filter.call(mod.classList, function(k){ return !QUITA.test(k); }).join(" "); else a.style.textDecoration = "underline";
      q.appendChild(a); cont.appendChild(q); X.textoNuevo(a);
    }
  }

  function poner(b, tras){
    var ref = tras.els[tras.els.length - 1]; b.els.forEach(function(e){ ref.parentNode.insertBefore(e, ref.nextSibling); ref = e; });
    B.splice(B.indexOf(tras) + 1, 0, b); if(b.dato.de) letras(b.els).forEach(X.sumar);
    if(window.IDB_FOT) IDB_FOT.marcarCopia(b.els, b.k, b.origen); parejo(b);
  }
  function porClave(k){ return B.filter(function(b){ return b.k === k; })[0]; }
  function quitar(b){
    if(b.dato && b.dato.tit !== undefined){ b.els.forEach(function(e){ e.remove(); }); B.splice(B.indexOf(b), 1); return; }
    b.q = true; b.els.forEach(function(e){ e.classList.add("idb-quitada"); });
  }
  function regresar(b){ b.q = false; b.els.forEach(function(e){ e.classList.remove("idb-quitada"); }); }
  function idNuevo(usados){ var id; do id = "n" + sig++; while(porClave(id) || (usados || []).indexOf(id) >= 0 || Array.prototype.some.call(document.querySelectorAll(".idb-pz"), function(e){ return e.idbDato && e.idbDato.id === id; })); return id; }

  var css = document.createElement("style"); css.className = "idb-css"; css.textContent = ".idb-quitada,.idb-fuera:not(.idb-guarda),.idb-ic0{display:none!important}svg>.idb-ic{transform:none!important;margin:0!important}.idb-guarda{visibility:hidden!important}.idb-sinraya::before,.idb-sinraya::after{display:none!important}.persona:has(>.idb-fuera .inicial){align-self:end}p.idb-pz{margin-top:0!important}p:has(+p.idb-pz){margin-bottom:0!important}.idb-tono{background:radial-gradient(120% 90% at 50% 0,var(--idb-t1),var(--idb-t2))!important;border-color:transparent!important}.idb-tono::before,.idb-tono::after{display:none!important}.idb-tono svg{color:var(--idb-tt)}a.idb-lee,a.idb-lee *{color:var(--idb-k)!important;-webkit-text-fill-color:var(--idb-k)!important}a.idb-lee{border-color:var(--idb-k)!important;background:transparent!important}a.idb-lee:hover{opacity:.8}.idb-nueva .idb-linea{position:relative;z-index:2}.idb-tono .idb-linea a{background:transparent!important;border:1px solid var(--idb-tt)!important}.idb-sinraya{justify-content:center!important}.iz-f{opacity:.8}.iz-s{fill:currentColor!important;fill-opacity:.07}.iz-m{fill:currentColor!important;fill-opacity:.13}.iz-o{fill:currentColor!important;fill-opacity:.1}.iz-n,.iz-w{fill:currentColor!important;stroke:none!important}.iz-b,.iz-b2{fill:none!important}.iz-w{fill-opacity:.35}.iz-p{stroke-width:5;stroke-dasharray:.1 6.2;opacity:.7}.idb-liso{background:none!important;border-color:transparent!important;box-shadow:none!important;outline:none!important}.idb-liso::before,.idb-liso::after{display:none!important}.idb-video.idb-liso>*:not(:has(video)):not(video){display:none!important}html{overflow-x:clip}"; document.head.appendChild(css);

  document.addEventListener("DOMContentLoaded", function(){ setTimeout(tintas, 0); setTimeout(tintas, 1300); var an = innerWidth; addEventListener("resize", function(){ if(innerWidth !== an){ an = innerWidth; parejas(); } }); addEventListener("load", parejas); var e = window.IDB_ESTILO || {}; if(e.sd || e.sl) dibujoSello(e.sd); });

  // ¿Es el adorno que va junto a un título?
  function deTitulo(e){
    for(var i = 0; e && i < 3 && !lugarRaiz(e); i++, e = e.parentElement){ if(i && e.textContent.trim()) return false; for(var d = 0, x, k; d < 2; d++) for(x = e, k = 0; k < 2 && (x = x[d ? "previousElementSibling" : "nextElementSibling"]); k++) if(x.matches("h1,h2,.titulo,.eyebrow") || x.querySelector("h1,h2,.titulo")) return true; }
    return false;
  }
  window.IDB_SEC = {
    deTitulo: deTitulo, suelto: suelto, dibujoSello: dibujoSello,
    marcar: marcar,
    // Al abrir la página: después de llenar los datos y los textos cambiados, antes del código del diseño
    aplicar: function(s){
      B = B.filter(function(b){ return b.els[0].isConnected; }); marcar(); B.forEach(numerar); zonas(); enBlanco(); if(!s) return;
      (s.mas || []).forEach(function(d){
        var tras = porClave(d.tras) || porClave(d.de) || porClave(d.m), b; if(!tras) return;
        if(d.de){
          var o = porClave(d.de); if(!o) return; b = copiar(o, d.id);
          var ls = letras(b.els); if(d.t && d.t.length === ls.length) ls.forEach(function(n, i){ n.nodeValue = n.nodeValue.replace(/^(\s*)[\s\S]*?(\s*)$/, function(z, a, c){ return a + d.t[i] + c; }); });
        } else { var m = elige(tras, porClave(d.m), s.q); if(!m) return; b = nueva(m.m, { id: d.id, tn: m.tn, tit: d.tit || "", txt: d.txt || "", bt: d.bt || "", url: d.url || "" }); }
        poner(b, tras);
      });
      (s.q || []).forEach(function(k){ var b = porClave(k); if(b) quitar(b); });
      if((s.p || []).length){
        var M = mapa(); s.p.forEach(function(d){
          var e = M[d.de], t = M[d.tras] || e; if(!e || !t || !t.parentNode) return; var c = pz(e, { id: d.id, de: d.de }); if(d.t && d.t.length === 1 && c.tagName === "P" && letras([c]).length > 1) unaLinea(c); meterPz(c, t, e); (function anota(x){ M[lugar.get(x)] = x; cada(x.children, anota); })(c);
          var ls = letras([c]); if(d.t && d.t.length === ls.length) ls.forEach(function(n, i){ n.nodeValue = n.nodeValue.replace(/^(\s*)[\s\S]*?(\s*)$/, function(z, a, q){ return a + d.t[i] + q; }); });
        });
      }
      var D = s.d && !Array.isArray(s.d) ? s.d : {}; if((s.f || []).length || Object.keys(D).length){ var N = mapa(); Object.keys(D).forEach(function(l){ if(N[l] && N[l].tagName === "svg" && !tapa(N[l])) dibujo(N[l], D[l]); }); (s.f || []).forEach(function(l){ if(N[l]) sacar(N[l]); }); }
      
      if((s.o || []).length){ movido = true; acomodar(segunClaves(s.o)); }
    },
    cosas: cosas, zonas: function(){ return Z; }, sacar: sacar, meter: meter, meterTodo: function(e){ cada(e.querySelectorAll(".idb-fuera"), meter); meter(e); }, tapa: tapa, rayas: rayas, vacio: vacio, adorno: adorno, dibujo: dibujo, tintas: tintas, claridad: claridad, otra: otra, otraLinea: otraLinea, otraDistinta: otraDistinta, agregables: agregables, tieneLugar: function(e){ return lugar.has(e); },
    zonaDe: function(e){ return Z.filter(function(z){ return z.els[0].contains(e); })[0]; },
    fuera: function(){ return Array.prototype.filter.call(document.querySelectorAll(".idb-fuera"), function(e){ return lugar.has(e) && !e.closest(".idb-quitada") && !e.parentElement.closest(".idb-fuera"); }).map(function(e){ return { el: e, nombre: (function(t){ return !t ? e.matches("img") || e.querySelector("img") ? "Foto" : "Adorno" : t.length < 4 && !/\d/.test(t) ? "Círculo " + t : t; })(limpio(e.textContent)) }; }); },
    // Lo que escribieron directo en una sección agregada
    leer: function(b){
      var c = b.els[0], h = c.querySelector("h2,.titulo"), a = c.querySelector(".idb-linea a"); function l(e){ return e.textContent.replace(/\s+/g, " ").trim(); }
      b.dato.tit = l(h).slice(0, 80); b.dato.txt = Array.prototype.map.call(c.querySelectorAll("p.idb-linea"), l).filter(Boolean).join("\n"); if(a) b.dato.bt = l(a).slice(0, 40);
    },
    // Paquete Premium: sección con el video de la pareja, después de la galería (se mueve y se quita como las demás)
    video: function(url){
      B = B.filter(function(b){ return b.els[0].isConnected; }); marcar();
      var g = B.filter(function(b){ return busca(b, ".galeria,.polaroids,#carrusel"); })[0] || B[Math.floor(B.length * .7)], m = g && modelo(g); if(!m) return;
      var b = nueva(m, { id: "n0", tit: "", txt: "" }), c = b.els[0], v = document.createElement("video");
      c.classList.remove("idb-nueva"); c.classList.add("idb-video"); c.style.setProperty("transform", "none", "important"); v.src = url + "#t=0.1"; v.controls = true; v.setAttribute("playsinline", ""); v.preload = "metadata";
      // Sin título y grande: casi toda la pantalla, sin salirse de ella
      Array.prototype.slice.call(c.querySelectorAll("h2,.titulo")).forEach(function(h){ var x = h.nextElementSibling; if(x && mudo(x) && !/absolute|fixed/.test(getComputedStyle(x).position)) x.remove(); h.remove(); });
      v.style.cssText = "display:block;position:relative;z-index:1;left:50%;transform:translateX(-50%);max-width:none;margin:0;border-radius:18px;background:#000;object-fit:contain;box-shadow:0 14px 36px rgba(0,0,0,.18)";
      var medida = function(){
        var W = document.documentElement.clientWidth, r = v.videoWidth ? v.videoWidth / v.videoHeight : 16 / 9, cel = W < 700 && innerHeight > W, w = cel ? W : Math.min(W - 80, 1400, innerHeight * .9 * r);   // en el celular, de orilla a orilla
        v.style.borderRadius = cel ? "0" : "18px"; v.style.boxShadow = cel ? "none" : "0 14px 36px rgba(0,0,0,.18)"; v.style.width = Math.round(w) + "px"; v.style.height = Math.round(w / r) + "px";
        // Si la sección era un cuadro con marco, el marco no se asoma detrás del video
        for(var pa = v.parentElement; pa && pa !== document.body; pa = pa.parentElement){ if(pa.offsetWidth && pa.offsetWidth < W - 4) pa.classList.add("idb-liso"); if(pa === c) break; }
      };
      medida(); v.addEventListener("loadedmetadata", medida); addEventListener("resize", medida);
      v.addEventListener("play", function(){ var a = document.getElementById("cancion"); if(a && !a.paused){ a.pause(); v.idbSeguia = true; } });
      ["pause", "ended"].forEach(function(q){ v.addEventListener(q, function(){ var a = document.getElementById("cancion"); if(v.idbSeguia && a && !v.seeking){ v.idbSeguia = false; a.play().catch(function(){}); } }); });
      var C1 = c.classList.contains("papel");   // hoja de papel roto: recortaría el video
      c.idbCont.appendChild(v); for(var pa = v.parentElement; pa; pa = pa.parentElement){ ["overflow:visible", "clip-path:none", "mask:none", "-webkit-mask:none"].concat(C1 ? ["background:none", "box-shadow:none", "filter:none"] : []).forEach(function(r){ r = r.split(":"); pa.style.setProperty(r[0], r[1], "important"); }); if(pa === c) break; }
      var ref = g.els[g.els.length - 1]; ref.parentNode.insertBefore(c, ref.nextSibling);
      B.splice(B.indexOf(g) + 1, 0, { k: "video", els: [c] }); if(window.IDB_FOT) IDB_FOT.marcarCopia([c], "n0", null);
    },
    lista: function(){ ordenar(); return B.filter(visible); },
    reordenar: reordenar,
    quitadas: function(){ return B.filter(function(b){ return b.q; }); },
    nombre: nombre, duplicable: duplicable, quitar: quitar, regresar: regresar,
    esNueva: function(b){ return !!(b.dato && b.dato.tit !== undefined); },
    de: de,
    duplicar: function(b){
      var c = b.dato && b.dato.tit !== undefined ? null : copiar(b, idNuevo());
      if(!c){ var m = porClave(b.dato.m); c = nueva(m && sirveModelo(m) ? m : modelo(b), { tn: b.dato.tn, id: idNuevo(), tit: b.dato.tit, txt: b.dato.txt, bt: b.dato.bt, url: b.dato.url }); }
      poner(c, b); return c;
    },
    agregar: function(tras, d){ d.id = idNuevo(); var m = elige(tras); if(!m) return null; d.tn = m.tn; var b = nueva(m.m, d); poner(b, tras); return b; },
    escribir: function(b){ escribir(b); parejo(b); },
    estado: function(){
      ordenar(); var ant = "", q = [], mas = [], f = [], d = {}, p = [];
      cada(document.querySelectorAll(".idb-fuera"), function(e){ var l = lugar.get(e); if(l && !e.closest(".idb-pz.idb-fuera") && !e.parentElement.closest(".idb-fuera")) f.push(l); });
      cada(document.querySelectorAll("svg[data-idb-ic]"), function(e){ var l = lugar.get(e); if(l && !e.closest(".idb-fuera")) d[l] = e.getAttribute("data-idb-ic"); });
      cada(document.querySelectorAll(".idb-pz"), function(e){
        if(!e.idbDato || e.classList.contains("idb-fuera")) return; var b = de(e), t = e.previousElementSibling; if(b && b.q && b.dato) return;
        while(t && (!lugar.has(t) || (t.idbDato && t.classList.contains("idb-fuera")))) t = t.previousElementSibling;
        p.push({ id: e.idbDato.id, de: e.idbDato.de, tras: t ? lugar.get(t) : e.idbDato.de, t: letras([e]).map(function(n){ return n.nodeValue.replace(/\s+/g, " ").trim(); }) });
      });
      B.forEach(function(b){
        if(b.dato){
          if(b.q) return;   // una copia borrada ya no se guarda
          var o = b.dato, r = { id: o.id, tras: ant };
          if(o.de){ r.de = o.de; r.t = letras(b.els).filter(function(n){ return !n.parentElement.closest(".idb-pz"); }).map(function(n){ return n.nodeValue.replace(/\s+/g, " ").trim(); }); }
          else { r.m = o.m; r.tit = o.tit; r.txt = o.txt; r.bt = o.bt; r.url = o.url; }
          mas.push(r);
        } else if(b.q) q.push(b.k);
        ant = b.k;
      });
      return { o: movido ? B.filter(function(b){ return !(b.dato && b.q); }).map(function(b){ return b.k; }) : [], q: q, f: f, d: d, p: p, mas: mas };
    }
  };
})();
