/* Fotos, fondos y enlaces que la pareja cambia después de pagar. Usa a estilo.js (IDB_EST); se tocan desde editor.js.
   Claves:  c:hash → foto de fondo puesta en la hoja de estilos · f:hash:n → foto n.ª con esa dirección (img o fondo de un elemento)
            e:hash:n → enlace · m:id:i → foto o enlace dentro de una sección copiada o nueva */
(function(){
  var X = window.IDB_EST; if(!X) return;
  var C = {}, L = {}, porEl = new Map(), api = "", cuenta = {};
  function hash(s){ var h = 5381; for(var i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function cada(l, f){ Array.prototype.forEach.call(l, f); }
  function foto(u){ return !!u && !/^data:image\/svg|\.svg(\?|$)|^#/i.test(u); }
  function urls(t){ var r = [], m, re = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)'"]+))\s*\)/g; while((m = re.exec(t || ""))){ var u = (m[1] || m[2] || m[3] || "").trim(); if(foto(u)) r.push(u); } return r; }
  function dir(id){ return api + "foto.php?id=" + id; }
  function abs(u){ try { return new URL(u, document.baseURI).href; } catch(e){ return u; } }

  // Una foto o enlace que vive en un elemento
  function leer(e){
    var r = [];
    if(e.closest(".idb-ui,.idb-barra,.idb-panel,#lightbox,.creditos,.haz-la-tuya")) return r;
    if(e.tagName === "IMG"){ var u = e.getAttribute("data-src") || e.getAttribute("src"); if(foto(u)) r.push({ t: "f", o: u, img: true }); }
    else if(e.style && /url\(/.test(e.getAttribute("style") || "")) urls(e.getAttribute("style")).slice(0, 1).forEach(function(u){ r.push({ t: "f", o: u }); });
    if(e.tagName === "A" && /^https?:/i.test(e.getAttribute("href") || "") && !e.querySelector("img")) r.push({ t: "e", o: e.getAttribute("href") });
    return r;
  }
  function apuntar(e, clave){
    leer(e).forEach(function(x){ x.el = e; x.k = clave(x); x.ahora = x.o; if(!porEl.has(e)) porEl.set(e, []); porEl.get(e).push(x); });
  }
  function de(e, t){ return (porEl.get(e) || []).filter(function(x){ return x.t === t; })[0]; }
  function marcar(){
    cada(document.querySelectorAll("body img, body [style*='url('], body a[href]"), function(e){
      if(porEl.has(e)) return;
      apuntar(e, function(x){ var k = x.t + ":" + hash(x.o); cuenta[k] = (cuenta[k] || 0) + 1; return k + ":" + cuenta[k]; });
    });
  }
  function dentro(els){ var r = []; els.forEach(function(e){ [e].concat(Array.prototype.slice.call(e.querySelectorAll("img,[style*='url('],a[href]"))).forEach(function(x){ r.push(x); }); }); return r; }
  // Una sección copiada tiene sus propias fotos: cambiar una no cambia la otra
  function marcarCopia(els, id, origen){
    var i = 0, a = dentro(els), b = origen ? dentro(origen) : [];
    a.forEach(function(e, j){
      porEl.delete(e); apuntar(e, function(){ return "m:" + id + ":" + i++; });
      (porEl.get(e) || []).forEach(function(x){
        var o = b.length === a.length && de(b[j], x.t); if(o) x.o = o.o;
        var M = x.t === "f" ? C : L; if(M[x.k]) ponerEn(x, x.t === "f" ? dir(M[x.k]) : M[x.k]); else if(o && M[o.k]) M[x.k] = M[o.k];
      });
    });
  }
  function ponerEn(x, u){
    var e = x.el;
    if(x.t === "e") e.setAttribute("href", u);
    else if(x.img){
      var a = e.closest("a[href]"); if(a && (a.getAttribute("href") === x.ahora || abs(a.getAttribute("href")) === abs(x.ahora) || x.agranda)){ x.agranda = true; a.setAttribute("href", u); }
      if(e.hasAttribute("data-src")) e.setAttribute("data-src", u); if(!e.hasAttribute("data-src") || e.getAttribute("src")) e.setAttribute("src", u); e.removeAttribute("srcset");
    } else X.cambiaUrl(e, x.ahora, u);
    x.ahora = u;
  }
  function fondosCss(){ var m = {}; X.urlsCss(urls).forEach(function(u){ var id = C["c:" + hash(u)]; if(id) m[u] = dir(id); }); X.fotosCss(m); }

  // ---------- ¿Qué foto hay donde tocó? ----------
  function fondoDe(e){   // fondo puesto por la hoja de estilos (también ::before y ::after)
    var r = null; [null, "::before", "::after"].some(function(p){ var cs = getComputedStyle(e, p); if(p && cs.content === "none") return false; var u = urls(cs.backgroundImage)[0]; if(!u) return false; r = u; return true; });
    if(!r) return null;
    var h = abs(r), raw = X.urlsCss(urls).filter(function(u){ return abs(u) === h || (C["c:" + hash(u)] && abs(dir(C["c:" + hash(u)])) === h); })[0];
    return raw ? { t: "c", o: raw, k: "c:" + hash(raw), ahora: r } : null;
  }
  function fotoDe(e){ return de(e, "f") || (e.tagName !== "IMG" ? fondoDe(e) : null); }
  function en(x, y, raiz){
    var l = document.elementsFromPoint(x, y), i, f;
    for(i = 0; i < l.length; i++) if(raiz.contains(l[i]) && l[i].offsetWidth > 60 && l[i].offsetHeight > 50 && (f = fotoDe(l[i]))) return f;
    // Fondos que no reciben toques (pointer-events:none)
    var mejor = null, area = 1e12;
    cada([raiz].concat(Array.prototype.slice.call(raiz.querySelectorAll("*"))), function(e){
      if(e.namespaceURI !== "http://www.w3.org/1999/xhtml") return; var q = e.getBoundingClientRect(); if(q.width < 60 || q.height < 50 || x < q.left || x > q.right || y < q.top || y > q.bottom || q.width * q.height >= area) return;
      if(e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return;
      var g = fotoDe(e); if(g){ mejor = g; area = q.width * q.height; }
    });
    return mejor || (raiz !== document.body && getComputedStyle(raiz).position !== "fixed" ? fondoDe(document.body) || fijo() : null);
  }
  // Fondo fijo de toda la página (detrás de las secciones)
  function fijo(){ var r = null; cada(document.body.children, function(e){ if(!r && e.tagName === "DIV" && !e.closest(".idb-ui") && e.offsetHeight >= innerHeight * .8 && getComputedStyle(e).position === "fixed" && getComputedStyle(e).visibility !== "hidden") r = fotoDe(e); }); return r; }

  window.IDB_FOT = {
    marcar: marcar, marcarCopia: marcarCopia, en: en,
    aplicar: function(f, e, a){
      api = a; C = Object.assign({}, f || {}); L = Object.assign({}, e || {}); marcar();
      porEl.forEach(function(v){ v.forEach(function(x){ var M = x.t === "f" ? C : L; if(M[x.k]) ponerEn(x, x.t === "f" ? dir(M[x.k]) : M[x.k]); }); }); fondosCss();
    },
    cambiar: function(x, id){ if(id) C[x.k] = id; else delete C[x.k]; if(x.t === "c"){ fondosCss(); x.ahora = id ? dir(id) : x.o; } else ponerEn(x, id ? dir(id) : x.o); },
    cambiada: function(x){ return !!C[x.k]; },
    enlace: function(e){ var a = e.closest("a[href]"); return a ? de(a, "e") : null; },
    cambiarEnlace: function(x, u){ if(u && u !== x.o) L[x.k] = u; else delete L[x.k]; ponerEn(x, u || x.o); },
    fotos: function(){ return C; }, enlaces: function(){ return L; }
  };
  // Los fondos cambiados se ponen desde el inicio, para que nunca se vea la foto anterior
  if(window.IDB_FOTOS){ api = window.IDB_FOTOS.api; C = Object.assign({}, window.IDB_FOTOS.f); fondosCss(); }
})();
