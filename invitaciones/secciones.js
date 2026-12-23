/* Secciones que la pareja quita, duplica o agrega después de pagar. Usa a estilo.js (IDB_EST); el panel vive en editor.js.
   También las cambian de lugar.
   Se guarda: { o: [claves en su orden, solo si movieron alguna], q: [claves quitadas], mas: [ {id, tras, de, t:[textos]} | {id, tras, m, tit, txt, bt, url} ] }  (en orden de la página)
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
    var h = titulo(b), t = h && limpio(h.textContent); if(t) return t;
    if(busca(b, "#d,#cuenta,.cuenta,.contador")) return "Cuenta regresiva";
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
    [c].concat(Array.prototype.slice.call(c.querySelectorAll("*"))).forEach(function(x){ x.classList.remove("reveal", "aparece", "idb-toca", "idb-sel"); });
    c.classList.add("idb-mas"); return c;
  }
  function copiar(b, id){
    return { k: id, els: b.els.map(clonar), origen: b.els, dato: { id: id, de: b.dato && b.dato.de ? b.dato.de : b.k } };
  }

  // ---------- Sección nueva: toma el fondo, el título y el adorno de una sección del mismo diseño ----------
  function sirveModelo(b){ return !b.q && !(b.dato && b.dato.tit !== undefined) && !b.els[1] && titulo(b) && b.els[0] !== titulo(b) && !busca(b, "form,input,.final") && !b.els[0].matches(".final,.cierre,#rsvp"); }
  function modelo(tras){
    var i = B.indexOf(tras), j;
    for(j = i - 1; j >= 0; j--) if(sirveModelo(B[j]) && visible(B[j])) return B[j];
    for(j = i; j < B.length; j++) if(B[j] && sirveModelo(B[j]) && visible(B[j])) return B[j];
    return B.filter(sirveModelo)[0];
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
    var b = { k: d.id, els: [c], dato: d }; d.m = m.dato ? m.dato.de : m.k; escribir(b); return b;
  }
  function escribir(b){
    var d = b.dato, c = b.els[0], cont = c.idbCont, h = c.querySelector("h2,.titulo"), ls = letras([h]);
    if(!ls.length){ h.appendChild(document.createTextNode(" ")); ls = [h.lastChild]; }
    var mayor = ls.reduce(function(a, n){ return n.nodeValue.length > a.nodeValue.length ? n : a; }); ls.forEach(function(n){ n.nodeValue = n === mayor ? d.tit || "\u00a0" : ""; }); h.style.display = d.tit ? "" : "none";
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
    if(window.IDB_FOT) IDB_FOT.marcarCopia(b.els, b.k, b.origen);
  }
  function porClave(k){ return B.filter(function(b){ return b.k === k; })[0]; }
  function quitar(b){
    if(b.dato && b.dato.tit !== undefined){ b.els.forEach(function(e){ e.remove(); }); B.splice(B.indexOf(b), 1); return; }
    b.q = true; b.els.forEach(function(e){ e.classList.add("idb-quitada"); });
  }
  function regresar(b){ b.q = false; b.els.forEach(function(e){ e.classList.remove("idb-quitada"); }); }
  function idNuevo(){ var id; do id = "n" + sig++; while(porClave(id)); return id; }

  var css = document.createElement("style"); css.className = "idb-css"; css.textContent = ".idb-quitada{display:none!important}html{overflow-x:clip}"; document.head.appendChild(css);

  window.IDB_SEC = {
    marcar: marcar,
    // Al abrir la página: después de llenar los datos y los textos cambiados, antes del código del diseño
    aplicar: function(s){
      B = B.filter(function(b){ return b.els[0].isConnected; }); marcar(); if(!s) return;
      (s.mas || []).forEach(function(d){
        var tras = porClave(d.tras) || porClave(d.de) || porClave(d.m), b; if(!tras) return;
        if(d.de){
          var o = porClave(d.de); if(!o) return; b = copiar(o, d.id);
          var ls = letras(b.els); if(d.t && d.t.length === ls.length) ls.forEach(function(n, i){ n.nodeValue = n.nodeValue.replace(/^(\s*)[\s\S]*?(\s*)$/, function(z, a, c){ return a + d.t[i] + c; }); });
        } else { var m = porClave(d.m); if(!m || !sirveModelo(m)) m = B.filter(sirveModelo)[0]; if(!m) return; b = nueva(m, { id: d.id, tit: d.tit || "", txt: d.txt || "", bt: d.bt || "", url: d.url || "" }); }
        poner(b, tras);
      });
      (s.q || []).forEach(function(k){ var b = porClave(k); if(b) quitar(b); });
      if((s.o || []).length){ movido = true; acomodar(segunClaves(s.o)); }
    },
    lista: function(){ ordenar(); return B.filter(visible); },
    reordenar: reordenar,
    quitadas: function(){ return B.filter(function(b){ return b.q; }); },
    nombre: nombre, duplicable: duplicable, quitar: quitar, regresar: regresar,
    esNueva: function(b){ return !!(b.dato && b.dato.tit !== undefined); },
    de: function(e){ return B.filter(function(b){ return b.els.some(function(x){ return x.contains(e); }); })[0]; },
    duplicar: function(b){
      var c = b.dato && b.dato.tit !== undefined ? null : copiar(b, idNuevo());
      if(!c){ var m = porClave(b.dato.m); c = nueva(m && sirveModelo(m) ? m : modelo(b), { id: idNuevo(), tit: b.dato.tit, txt: b.dato.txt, bt: b.dato.bt, url: b.dato.url }); }
      poner(c, b); return c;
    },
    agregar: function(tras, d){ d.id = idNuevo(); var m = modelo(tras); if(!m) return null; var b = nueva(m, d); poner(b, tras); return b; },
    escribir: escribir,
    estado: function(){
      ordenar(); var ant = "", q = [], mas = [];
      B.forEach(function(b){
        if(b.dato){
          if(b.q) return;   // una copia borrada ya no se guarda
          var d = b.dato, r = { id: d.id, tras: ant };
          if(d.de){ r.de = d.de; r.t = letras(b.els).map(function(n){ return n.nodeValue.replace(/\s+/g, " ").trim(); }); }
          else { r.m = d.m; r.tit = d.tit; r.txt = d.txt; r.bt = d.bt; r.url = d.url; }
          mas.push(r);
        } else if(b.q) q.push(b.k);
        ant = b.k;
      });
      return { o: movido ? B.filter(function(b){ return !(b.dato && b.q); }).map(function(b){ return b.k; }) : [], q: q, mas: mas };
    }
  };
})();
