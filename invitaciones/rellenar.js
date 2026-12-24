/* Rellena un diseño de boda con las respuestas del formulario (crear.html).
   Lo carga /api/ver.php justo antes del script principal del diseño.
   Todo se escribe con textContent: lo que escribe la pareja nunca se ejecuta como código. */
(function(){
  var nodo = document.getElementById("datos-cliente");
  if(!nodo) return;
  var C = JSON.parse(nodo.textContent), D = C.datos || {};
  var MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  var DIAS = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];

  // ---------- utilidades ----------
  function $(s, r){ return (r || document).querySelector(s); }
  function $$(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function txt(el, t){ if(el) el.textContent = t; }
  function ocultar(el){ if(el) el.style.display = "none"; }
  function lineas(el, arr){ if(!el) return; el.textContent = ""; arr.forEach(function(t, i){ if(i) el.appendChild(document.createElement("br")); el.appendChild(document.createTextNode(t)); }); }
  function fechaObj(f){ var p = (f || "").split("-"); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; }
  function fechaLarga(f){ var d = fechaObj(f); return d ? d.getDate() + " de " + MESES[d.getMonth()] + " de " + d.getFullYear() : ""; }
  function fechaConDia(f){ var d = fechaObj(f); return d ? DIAS[d.getDay()] + " " + fechaLarga(f) : ""; }
  function hora12(h){ if(!h) return ""; var p = h.split(":"), n = +p[0]; return (n % 12 || 12) + ":" + p[1] + (n < 12 ? " a.m." : " p.m."); }
  function mapa(lugar, dir){ return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([lugar, dir].filter(Boolean).join(", ")); }
  function nombresConAmp(el, claseAmp){
    if(!el) return;
    el.textContent = "";
    el.appendChild(document.createTextNode(D.novia + " "));
    var s = document.createElement("span"); if(claseAmp) s.className = claseAmp; s.textContent = "&"; el.appendChild(s);
    el.appendChild(document.createTextNode(" " + D.novio));
  }
  // Repite el primer elemento de una lista para cada dato
  function repetir(cont, items, llenar){
    if(!cont) return;
    var modelos = $$(":scope > *", cont);
    if(!modelos.length) return;
    modelos.forEach(function(m){ m.remove(); });
    items.forEach(function(it, i){ var n = modelos[i % modelos.length].cloneNode(true); llenar(n, it, i, modelos); cont.appendChild(n); });
  }
  // Oculta un bloque y el título que va justo antes
  function ocultarConTitulo(el){ ocultar(el); if(el && el.previousElementSibling && el.previousElementSibling.querySelector("h2")) ocultar(el.previousElementSibling); }
  function seccionDe(el){ return el ? el.closest("section") : null; }

  // ---------- Ortografía: lo que escriben "así nomás" se ve bien escrito ----------
  var ACENTOS = {
    aqui:"aquí", alla:"allá", ahi:"ahí", asi:"así", tambien:"también", ademas:"además", despues:"después", mas:"más", jamas:"jamás", segun:"según",
    dia:"día", dias:"días", ano:"año", anos:"años", cumpleanos:"cumpleaños", manana:"mañana", nino:"niño", ninos:"niños", senor:"señor", senora:"señora",
    jardin:"jardín", salon:"salón", cancion:"canción", canciones:"canciones", corazon:"corazón", relacion:"relación", ocasion:"ocasión",
    celebracion:"celebración", recepcion:"recepción", decision:"decisión", ilusion:"ilusión", pasion:"pasión", emocion:"emoción", union:"unión",
    rio:"río", musica:"música", pelicula:"película", peliculas:"películas", cafe:"café", ultima:"última", ultimo:"último", unica:"única", unico:"único",
    increible:"increíble", facil:"fácil", dificil:"difícil", rapido:"rápido", magico:"mágico", magica:"mágica", romantico:"romántico", romantica:"romántica",
    sabado:"sábado", miercoles:"miércoles", proposito:"propósito", compania:"compañía", vehiculo:"vehículo", ingles:"inglés", frances:"francés",
    mexico:"México", oaxaca:"Oaxaca", coctel:"cóctel", camion:"camión", avion:"avión", codigo:"código", telefono:"teléfono", habitacion:"habitación", cancun:"Cancún", merida:"Mérida", queretaro:"Querétaro", leon:"León", yucatan:"Yucatán", michoacan:"Michoacán", tulum:"Tulum",
    habia:"había", tenia:"tenía", sabia:"sabía", queria:"quería", decia:"decía", vivia:"vivía", habiamos:"habíamos", teniamos:"teníamos",
    estabamos:"estábamos", ibamos:"íbamos", eramos:"éramos", pidio:"pidió", dio:"dio", conocio:"conoció", llego:"llegó",
    invito:"invitó", empezo:"empezó", sorprendio:"sorprendió", arrodillo:"arrodilló", aceptacion:"aceptación", graduacion:"graduación", 
  };
  var NOMBRES = {
    jose:"José", maria:"María", sofia:"Sofía", lucia:"Lucía", andres:"Andrés", ramon:"Ramón", martin:"Martín", julian:"Julián", sebastian:"Sebastián",
    adrian:"Adrián", ivan:"Iván", ruben:"Rubén", hector:"Héctor", oscar:"Óscar", angel:"Ángel", raul:"Raúl", joaquin:"Joaquín", german:"Germán",
    simon:"Simón", nicolas:"Nicolás", tomas:"Tomás", matias:"Matías", elias:"Elías", jesus:"Jesús", monica:"Mónica", veronica:"Verónica", ines:"Inés",
    rocio:"Rocío", belen:"Belén", dario:"Darío", fabian:"Fabián", cristobal:"Cristóbal", agustin:"Agustín", benjamin:"Benjamín", valentin:"Valentín",
    victor:"Víctor", efrain:"Efraín", hernan:"Hernán", ramiro:"Ramiro", alejandro:"Alejandro", rene:"René", noe:"Noé", ana:"Ana", maribel:"Maribel",
    gonzalez:"González", hernandez:"Hernández", rodriguez:"Rodríguez", martinez:"Martínez", lopez:"López", perez:"Pérez", gomez:"Gómez",
    sanchez:"Sánchez", ramirez:"Ramírez", gutierrez:"Gutiérrez", diaz:"Díaz", alvarez:"Álvarez", jimenez:"Jiménez", dominguez:"Domínguez",
    vazquez:"Vázquez", velazquez:"Velázquez", mendez:"Méndez", nunez:"Núñez", garcia:"García", marquez:"Márquez", juarez:"Juárez", suarez:"Suárez",
    ibanez:"Ibáñez", fernandez:"Fernández", gonzales:"Gonzales", ruiz:"Ruiz", chavez:"Chávez", nava:"Nava", avila:"Ávila", cardenas:"Cárdenas",
    muñoz:"Muñoz", munoz:"Muñoz", nuñez:"Núñez", peña:"Peña", pena:"Peña", ordonez:"Ordóñez", pelaez:"Peláez", benitez:"Benítez", estevez:"Estévez",
    galvan:"Galván", beltran:"Beltrán", roman:"Román", guzman:"Guzmán", leon:"León", rios:"Ríos", rosales:"Rosales", castaneda:"Castañeda",
    briseno:"Briseño", saenz:"Sáenz", sainz:"Sainz", lazaro:"Lázaro", maximo:"Máximo", 
  };
  var MINUS = { de:1, del:1, la:1, las:1, los:1, y:1, e:1, el:1, en:1, a:1 };
  function conAcento(palabra, dic){
    var k = palabra.toLowerCase(), v = dic[k];
    if(!v) return palabra;
    if(palabra === palabra.toUpperCase() && palabra.length > 1) return v.toUpperCase();
    if(palabra.charAt(0) === palabra.charAt(0).toUpperCase()) return v.charAt(0).toUpperCase() + v.slice(1);
    return v;
  }
  // Nombres y lugares: "maria jose de la cruz" → "María José de la Cruz"
  function nombre(s){
    if(!s) return s;
    s = String(s).replace(/\s+/g, " ").trim();
    var i = 0;
    return s.replace(/[A-Za-zÀ-ÿñÑ]+/g, function(w){
      var k = w.toLowerCase(), primero = i++ === 0;
      if(!primero && MINUS[k]) return k;
      var v = NOMBRES[k] || ACENTOS[k] || k;
      return v.charAt(0).toUpperCase() + v.slice(1);
    });
  }
  // Textos: acentos comunes, mayúscula al inicio de cada oración y punto final
  function pulir(s){
    if(!s) return s;
    s = String(s).replace(/\s+/g, " ").replace(/\s+([,.;:!?])/g, "$1").replace(/([,.;:!?])(?=[A-Za-zÀ-ÿñÑ¡¿])/g, "$1 ").trim();
    s = s.replace(/[A-Za-zÀ-ÿñÑ]+/g, function(w){ return conAcento(w, ACENTOS); });
    s = s.replace(/\bdijo que si\b/gi, function(m){ return m.slice(0, -2) + "sí"; });
    s = s.replace(/(^|[.!?]\s+|[¡¿])([a-zà-ÿñ])/g, function(m, a, b){ return a + b.toUpperCase(); });
    if(/[A-Za-zÀ-ÿñÑ0-9)]$/.test(s)) s += ".";
    return s;
  }
  // Solo la primera letra en mayúscula (itinerario, menú, títulos cortos)
  function inicial(s){ if(!s) return s; s = String(s).replace(/\s+/g, " ").trim(); s = s.replace(/[A-Za-zÀ-ÿñÑ]+/g, function(w){ return conAcento(w, ACENTOS); }); return s.charAt(0).toUpperCase() + s.slice(1); }
  (function(){
    ["novia", "novio", "ceremonia_lugar", "recepcion_lugar"].forEach(function(k){ D[k] = nombre(D[k]); });
    ["ceremonia_dir", "recepcion_dir"].forEach(function(k){ D[k] = inicial(D[k]); });
    ["padres_novia", "padres_novio", "damas", "caballeros"].forEach(function(k){ D[k] = (D[k] || []).map(nombre); });
    (D.padrinos || []).forEach(function(x){ x.rol = inicial(x.rol); x.nombres = nombre(x.nombres); });
    (D.historia || []).forEach(function(x){ x.texto = pulir(x.texto); });
    (D.itinerario || []).forEach(function(x){ x.actividad = inicial(x.actividad); });
    (D.hoteles || []).forEach(function(x){ x.nombre = nombre(x.nombre); x.detalle = pulir(x.detalle); });
    var M = D.menu || {}; Object.keys(M).forEach(function(k){ M[k] = inicial(M[k]); });
    if(D.regalos && D.regalos.banco) D.regalos.banco = nombre(D.regalos.banco);
    D.porque = pulir(D.porque);
    document.title = D.novia + " & " + D.novio + " · Nos casamos";
  })();

  var tipoCeremonia = { religiosa: "Ceremonia religiosa", civil: "Ceremonia civil", religiosa_civil: "Ceremonia religiosa y civil", maya: "Boda espiritual", civil_maya: "Ceremonia civil y espiritual", simbolica: "Ceremonia simbólica" }[D.ceremonia_tipo] || "Ceremonia";
  // Código de vestimenta: "formal", "semiformal_noche", "playa_formal_dia"…
  var VESTIMENTA = (function(v){
    var m = /^(playa_)?(formal|semiformal)(_dia|_noche)?$/.exec(v || "") || [0, "", "formal", ""];
    var playa = !!m[1], formal = m[2] === "formal";
    var nombre = (playa ? "Playa " + m[2] : m[2].charAt(0).toUpperCase() + m[2].slice(1)) + (m[3] === "_dia" ? " de día" : m[3] === "_noche" ? " de noche" : "");
    if(playa) return [nombre, formal ? "Vestido largo y ligero" : "Vestido fresco", formal ? "Guayabera o traje de lino" : "Guayabera o camisa de lino"];
    return [nombre, formal ? "Vestido largo" : "Vestido de cóctel", formal ? "Traje y corbata" : "Traje, corbata opcional"];
  })(D.vestimenta);

  function colorDamas(c){ return c.replace(/^\s*(de\s+)?(color\s+)?/i, "").replace(/[.\s]+$/, "").toLowerCase(); }

  // ---------- Diseño: Rosa romántica minimalista (mariana-y-diego) ----------
  function rosaRomantica(){
    nombresConAmp($("#sobre .nombres"), "amp");
    var mono = $("#sobre .monograma text");
    if(mono){
      var primero = Array.prototype.filter.call(mono.childNodes, function(n){ return n.nodeType === 3 && n.nodeValue.trim(); })[0];
      if(primero) primero.nodeValue = D.novia.charAt(0).toUpperCase();
      var tsp = mono.querySelectorAll("tspan"); if(tsp.length > 1) tsp[tsp.length - 1].textContent = D.novio.charAt(0).toUpperCase();
      mono.parentNode.setAttribute("aria-label", D.novia.charAt(0) + " y " + D.novio.charAt(0));
    }
    nombresConAmp($(".portada h1"));
    txt($(".portada .fecha"), fechaLarga(D.fecha));

    // Padres, padrinos, damas y caballeros
    var padres = $("#padres .padres"), cajas = padres ? $$(":scope > div", padres) : [];
    [[cajas[0], D.padres_novia], [cajas[1], D.padres_novio]].forEach(function(x){ if(!x[0]) return; if(x[1] && x[1].length) lineas($("p", x[0]), x[1]); else ocultar(x[0]); });
    if(!(D.padres_novia || []).length && !(D.padres_novio || []).length) ocultarConTitulo(padres);

    var padrinos = $("#padres .padrinos");
    if((D.padrinos || []).length){
      var porRol = {};
      $$(":scope > div", padrinos).forEach(function(c){ porRol[($("small", c).textContent || "").toLowerCase()] = c; });
      repetir(padrinos, D.padrinos, function(n, it){
        var modelo = porRol[it.rol.toLowerCase()];
        if(modelo){ var ico = $(".ico", modelo), mio = $(".ico", n); if(ico && mio) mio.innerHTML = ico.innerHTML; }
        txt($("small", n), it.rol); txt($("p", n), it.nombres);
      });
    } else ocultarConTitulo(padrinos);

    var honor = $("#padres .honor"), hc = honor ? $$(":scope > div", honor) : [];
    [[hc[0], D.damas], [hc[1], D.caballeros]].forEach(function(x){ if(!x[0]) return; if(x[1] && x[1].length) lineas($("p", x[0]), x[1]); else ocultar(x[0]); });
    if(!(D.damas || []).length && !(D.caballeros || []).length){ ocultar(honor); ocultar($("#padres .honor-tit")); }
    if(!(D.padres_novia || []).length && !(D.padres_novio || []).length && !(D.padrinos || []).length && !(D.damas || []).length && !(D.caballeros || []).length) ocultar($("#padres"));

    // Historia
    var linea = $(".historia .linea");
    if((D.historia || []).length){
      // Al final siempre: ¡Nos casamos! con la fecha de la boda
      var hist = D.historia.concat([{ anio: (D.fecha || "").slice(0, 4), titulo: "¡Nos casamos!", texto: "Y el " + fechaLarga(D.fecha) + " queremos celebrarlo contigo." }]);
      // Iconos del diseño: 0 conocerse · 1 citas y novios · 2 hogar · 3 anillo
      var icos = $$(".momento .ico-hist", linea).map(function(e){ return e.innerHTML; });
      var ICO = [/conocimos/i, /cita|beso|novios|te amo/i, /hogar|vivir/i, /dijo que s|casamos|pedida|anillo/i];
      repetir(linea, hist, function(n, it){
        var k = 1; ICO.some(function(re, j){ if(re.test(it.titulo)){ k = j; return true; } return false; });
        if(icos[k]) $(".ico-hist", n).innerHTML = icos[k];
        txt($(".anio", n), it.anio); if(!it.anio) ocultar($(".anio", n));
        txt($("h3", n), it.titulo);
        if(it.texto) txt($("p", n), it.texto); else ocultar($("p", n));
      });
    } else ocultar($("section.historia"));

    // La bendición y el versículo solo van en boda religiosa
    if(!/religiosa/.test(D.ceremonia_tipo)) ["#bienvenida .eyebrow", "#bienvenida .frase", "#bienvenida .cita"].forEach(function(s){ ocultar($(s)); });

    // Palabras de los novios: solo si las escribieron
    nombresConAmp($("#palabras .firma"), "amp");
    if(D.palabras === "") ocultar($("#palabras"));
    else if(D.palabras){
      var cierre = $("#palabras .cierre");
      $$("#palabras .carta-novios > p:not(.cierre)").forEach(function(p){ p.remove(); });
      D.palabras.split(/\n+/).forEach(function(t){ if(!t.trim()) return; var p = document.createElement("p"); p.textContent = /[:,]$/.test(t.trim()) ? t.trim() : pulir(t); cierre.parentNode.insertBefore(p, cierre); });
    }

    // Itinerario
    if((D.itinerario || []).length){
      var ICONOS = [/ceremonia|misa|iglesia/i, /hielo|c[oó]ctel|brindis|bienvenida/i, /entrada|recepci/i, /cena|comida|pastel|postre/i, /vals|baile|fiesta|mariachi|ramo|hora loca|show|m[uú]sica|dj/i, /chilaquil|tornafiesta|bye|fin|despedida/i];
      var iconos = $$("ul.itinerario li .punto").map(function(p){ return p.innerHTML; });
      repetir($("ul.itinerario"), D.itinerario, function(n, it){
        txt($("time", n), it.hora); txt($("span", n), it.actividad);
        var k = -1; ICONOS.some(function(re, j){ if(re.test(it.actividad)){ k = j; return true; } return false; });
        if(k >= 0 && iconos[k] && $(".punto", n)) $(".punto", n).innerHTML = iconos[k];
      });
    } else ocultar($(".itinerario-sec"));

    // Menú
    var M = D.menu || {}, platillos = $$("#menu .platillo"), claves = ["entrada", "crema", "fuerte", "postre"], alguno = false;
    platillos.forEach(function(pl, i){
      var v = M[claves[i]];
      if(v){ alguno = true; txt($("h3", pl), v); ocultar($("p", pl)); }
      else { ocultar(pl); var sep = pl.nextElementSibling; if(sep && sep.classList.contains("menu-sep")) ocultar(sep); }
    });
    var beb = $("#menu .menu-bebidas");
    if(M.bebidas){ alguno = true; var b = $("b", beb); beb.textContent = ""; beb.appendChild(b); beb.appendChild(document.createTextNode(M.bebidas)); }
    else { ocultar(beb); }
    var seps = $$("#menu .menu-sep").filter(function(s){ return s.style.display !== "none"; });
    if(!M.bebidas && seps.length) ocultar(seps[seps.length - 1]);
    if(!alguno) ocultar($("#menu"));

    // Vestimenta
    var vest = $("section.vestimenta");
    if(vest && D.vestimenta === "") ocultar(vest);
    else if(vest){
      // Colores: blanco para la novia, el de las damas si lo dijeron, y los demás libres
      txt($(".nota", vest), "El blanco y sus tonos están reservados para la novia." + (D.damas_color ? " Las damas van de " + colorDamas(D.damas_color) + "." : "") + " Todos los colores restantes están disponibles.");
      txt($(".reveal h3", vest), VESTIMENTA[0]);
      $$(".colores", vest).forEach(ocultar);
      $$(".dress > div", vest).forEach(function(c){ ocultar($("h3", c)); ocultar($("p", c)); });   // los dibujos son los del diseño
    }

    // Dónde y cuándo
    txt($("#eventos .eyebrow"), fechaConDia(D.fecha));
    var ev = $$("#eventos .evento");
    [[ev[0], tipoCeremonia, D.hora, D.ceremonia_lugar, D.ceremonia_dir], [ev[1], "Recepción", D.recepcion_hora || D.hora, D.recepcion_lugar, D.recepcion_dir]].forEach(function(x){
      var e = x[0]; if(!e) return;
      txt($(".info .eyebrow", e), x[1]); txt($(".hora", e), hora12(x[2]));
      txt($("h3", e), x[3]);
      var p = $(".info > p:not(.eyebrow)", e); if(x[4]) txt(p, x[4]); else ocultar(p);
      var a = $("a.btn", e); if(a) a.href = mapa(x[3], x[4]);
    });

    // ¿Por qué este lugar?
    var razones = D.razones || [], caja = $("#lugar .razones");
    if(!D.porque && !razones.length) ocultar($("#lugar"));
    else {
      if(D.porque) txt($("#lugar .lugar-texto"), D.porque); else ocultar($("#lugar .lugar-texto"));
      if(razones.length){
        // Iconos del diseño: 0 corazón en el mapa · 1 atardecer · 2 árbol
        var icoR = $$(".ico", caja).map(function(e){ return e.innerHTML; });
        var REL = [/conoc|amor|pedid|familia|primer/i, /atardecer|sol|cielo|vista|mar|playa/i, /espacio|jard[ií]n|[aá]rbol|natural|campo|verde/i];
        repetir(caja, razones, function(n, t, i){
          var k = 0; REL.some(function(re, j){ if(re.test(t)){ k = j; return true; } return false; });
          $(".ico", n).innerHTML = icoR[k]; txt($("h3", n), inicial(t)); ocultar($("p", n));
        });
        if(razones.length < 3 && window.matchMedia("(min-width:761px)").matches) caja.style.gridTemplateColumns = "repeat(" + razones.length + ",1fr)";
      } else ocultar(caja);
    }

    // Hospedaje
    var hoteles = $(".hoteles");
    if((D.hoteles || []).length){
      repetir(hoteles, D.hoteles, function(n, it){
        txt($("h3", n), it.nombre);
        var p = $("p", n); if(it.detalle) txt(p, it.detalle); else ocultar(p);
        var a = $("a", n); if(it.link){ a.href = it.link; a.target = "_blank"; a.rel = "noopener"; a.removeAttribute("onclick"); } else ocultar(a);
      });
    } else ocultar(seccionDe(hoteles));

    // Galería
    var gal = $(".galeria"), nf = (C.fotos || []).length;
    if(gal && nf){
      repetir(gal, C.fotos, function(n, url){ n.href = url; var im = $("img", n); im.src = url; im.alt = "Foto de " + D.novia + " y " + D.novio; });
      if(nf < 4){
        // Pocas fotos: que llenen bien el espacio
        $$("a", gal).forEach(function(a){ a.classList.remove("alta", "ancha"); });
        gal.style.gridTemplateColumns = "repeat(" + nf + ", 1fr)";
        gal.style.gridAutoRows = nf === 1 ? "min(70vh, 460px)" : "min(56vh, 380px)";
        if(nf === 1){ gal.style.maxWidth = "560px"; gal.style.marginLeft = gal.style.marginRight = "auto"; }
      }
    } else if(gal) ocultar(seccionDe(gal));

    // Mesa de regalos
    var R = D.regalos || {}, hay = false;
    $$(".regalos-grid .regalo").forEach(function(r){
      var t = ($("h3", r).textContent || "").toLowerCase(), a = $("a.btn, button.btn", r), dato = $(".dato", r);
      if(t.indexOf("liverpool") === 0){
        if(R.liverpool){ hay = true; txt(dato, R.liverpool); } else ocultar(r);
      } else if(t.indexOf("amazon") === 0){
        if(R.amazon){ hay = true; txt(dato, D.novia + " & " + D.novio); if(a) a.href = R.amazon; } else ocultar(r);
      } else if(t.indexOf("lluvia") === 0){
        if(R.sobres) hay = true; else ocultar(r);
      } else if(t.indexOf("luna") === 0){
        if(R.luna){ hay = true; var l = $("#link-luna") || a; if(l){ l.href = R.luna; l.target = "_blank"; l.rel = "noopener"; } } else ocultar(r);
      } else if(t.indexOf("transferencia") === 0){
        if(R.clabe){ hay = true; txt($("p", r), R.banco || "Transferencia"); txt(dato, "CLABE " + R.clabe.replace(/(\d{4})(?=\d)/g, "$1 ")); if(a) a.setAttribute("data-copiar", R.clabe); } else ocultar(r);
      }
    });
    if(!hay) ocultar(seccionDe($(".regalos-grid")));

    // Confirmación: general (sin pases) o personalizada (?para=Familia López&pases=4)
    var Q = new URLSearchParams(location.search), para = (Q.get("para") || "").trim().slice(0, 60);
    if(!Q.get("pases")){
      window.IDB_GENERAL = true;
      ocultar($("#rsvp .pase"));
      // El diseño llena "¿Cuántas personas?" hasta 4; en la general va de 1 a 10
      document.addEventListener("DOMContentLoaded", function(){
        var sp = $("#f-pases"); if(!sp) return;
        sp.innerHTML = ""; for(var i = 1; i <= 10; i++){ var o = document.createElement("option"); o.value = o.textContent = i; sp.appendChild(o); }
      });
    }
    if(para){
      var card = $("#sobre .sobre-card"), nom = $("#sobre .nombres");
      if(card && nom){
        var pp = document.createElement("p"); pp.className = "para"; pp.textContent = "Para";
        var pi = document.createElement("p"); pi.className = "invitado"; pi.textContent = nombre(para);
        nom.parentNode.insertBefore(pp, nom); nom.parentNode.insertBefore(pi, nom);
      }
      var fn = $("#f-nombre"); if(fn) fn.value = nombre(para);
    }
    var lim = $("#rsvp .limite");
    if(D.limite){ var b2 = $("b", lim); txt(b2, fechaLarga(D.limite)); } else ocultar(lim);
    if(!D.adultos) ocultar($("#rsvp .adultos"));
    // Sin confirmaciones por WhatsApp: se quita la sección (o queda solo el aviso de adultos)
    if(D.confirmar === false){
      if(D.adultos) ["#rsvp .eyebrow", "#rsvp h2", "#rsvp .pase", "#rsvp .limite", "#rsvp form"].forEach(function(s){ ocultar($(s)); });
      else ocultar($("#rsvp"));
    }

    // Hashtag
    var ht = $(".hashtag");
    if(D.hashtag) txt(ht, D.hashtag); else ocultar(seccionDe(ht));

    txt($("section.final p"), (D.novia + " & " + D.novio).toUpperCase());
  }

  if(window.IDB_SEC) window.IDB_SEC.marcar();
  var DISENOS = { "mariana-y-diego": rosaRomantica };
  if(DISENOS[C.diseno]) DISENOS[C.diseno]();
  else if(window.IDB_LLENAR) window.IDB_LLENAR({ C: C, D: D, $: $, $$: $$, txt: txt, ocultar: ocultar, lineas: lineas, mapa: mapa, hora12: hora12, nombre: nombre, pulir: pulir, inicial: inicial,
    fechaLarga: fechaLarga, cap: function(s){ return s.charAt(0).toUpperCase() + s.slice(1); }, vestimenta: VESTIMENTA, tipoCeremonia: tipoCeremonia, colorDamas: colorDamas });
  $$(".haz-la-tuya").forEach(function(e){ e.remove(); });
  if(C.video && window.IDB_SEC) window.IDB_SEC.video(C.video);
  if(window.IDB_EST) window.IDB_EST.textos(D.textos);
  if(window.IDB_FOT) window.IDB_FOT.aplicar(D.fotos_ed, D.enlaces, C.api);
  if(window.IDB_SEC) window.IDB_SEC.aplicar(D.secciones);

  // ---------- Hospedaje: dibujo, nombre y texto siempre al centro de su tarjeta ----------
  var hoCss = document.createElement("style"); hoCss.className = "idb-css";
  hoCss.textContent = ".hoteles,.hotel,.hotel *{text-align:center!important}.hotel,.hotel>.cuerpo{align-items:center!important}.hotel,.hotel>.cuerpo{flex-direction:column}.hotel{justify-content:center}.hotel .ico{margin-left:auto!important;margin-right:auto!important;flex:none!important}.hotel>div:not(.ico):not(.img):not(.foto):not(.hotel-foto){width:100%}" + (C.diseno === "daniela-y-alejandro" ? ".hotel{justify-content:flex-end}" : C.diseno === "natalia-y-gabriel" ? ".hotel .ico{width:58px}" : "");
  document.head.appendChild(hoCss);

  // ---------- Si en el último renglón sobra una persona, un regalo o un hotel, va en medio ----------
  var enMedio = document.createElement("style"); enMedio.className = "idb-css";
  enMedio.textContent = ".idb-centrado,.idb-centrado *{text-align:center!important}.idb-centrado *{justify-content:center}.idb-centrado>*{margin-left:auto;margin-right:auto}.idb-hueco{display:none!important}.idb-fila{grid-template-columns:var(--idb-solo)!important}.idb-solo{grid-template-columns:var(--idb-solo)!important;justify-content:center!important}.idb-solo>*{grid-column:1!important;grid-row:auto!important}.idb-medio{display:flex!important;flex-wrap:wrap!important;justify-content:center!important}.idb-medio>*{flex:0 0 var(--idb-ancho)!important;width:auto!important;max-width:var(--idb-ancho)!important;min-width:0!important;box-sizing:border-box}";
  document.head.appendChild(enMedio);
  function centrar(g){
    g.classList.remove("idb-medio"); var c = getComputedStyle(g); if(c.display !== "grid") return;
    var cols = c.gridTemplateColumns.split(" ").map(parseFloat).filter(function(x){ return x > 0; }), n = cols.length;
    if(n < 2 || Math.max.apply(null, cols) - Math.min.apply(null, cols) > 2) return;
    var h = $$(":scope > *", g).filter(function(e){ var s = getComputedStyle(e); return s.display !== "none" && s.position !== "absolute"; });
    // Una tarjeta que el diseño manda a todo lo ancho (luna de miel) también va del tamaño de las demás
    var entera = h.some(function(e){ return getComputedStyle(e).gridColumnEnd === "-1"; });
    if(!h.length || (h.length % n === 0 && !entera) || h.some(function(e){ var s = getComputedStyle(e); return /span [2-9]/.test(s.gridColumnStart + s.gridColumnEnd + s.gridRowStart + s.gridRowEnd); })) return;
    g.style.setProperty("--idb-ancho", "calc((100% - " + (parseFloat(c.columnGap) || 0) * (n - 1) + "px)/" + n + " - .1px)"); g.classList.add("idb-medio");
  }
  // Galería: si las últimas fotos dejan un hueco abajo, se ensanchan hasta llenarlo
  function llenarGaleria(g){
    $$(".idb-ancha", g).forEach(function(e){ e.classList.remove("idb-ancha"); e.style.gridColumn = e.style.gridRow = ""; });
    if(getComputedStyle(g).display !== "grid" || !g.getClientRects().length) return;
    var f = $$(":scope > *", g).filter(function(e){ return getComputedStyle(e).display !== "none"; }), n = getComputedStyle(g).gridTemplateColumns.split(" ").length, u = f[f.length - 1], v = f[f.length - 2], i, j;
    function tramo(a, b){ var m = /span (\d+)/.exec(a + " " + b); return m ? +m[1] : 1; }
    function huecos(){ return getComputedStyle(g).gridTemplateRows.split(" ").length * n - f.reduce(function(t, e){ var s = getComputedStyle(e); return t + tramo(s.gridColumnStart, s.gridColumnEnd) * tramo(s.gridRowStart, s.gridRowEnd); }, 0); }
    function pon(e, k){ e.classList.toggle("idb-ancha", !!k); e.style.gridColumn = k ? "span " + k : ""; e.style.gridRow = k ? "span 1" : ""; }
    if(n < 2 || f.length < 3 || !huecos()) return; var mejor = null;
    for(j = 0; j <= n; j++){ pon(v, j); for(i = 1; i <= n; i++){ pon(u, i); if(!huecos() && (!mejor || g.offsetHeight < mejor[2] - 2)) mejor = [j, i, g.offsetHeight]; } }
    pon(v, mejor ? mejor[0] : 0); pon(u, mejor ? mejor[1] : 0);
  }
  // Al quitar algo, lo que queda se reparte el espacio: nunca queda el hueco
  function sinHueco(g){
    if(g.closest("svg,.galeria,.carrusel,#carrusel")) return; var c = getComputedStyle(g); if(!/grid|flex/.test(c.display)) return;
    var h = $$(":scope > *", g).filter(function(e){ var s = getComputedStyle(e); return s.display !== "none" && s.position !== "absolute"; });
    var raya = h.filter(function(e){ return !e.textContent.trim() && !e.matches("img,svg,input,select,textarea,video") && !e.querySelector("img,svg,input,select,textarea,video"); });
    if(raya.length && h.length - raya.length <= raya.length) raya.forEach(function(e){ e.classList.add("idb-hueco"); h.splice(h.indexOf(e), 1); });   // la línea que separaba dos cosas
    if(c.display !== "grid" || !h.length) return;
    var cols = c.gridTemplateColumns.split(" ").map(parseFloat); if(cols.length < 2) return;
    if(h.length > 1){ if(h.length < cols.length && Math.max.apply(null, cols) - Math.min.apply(null, cols) > 2){ g.style.setProperty("--idb-solo", "repeat(" + h.length + ",minmax(0,1fr))"); g.classList.add("idb-fila"); } else centrar(g); return; }
    var ancho = g.closest("form") ? 100 : Math.min(100, Math.max.apply(null, cols) / (g.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight)) * 100);
    g.style.setProperty("--idb-solo", "minmax(0," + ancho.toFixed(2) + "%)"); g.classList.add("idb-solo");
  }
  function centrarTodo(){ $$(".idb-guarda").forEach(function(e){ e.classList.remove("idb-guarda"); }); $$(".idb-fila,.idb-solo,.idb-hueco,.idb-medio").forEach(function(e){ e.classList.remove("idb-fila", "idb-solo", "idb-hueco", "idb-medio"); }); repartir(); var ya = []; $$(".idb-fuera").forEach(function(e){ var g = e.parentElement; if(g && ya.indexOf(g) < 0){ ya.push(g); if(!guardar(g)) sinHueco(g); } }); sinFoto(); }
  // Un renglón de una lista (22:00 · Baile): lo que queda no se mueve, para que siga parejo con los demás renglones
  function guardar(g){
    if(getComputedStyle(g).display !== "grid" || g.closest("form,svg")) return false; var c = g.classList[0], p = g.parentElement; if(!c && g.tagName !== "LI" || !p || !/\d/.test(g.textContent)) return false;
    var h = $$(":scope > *", p).filter(function(x){ return x !== g && x.tagName === g.tagName && (!c || x.classList.contains(c)) && x.children.length === g.children.length && getComputedStyle(x).display === "grid"; }); if(!h.length) return false;
    var cols = getComputedStyle(h[0]).gridTemplateColumns.split(" ").map(parseFloat); if(cols.length < 2 || Math.max.apply(null, cols) - Math.min.apply(null, cols) < 3 || !$$(":scope > *", g).some(function(x){ return !x.classList.contains("idb-fuera") && x.textContent.trim(); })) return false;
    $$(":scope > .idb-fuera", g).forEach(function(x){ x.classList.add("idb-guarda"); }); return true;
  }
  // Si junto al texto iba una foto que ya no está, el texto se va al centro
  function sinFoto(){
    $$(".idb-centrado").forEach(function(e){ e.classList.remove("idb-centrado"); });
    $$("section").forEach(function(sec){
      var t = $("h2,.titulo", sec); if(!t || !t.getClientRects().length || getComputedStyle(t).textAlign !== "center") return;
      $$("div,article", sec).forEach(function(g){
        if(g.offsetWidth < 240 || getComputedStyle(g).display !== "grid" || g.closest("form,svg,.galeria,.carrusel,#carrusel")) return;
        var h = $$(":scope > *", g).filter(function(e){ return e.getClientRects().length && getComputedStyle(e).position !== "absolute"; });
        if(h.length !== 1 || !h[0].textContent.trim() || g.contains(t) || !/start|left/.test(getComputedStyle(h[0]).textAlign)) return;
        g.classList.add("idb-centrado"); sinHueco(g);
      });
    });
  }
  function repartir(){ $$(".galeria").forEach(llenarGaleria); $$(".padres,.padrinos,.cortejo,.honor,.personas,.regalos,.regalos-grid,.opciones,.polaroids,.hoteles,.linea,.polas,.programa,.lugares").forEach(centrar); }
  window.IDB_CENTRAR = centrarTodo;

  // ---------- Todo cabe: con cualquier texto, letra o emoji, nada se corta ni se sale de su cuadro ----------
  // Primero se le da su espacio; si no alcanza, la letra se hace un poco más chica
  var tocados = [], EMOJI = /(?:\ud83c[\udc00-\udfff]|\ud83d[\udc00-\udfff]|\ud83e[\udc00-\udfff]|[\u2600-\u27bf]\ufe0f)/;
  function pon(e, p, v){ var t = tocados.filter(function(x){ return x[0] === e && x[1] === p; })[0]; if(!t) tocados.push([e, p, e.style.getPropertyValue(p), e.style.getPropertyPriority(p)]); e.style.setProperty(p, v, "important"); }
  function redondo(e, k){ var r = k.borderTopLeftRadius, w = e.offsetWidth, h = e.offsetHeight; return w > 24 && Math.abs(w - h) < w * .2 && (r === "50%" || parseFloat(r) >= Math.min(w, h) / 2 - 1); }
  function pintado(k){ return k.backgroundImage !== "none" || !/^(transparent|rgba\(\d+, \d+, \d+, 0\))$/.test(k.backgroundColor) || parseFloat(k.borderTopWidth) > 0; }
  var rgo = document.createRange();
  function letrasDe(e){ var a = null; [].forEach.call(e.childNodes, function(n){ if(n.nodeType !== 3 || !n.nodeValue.trim()) return; rgo.selectNodeContents(n); [].forEach.call(rgo.getClientRects(), function(q){ if(!q.width) return; if(!a) a = { l: q.left, r: q.right, t: q.top, b: q.bottom }; else { a.l = Math.min(a.l, q.left); a.r = Math.max(a.r, q.right); a.t = Math.min(a.t, q.top); a.b = Math.max(a.b, q.bottom); } }); }); return a; }
  // Los cuadros que limitan a un texto
  function limites(e){
    var r = [], p = e, k; for(; p && p !== document.body; p = p.parentElement){
      k = getComputedStyle(p); if(/auto|scroll/.test(k.overflowX)) return null; if(k.display === "inline") continue;
      if(redondo(p, k) && pintado(k)) r.push([p, 1]); else if(p !== e && p.offsetWidth < innerWidth * .97 && (pintado(k) || k.overflowX !== "visible")) r.push([p, 0]);
      if(/^(SECTION|MAIN|FOOTER|HEADER)$/.test(p.tagName) || k.position === "fixed") break;
    } return r;
  }
  function sobra(e, lim){
    var a = letrasDe(e), W = document.documentElement.clientWidth, m = 0; if(!a) return 0; m = Math.max(4 - a.l, a.r - W + 4);
    var al = parseFloat(getComputedStyle(e).fontSize), quita = Math.max(0, Math.min((a.b - a.t - al) / 2, al * .3)), t = a.t + quita, b = a.b - quita;
    lim.forEach(function(x){
      var q = x[0].getBoundingClientRect(), i = 0; if(!q.width) return;
      if(x[1]){ var R = q.width / 2, cy = (q.top + q.bottom) / 2, h = Math.min(R, Math.max(Math.abs(t - cy), Math.abs(b - cy))); i = R - Math.sqrt(R * R - h * h) + Math.min(4, R * .08); } else i = 2;
      m = Math.max(m, q.left + i - a.l, a.r - q.right + i); if(x[1] || getComputedStyle(x[0]).overflowY !== "visible") m = Math.max(m, q.top - t, b - q.bottom);
    }); return m;
  }
  function soltar(){
    tocados.forEach(function(t){ if(t[2]) t[0].style.setProperty(t[1], t[2], t[3]); else t[0].style.removeProperty(t[1]); }); tocados = [];
  }
  function caber(){
    soltar();
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, l = [];
    while((n = w.nextNode())){ var e = n.parentElement; if(!n.nodeValue.trim() || l.indexOf(e) >= 0 || !e.getClientRects().length || e.closest("script,style,noscript,svg,select,textarea,.idb-ui,.idb-barra,.idb-panel,.idb-otros,#toast,#lightbox,.particulas,.creditos")) continue; l.push(e); }
    // Letra con degradado: su orilla recortaba los rabitos de la manuscrita y no dejaba ver los emojis
    l.map(function(e){ for(var p = e, i = 0; p && i < 4; i++, p = p.parentElement){ var k = getComputedStyle(p); if(/text/.test(k.webkitBackgroundClip || k.backgroundClip || "")) return [p, k.backgroundImage, k.marginTop, k.marginBottom, k.marginLeft, k.marginRight, k.paddingTop, k.paddingBottom, k.paddingLeft, k.paddingRight, parseFloat(k.fontSize), k.display]; } return null; }).forEach(function(d, i, T){
      if(!d || T.slice(0, i).some(function(o){ return o && o[0] === d[0]; })) return; var e = d[0];
      if(EMOJI.test(e.textContent)){ var c = (d[1].match(/rgba?\([^)]+\)/g) || []), m = c[Math.floor(c.length / 2)]; if(m){ pon(e, "background", "none"); pon(e, "color", m); pon(e, "-webkit-text-fill-color", m); } return; }
      var y = d[10] * .22, x = d[10] * .16; if(d[11] === "inline"){ pon(e, "padding", y + "px " + x + "px"); pon(e, "margin", "0 " + -x + "px"); return; }
      [["top", 2, 6, y], ["bottom", 3, 7, y], ["left", 4, 8, x], ["right", 5, 9, x]].forEach(function(z){ pon(e, "padding-" + z[0], parseFloat(d[z[2]]) + z[3] + "px"); pon(e, "margin-" + z[0], parseFloat(d[z[1]]) - z[3] + "px"); });
    });
    l.forEach(function(e){
      var lim = limites(e); if(!lim || sobra(e, lim) <= 1) return; var k = getComputedStyle(e), f0 = parseFloat(k.fontSize), f = f0, corrido = k.whiteSpace === "nowrap" || k.whiteSpace === "pre";
      var red = lim.filter(function(x){ return x[1]; })[0], junto = red ? l.filter(function(o){ return red[0].contains(o); }) : [e], ini = junto.map(function(o){ return parseFloat(getComputedStyle(o).fontSize); });
      if(red && red[0].children.length < 6){ var g = 0, W = red[0].offsetWidth, H = red[0].offsetHeight; while(g < .24 && junto.some(function(o){ return sobra(o, lim) > 1; })){ g += .06; pon(red[0], "width", W * (1 + g) + "px"); pon(red[0], "height", H * (1 + g) + "px"); pon(red[0], "flex-shrink", "0"); } }
      var esp = parseFloat(k.letterSpacing); if(esp > 1 && !red && sobra(e, lim) > 1) pon(e, "letter-spacing", esp * .45 + "px");
      while(f > f0 * .6 && junto.some(function(o){ return sobra(o, lim) > 1; })){ f *= .95; junto.forEach(function(o, i){ pon(o, "font-size", ini[i] * f / f0 + "px"); }); }
      if(sobra(e, lim) > 1 && !red){ pon(e, "white-space", "normal"); pon(e, "overflow-wrap", "anywhere"); if(!corrido || sobra(e, lim) > 1) while(f > f0 * .55 && sobra(e, lim) > 1){ f *= .95; pon(e, "font-size", f + "px"); } }
    });
  }
  function caberYa(){ clearTimeout(caberYa.t); caberYa.t = setTimeout(caber, 120); }
  window.IDB_CABE = caberYa; caberYa.soltar = function(){ soltar(); caberYa(); }; document.addEventListener("DOMContentLoaded", caberYa); window.addEventListener("load", caberYa);
  if(document.fonts){ if(document.fonts.ready) document.fonts.ready.then(caberYa); if(document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", caberYa); }
  centrarTodo(); document.addEventListener("DOMContentLoaded", centrarTodo); window.addEventListener("load", centrarTodo);
  var anchoVisto = window.innerWidth; window.addEventListener("resize", function(){ if(window.innerWidth !== anchoVisto){ anchoVisto = window.innerWidth; centrarTodo(); caberYa(); } });

  // ---------- Barra de la pareja, parte borrosa y pago ----------
  if(!C.duena) return;
  var css = document.createElement("style");
  css.textContent =
    ".idb-borroso{filter:blur(9px);pointer-events:none;user-select:none;-webkit-user-select:none}" +
    ".idb-borroso::before,.idb-borroso::after,.idb-borroso *,.idb-borroso *::before,.idb-borroso *::after{animation:none!important}" +   // sin esto el celular recalcula lo borroso a cada instante
    ".idb-panel{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:99999;width:min(94vw,460px);background:#fff;color:#3a1230;border-radius:22px;box-shadow:0 18px 50px rgba(58,18,48,.28);padding:20px 20px 18px;font:15px/1.45 Jost,system-ui,sans-serif;text-align:center;border:1px solid #f6d3e8}" +
    ".idb-panel h3{font:500 1.35rem/1.2 'Bodoni Moda','Cormorant Garamond',serif;margin:0 0 6px;color:#3a1230}" +
    ".idb-panel p{margin:0 0 12px;color:#7a5a6e;font-size:.9rem}" +
    ".idb-paq{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px}" +
    ".idb-paq button{border:1.5px solid #f3b6d9;background:#fff6fb;color:#3a1230;border-radius:16px;padding:12px 8px;font:inherit;cursor:pointer}" +
    ".idb-paq button b{display:block;font-size:1.25rem;color:#c2418f}" +
    ".idb-elegir{display:block;margin-top:9px;background:#c2418f;color:#fff;border-radius:99px;padding:9px 6px;font-weight:600;font-size:.92rem}.idb-paq button:hover .idb-elegir{background:#a93379}" +
    ".idb-paq button.dest{background:#fec0e7;border-color:#fec0e7}" +
    ".idb-paq button:disabled{opacity:.6;cursor:wait}" +
    ".idb-mini{margin-top:10px;font-size:.8rem;color:#9a7f90}.idb-mini a{color:#c2418f}" +
    ".idb-barra{position:fixed;top:0;left:0;right:0;z-index:99999;background:#3a1230;color:#fff;font:14px/1.4 Jost,system-ui,sans-serif;padding:10px 14px;display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;text-align:center}" +
    ".idb-barra button,.idb-barra a{background:#fec0e7;color:#3a1230;border:0;border-radius:99px;padding:7px 14px;font:inherit;font-weight:600;text-decoration:none;cursor:pointer}" +
    ".idb-cerrar{position:absolute;top:6px;right:8px;width:36px;height:36px;background:none;border:0;font-size:1.6rem;line-height:1;color:#9a7f90;cursor:pointer}" +
    ".idb-campo{display:block;width:100%;font:inherit;border:1.5px solid #f3b6d9;border-radius:14px;padding:11px 14px;margin:0 0 10px;background:#fff;color:#3a1230}" +
    ".idb-enviar .idb-paq button{padding:13px 8px;font-weight:600}" +
    ".idb-otros{position:fixed;left:50%;top:12px;transform:translate(-50%,-80px);z-index:99998;background:rgba(255,255,255,.95);color:#3a1230;border:1px solid #f3b6d9;border-radius:99px;padding:9px 18px;font:500 14px Jost,system-ui,sans-serif;text-decoration:none;box-shadow:0 8px 22px rgba(58,18,48,.16);transition:transform .35s ease;white-space:nowrap}.idb-otros.on{transform:translate(-50%,0)}" +
    ".idb-abrir{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));z-index:99998;background:#fff;color:#3a1230;border:1px solid #f6d3e8;border-radius:99px;padding:6px 6px 6px 18px;font:500 14px/1.2 Jost,system-ui,sans-serif;box-shadow:0 8px 22px rgba(58,18,48,.25);cursor:pointer;display:none;align-items:center;gap:12px;white-space:nowrap}.idb-abrir b{background:#fec0e7;border-radius:99px;padding:11px 18px;font-weight:600}.idb-abrir.on{display:flex}body.idb-porpagar :is(#musica,.musica){margin-bottom:66px!important}" +
    ".idb-panel{transition:transform .4s ease,opacity .4s ease}.idb-panel.oculto{opacity:0;transform:translate(-50%,120%);pointer-events:none}";
  document.head.appendChild(css);

  function aviso(t){ var tt = document.getElementById("toast"); if(tt){ tt.textContent = t; tt.classList.add("on"); setTimeout(function(){ tt.classList.remove("on"); }, 2600); } else alert(t); }
  function copiar(t, msg){ (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function(){ aviso(msg); }, function(){ prompt("Copia tu enlace:", t); }); }

  if(C.pagada){
    var barra = document.createElement("div"); barra.className = "idb-barra";
    barra.appendChild(document.createTextNode(C.pago === "listo" ? (C.deluxe ? "¡Tu pago está listo! Ya tienes Deluxe." : C.premium ? "¡Ya está pagado! Ya tienes Premium." : "¡Ya está pagado! Tu invitación ya está lista para compartir.") : C.pago === "pendiente" && (C.mejora || C.a_deluxe) ? "Tu pago está en proceso. En cuanto se confirme, cambia a " + (C.mejora ? "Premium" : "Deluxe") + " sola." : C.pago === "fallo" && (C.mejora || C.a_deluxe) ? "El pago no se completó. Puedes intentarlo de nuevo." : "Tu invitación está lista para compartir."));
    var bg = document.createElement("button"); bg.textContent = "Invitación general";
    var bp = document.createElement("button"); bp.textContent = "Con nombre y pases";
    barra.appendChild(bg); barra.appendChild(bp);
    // Color, letras y textos (editor.js)
    if(window.IDB_EST){
      var be = document.createElement("button"), abrirEditor = null; be.textContent = "Editar mi invitación"; barra.appendChild(be);
      be.onclick = function(){ cajaEnv.classList.add("oculto"); if(!abrirEditor) abrirEditor = window.IDB_EDITOR(C, aviso); abrirEditor(); };
      if(/^#(editar|tarjeta)$/.test(location.hash)){ var yaEd = function(){ setTimeout(function(){ be.click(); }, 500); }; if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", yaEd); else yaEd(); }
    }
    // Paquete Premium: 20 fotos, video y canción. Esencial: solo su canción (premium.js)
    if(window.IDB_PREMIUM){
      var bx = document.createElement("button"), abrirP = window.IDB_PREMIUM(C, aviso, bx); if(C.premium) window.IDB_VERSIONES = function(){ $$(".idb-panel").forEach(function(e){ e.classList.add("oculto"); }); abrirP("versiones"); }; barra.appendChild(bx);
      bx.onclick = function(){ cajaEnv.classList.add("oculto"); abrirP(); };
      if(C.premium && C.pago === "listo" && !/^#(editar|tarjeta)$/.test(location.hash)) window.IDB_TRAS_PAGO = abrirP;
    }
    // Solo Deluxe: "Tu pago está listo" y un cuadro para lo que quieren modificar. Premium pasa directo a sus fotos, video y canción
    (function(){
      if(!C.deluxe){ if(C.pago === "listo" && window.IDB_TRAS_PAGO && !/^#(editar|tarjeta)$/.test(location.hash)) setTimeout(window.IDB_TRAS_PAGO, 900); return; }
      var bs = document.createElement("button"), ce = document.createElement("div"), xe = document.createElement("button"), he = document.createElement("h3"), pe = document.createElement("p"), te = document.createElement("textarea"), fe = document.createElement("div"), ge = document.createElement("button"), recien = C.pago === "listo", tras = window.IDB_TRAS_PAGO;
      bs.textContent = "Mis especificaciones"; barra.appendChild(bs);
      function cierra(){ ce.classList.add("oculto"); if(recien){ recien = false; if(tras) setTimeout(tras, 350); } }
      ce.className = "idb-panel oculto"; ce.setAttribute("role", "dialog"); ce.setAttribute("aria-label", "Especificaciones"); xe.type = ge.type = "button"; xe.className = "idb-cerrar"; xe.textContent = "×"; xe.setAttribute("aria-label", "Cerrar"); xe.onclick = cierra;
      he.style.padding = "0 26px"; he.textContent = recien ? (C.deluxe ? "¡Tu pago está listo! ✓" : "¡Ya está pagado! ✓") : "Mis especificaciones"; pe.style.display = "block"; pe.textContent = C.deluxe ? "Menciona las cosas que quieres modificar o agregar en tu invitación." : "Pon las especificaciones que quieres en tu invitación.";
      te.className = "idb-campo"; te.rows = 4; te.maxLength = 2000; te.value = C.especificaciones || ""; te.placeholder = C.deluxe ? "Ej. Quiero que el sobre se abra con mariposas y que salga mi perrito" : "Ej. Que diga “solo adultos” y que los nombres vayan en dorado"; te.setAttribute("aria-label", "Especificaciones"); te.style.cssText = "resize:vertical;text-align:left;font-size:16px";
      fe.className = "idb-paq"; fe.style.gridTemplateColumns = "1fr"; ge.className = "dest"; ge.textContent = "Mandar por WhatsApp"; ge.style.fontWeight = "600"; fe.appendChild(ge);
      ge.onclick = function(){
        var t = te.value.trim(); if(!t){ te.focus(); aviso("Escribe qué te gustaría"); return; }
        // Se abre WhatsApp con el mensaje escrito y además queda guardado
        window.open("https://wa.me/" + C.whatsapp_negocio + "?text=" + encodeURIComponent("¡Hola! Ya pagué mi paquete " + (C.deluxe ? "Deluxe" : C.premium ? "Premium" : "Esencial") + " 💍\n\nLo que quiero en mi invitación:\n" + t + "\n\nMi invitación: " + C.publica), "_blank", "noopener");
        ge.disabled = true; ge.textContent = "Guardando…";
        fetch(C.api + "comprar.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accion: "especificaciones", slug: C.slug, token: C.token, texto: te.value }) })
          .then(function(r){ return r.json(); }).then(function(r){ if(!r.ok) throw new Error(r.error); aviso("Guardado ✓"); cierra(); })
          .catch(function(e){ aviso(e.message || "No se pudo guardar"); }).then(function(){ ge.disabled = false; ge.textContent = "Mandar por WhatsApp"; });
      };
      [xe, he, pe, te, fe].forEach(function(e){ ce.appendChild(e); }); document.body.appendChild(ce);
      bs.onclick = function(){ $$(".idb-panel").forEach(function(e){ e.classList.add("oculto"); }); ce.classList.remove("oculto"); };
      barra.addEventListener("click", function(e){ if(e.target !== bs && e.target.tagName === "BUTTON"){ recien = false; ce.classList.add("oculto"); } });
      if(recien && !/^#(editar|tarjeta)$/.test(location.hash)) setTimeout(function(){ if(recien) ce.classList.remove("oculto"); }, 900);   // sin esperar a que carguen las fotos
    })();
    // Ya pagó Esencial: se cambia a Premium pagando solo la diferencia
    if(C.mejora){
      var solo = "$" + Number(C.mejora).toLocaleString("es-MX"), bm = document.createElement("button"), cm = document.createElement("div"); bm.textContent = "Cambiar a Premium"; barra.appendChild(bm); cm.className = "idb-panel oculto"; cm.setAttribute("role", "dialog"); cm.setAttribute("aria-label", "Cambiar a Premium");
      var xm = document.createElement("button"), hm = document.createElement("h3"), pm = document.createElement("p"), um = document.createElement("ul"), qm = document.createElement("div"), gm = document.createElement("button"), sm = document.createElement("span");
      xm.type = gm.type = "button"; xm.className = "idb-cerrar"; xm.textContent = "×"; xm.setAttribute("aria-label", "Cerrar"); xm.onclick = function(){ cm.classList.add("oculto"); };
      hm.textContent = "Cambia a Premium por solo " + solo; pm.textContent = "Ya pagaste Esencial, así que solo pagas la diferencia. Todo lo que ya editaste se queda igual."; hm.style.padding = "0 26px"; pm.style.display = "block";
      um.style.cssText = "list-style:none;margin:0 0 14px;padding:0;text-align:left;line-height:1.45"; ["Hasta 20 fotos en tu galería", "Tu video, en grande", "Hasta 5 versiones de tu invitación en otros colores, cada una con su enlace"].forEach(function(t){ var l = document.createElement("li"); l.style.cssText = "padding:4px 0 4px 26px;position:relative"; l.textContent = t; var k = document.createElement("span"); k.textContent = "✓"; k.style.cssText = "position:absolute;left:4px;top:4px;color:#c2418f;font-weight:700"; l.appendChild(k); um.appendChild(l); });
      qm.className = "idb-paq"; qm.style.gridTemplateColumns = "1fr"; gm.className = "dest"; sm.className = "idb-elegir"; sm.style.marginTop = "0"; sm.textContent = "Pagar " + solo + " y cambiar"; gm.style.padding = "8px"; gm.appendChild(sm); gm.onclick = function(){ pagar("premium", gm); }; qm.appendChild(gm);
      [xm, hm, pm, um, qm].forEach(function(e){ cm.appendChild(e); }); if(C.prueba){ var zm = document.createElement("div"); zm.className = "idb-mini"; zm.textContent = "Modo de prueba: no se cobra dinero real."; cm.appendChild(zm); }
      document.body.appendChild(cm); window.IDB_MEJORAR = bm.onclick = function(){ cajaEnv.classList.add("oculto"); cm.classList.remove("oculto"); }; [bg, bp].forEach(function(b){ b.addEventListener("click", function(){ cm.classList.add("oculto"); }); }); if(be) be.addEventListener("click", function(){ cm.classList.add("oculto"); });
      window.addEventListener("pageshow", function(e){ if(e.persisted){ gm.disabled = false; sm.textContent = "Pagar " + solo + " y cambiar"; } });
    }
    // Al terminar de editar: ¿quieres crear otra versión? (Premium la guarda; Esencial ve cómo cambiar a Premium)
    window.IDB_AL_TERMINAR = function(){
      var sigue = window.IDB_VERSIONES || window.IDB_MEJORAR; if(!sigue || window.IDB_AL_TERMINAR.ya || (C.versiones || []).length >= 5) return; window.IDB_AL_TERMINAR.ya = true;
      var co = document.createElement("div"), ho = document.createElement("h3"), po = document.createElement("p"), fo = document.createElement("div"), so = document.createElement("button"), no = document.createElement("button"); co.className = "idb-panel oculto"; co.setAttribute("role", "dialog"); co.setAttribute("aria-label", "Crear otra versión");
      function quita(){ co.classList.add("oculto"); setTimeout(function(){ co.remove(); }, 500); }
      ho.textContent = "¡Tu invitación quedó lista!"; po.style.display = "block"; po.textContent = "¿Quieres crear otra versión en otros colores, con su propio enlace?"; so.type = no.type = "button"; so.className = "dest"; so.textContent = "Crear otra versión"; no.textContent = "No, así está bien";
      fo.className = "idb-paq"; fo.style.gridTemplateColumns = "1fr"; fo.appendChild(so); fo.appendChild(no); no.onclick = quita; so.onclick = function(){ quita(); sigue(); };
      [].forEach.call(barra.querySelectorAll("button"), function(b){ b.addEventListener("click", quita); }); [ho, po, fo].forEach(function(e){ co.appendChild(e); }); document.body.appendChild(co); co.offsetWidth; co.classList.remove("oculto");
    };
    // Lo que no se puede cambiar en el editor es Deluxe: se paga la diferencia y al regresar escriben qué quieren. Solo lo ve quien tiene Premium
    if(C.a_deluxe){
    var bd = document.createElement("button"), cd = document.createElement("div"); bd.textContent = "Cambiar a Deluxe"; barra.appendChild(bd); cd.className = "idb-panel oculto"; cd.setAttribute("role", "dialog"); cd.setAttribute("aria-label", "Cambiar a Deluxe");
    (function(){
      var dif = "$" + Number(C.a_deluxe).toLocaleString("es-MX"), xd = document.createElement("button"), hd = document.createElement("h3"), pd = document.createElement("p"), fd = document.createElement("div"), gd = document.createElement("button"), sd = document.createElement("span");
      xd.type = gd.type = "button"; xd.className = "idb-cerrar"; xd.textContent = "×"; xd.setAttribute("aria-label", "Cerrar"); xd.onclick = function(){ cd.classList.add("oculto"); };
      hd.textContent = "Cambia a Deluxe por solo " + dif; hd.style.padding = "0 26px"; pd.style.display = "block"; pd.textContent = "Hacemos tu invitación a tu medida. Ya pagaste Premium, así que solo pagas la diferencia. Al pagar nos escribes qué quieres modificar o agregar.";
      fd.className = "idb-paq"; fd.style.gridTemplateColumns = "1fr"; gd.className = "dest"; gd.style.padding = "8px"; sd.className = "idb-elegir"; sd.style.marginTop = "0"; sd.textContent = "Pagar " + dif + " y cambiar"; gd.appendChild(sd); gd.onclick = function(){ pagar("deluxe", gd); };
      fd.appendChild(gd); [xd, hd, pd, fd].forEach(function(e){ cd.appendChild(e); }); if(C.prueba){ var zd = document.createElement("div"); zd.className = "idb-mini"; zd.textContent = "Modo de prueba: no se cobra dinero real."; cd.appendChild(zd); } document.body.appendChild(cd);
      window.addEventListener("pageshow", function(e){ if(e.persisted){ gd.disabled = false; sd.textContent = "Pagar " + dif + " y cambiar"; } });
    })();
    bd.onclick = function(){ $$(".idb-panel").forEach(function(e){ e.classList.add("oculto"); }); cd.classList.remove("oculto"); };
    [].forEach.call(barra.querySelectorAll("button"), function(b){ if(b !== bd) b.addEventListener("click", function(){ cd.classList.add("oculto"); }); });
    }
    if(C.pago && window.history.replaceState){ var qs = new URLSearchParams(location.search); qs = new URLSearchParams(qs.get("t") ? { t: qs.get("t") } : {}); history.replaceState(null, "", location.pathname + "?" + qs + location.hash); }
    document.body.appendChild(barra);
    // Ventanita para armar el enlace
    var cajaEnv = document.createElement("div"); cajaEnv.className = "idb-panel idb-enviar oculto";
    var cual = null;   // Premium: qué versión de colores se manda
    function enlace(nom, pases){
      var u = C.publica, q = [];
      if(cual && cual.value) q.push("v=" + cual.value);
      if(nom) q.push("para=" + encodeURIComponent(nom));
      if(pases) q.push("pases=" + pases);
      return q.length ? u + "?" + q.join("&") : u;
    }
    // General: el mismo enlace para todos. Con nombre y pases: un enlace distinto para cada invitado
    function abrirEnviar(personal){
      cajaEnv.innerHTML = "";
      var x = document.createElement("button"); x.type = "button"; x.className = "idb-cerrar"; x.textContent = "×"; x.setAttribute("aria-label", "Cerrar");
      x.onclick = function(){ cajaEnv.classList.add("oculto"); };
      var h3 = document.createElement("h3"), pg = document.createElement("p"), inN, inP; h3.textContent = personal ? "Con nombre y pases" : "Invitación general"; pg.style.display = "block";
      pg.textContent = personal ? "Cada invitado lleva su propio enlace." : "Es la misma para todos. Copia el enlace y pégalo en WhatsApp.";
      cajaEnv.appendChild(x); cajaEnv.appendChild(h3); cajaEnv.appendChild(pg);
      if(personal){
        inN = document.createElement("input"); inN.placeholder = "Nombre del invitado · Ej. Familia López"; inN.setAttribute("aria-label", "Nombre del invitado"); inN.maxLength = 60; inN.className = "idb-campo";
        inP = document.createElement("select"); inP.className = "idb-campo"; inP.setAttribute("aria-label", "Pases");
        for(var i = 1; i <= 20; i++){ var o = document.createElement("option"); o.value = i; o.textContent = i + (i === 1 ? " pase" : " pases"); if(i === 2) o.selected = true; inP.appendChild(o); }
        cajaEnv.appendChild(inN); cajaEnv.appendChild(inP);
        inN.onkeydown = function(k){ if(k.key === "Enter"){ k.preventDefault(); c1.click(); } };
      }
      cual = null; if((C.versiones || []).length){ cual = document.createElement("select"); cual.className = "idb-campo"; cual.setAttribute("aria-label", "Versión que mandas"); [{ id: "", nombre: "La principal" }].concat(C.versiones).forEach(function(v){ var o = document.createElement("option"); o.value = v.id; o.textContent = v.id ? "Versión " + v.nombre : v.nombre; cual.appendChild(o); }); cajaEnv.appendChild(cual); }
      var fila = document.createElement("div"); fila.className = "idb-paq"; fila.style.gridTemplateColumns = "1fr";
      var c1 = document.createElement("button"); c1.type = "button"; c1.className = "dest"; c1.textContent = "Copiar enlace";
      c1.onclick = function(){
        var n = personal ? inN.value.trim() : ""; if(personal && !n){ inN.focus(); aviso("Escribe el nombre del invitado"); return; }
        copiar(personal ? enlace(n, inP.value) : enlace(), "Enlace copiado ✓");
        if(personal){ pg.textContent = "Listo, ya copiaste el de " + n + ". Pégaselo en WhatsApp y sigue con el próximo."; inN.value = ""; }
        else { c1.textContent = "Copiado ✓"; setTimeout(function(){ c1.textContent = "Copiar enlace"; }, 2500); }
      };
      fila.appendChild(c1); cajaEnv.appendChild(fila);
      cajaEnv.classList.remove("oculto");
    }
    bg.onclick = function(){ abrirEnviar(false); };
    bp.onclick = function(){ abrirEnviar(true); };
    document.body.appendChild(cajaEnv);
    return;
  }

  var otros = document.createElement("a"); otros.className = "idb-otros"; otros.href = C.api.replace(/api\/$/, "") + "#disenos"; otros.textContent = "Probar otros diseños";
  document.body.appendChild(otros);
  window.addEventListener("scroll", function(){ otros.classList.toggle("on", window.scrollY > window.innerHeight * 0.8); }, { passive: true });

  // Sin pagar: desde "¿Dónde y cuándo?" (también esa sección) hacia abajo se ve borroso.
  // Para apagarlo mientras se revisa el contenido: false
  var BORROSO = true;
  var corte = $("#eventos") || $("#ubicacion");
  // Diseños sin esos nombres: la sección que se titula "Dónde y cuándo"
  if(!corte) $$("h2").some(function(h){ if(/^\s*¿?\s*d[oó]nde y cu[aá]ndo/i.test(h.textContent)){ corte = h.closest("section"); return true; } return false; });
  var secciones = $$("body > section, body > main > *, body > header, body > footer, body > .creditos");
  var desde = corte ? secciones.indexOf(corte) : -1;
  if(desde < 0) desde = Math.ceil(secciones.length / 2);
  while(desde < secciones.length - 1 && secciones[desde].style.display === "none") desde++;   // si esa no aparece, empieza en la que sigue
  function borrar(s){ s.classList.add("idb-borroso"); s.setAttribute("aria-hidden", "true"); s.setAttribute("inert", ""); }
  // En el itinerario se lee hasta la entrada de los novios (si no la pusieron, hasta antes de la cena); de ahí en adelante, borroso
  var ratos = $$("time").map(function(t){ return t.closest("li, .parada"); }).filter(function(e, i, a){ return e && a.indexOf(e) === i && e.getClientRects().length; }), inicio = null;
  var secIt = ratos.length ? secciones.filter(function(s){ return s.contains(ratos[0]); })[0] : null;
  if(secIt){
    var cual = function(re){ for(var i = 0; i < ratos.length; i++) if(re.test(ratos[i].textContent)) return i; return -1; };
    var sig = cual(/entrada/i) + 1 || cual(/cena|comida|banquete/i); if(sig < 1) sig = Math.ceil(ratos.length / 2);
    if(BORROSO){
      ratos.slice(sig).forEach(borrar);
      for(var nodo = ratos[ratos.length - 1]; nodo && nodo !== secIt; nodo = nodo.parentElement)
        for(var her = nodo.nextElementSibling; her; her = her.nextElementSibling) if(her.getAttribute("aria-hidden") !== "true" && ratos.indexOf(her) < 0) borrar(her);
    }
    inicio = ratos[sig] || null; desde = secciones.indexOf(secIt) + 1;
  }
  if(BORROSO) secciones.slice(desde).forEach(borrar);

  var panel = document.createElement("div"); panel.className = "idb-panel"; panel.setAttribute("role", "dialog");
  var h = document.createElement("h3"); h.textContent = "Tu invitación está lista, compártela hoy mismo";
  var p = document.createElement("p");
  if(C.mp_estado === "pending" || C.mp_estado === "in_process" || C.pago === "pendiente")
    p.textContent = "Tu pago está en proceso. En cuanto Mercado Pago lo confirme, tu invitación se desbloquea sola.";
  else p.textContent = "Al pagarla se abre completa y puedes enviar el link por WhatsApp.";
  var cerrar = document.createElement("button"); cerrar.type = "button"; cerrar.className = "idb-cerrar"; cerrar.setAttribute("aria-label", "Cerrar"); cerrar.textContent = "×";
  var abrir = document.createElement("button"); abrir.type = "button"; abrir.className = "idb-abrir"; abrir.textContent = "Ya casi es tuya"; var ab = document.createElement("b"); ab.textContent = "Pagar mi invitación"; abrir.appendChild(ab);
  var cerrado = false, enBorroso = false;
  // Si cierran el pago, queda una tirita abajo mientras están en lo borroso: así siempre pueden regresar a pagar
  function tirita(){ var si = cerrado && enBorroso; abrir.classList.toggle("on", si); document.body.classList.toggle("idb-porpagar", si); }
  cerrar.onclick = function(){ cerrado = true; panel.classList.add("oculto"); tirita(); };
  abrir.onclick = function(){ cerrado = false; panel.classList.remove("oculto"); tirita(); };
  var paq = document.createElement("div"); paq.className = "idb-paq"; if((C.paquetes || []).length > 2){ paq.style.gridTemplateColumns = "repeat(3,minmax(0,1fr))"; paq.style.gap = "8px"; }
  (C.paquetes || []).forEach(function(k){
    var b = document.createElement("button"); b.type = "button"; if(k.clave === "premium") b.className = "dest";
    b.appendChild(document.createTextNode("Paquete " + k.nombre));
    if(k.antes > k.precio){ var an = document.createElement("s"); an.style.cssText = "display:block;font-size:.85rem;color:#9a7f90"; an.textContent = "$" + Number(k.antes).toLocaleString("es-MX"); b.appendChild(an); }
    var pr = document.createElement("b"); pr.textContent = "$" + Number(k.precio).toLocaleString("es-MX") + " MXN"; b.appendChild(pr);
    var el = document.createElement("span"); el.className = "idb-elegir"; el.textContent = "Elegir y pagar"; b.appendChild(el);   // siempre al final: aquí se avisa "Abriendo pago…"
    b.onclick = function(){ pagar(k.clave, b); };
    paq.appendChild(b);
  });
  var mini = document.createElement("div"); mini.className = "idb-mini";
  if(C.prueba){ var pz = document.createElement("div"); pz.style.cssText = "margin-top:6px;color:#b45309"; pz.textContent = "Modo de prueba: no se cobra dinero real."; mini.appendChild(pz); }
  if(C.pago === "fallo"){ var pf = document.createElement("p"); pf.style.color = "#b42318"; pf.textContent = "El pago no se completó. Puedes intentarlo de nuevo."; panel.appendChild(pf); }
  panel.insertBefore(h, panel.firstChild); panel.insertBefore(cerrar, h); panel.appendChild(p); panel.appendChild(paq); panel.appendChild(mini);
  document.body.appendChild(panel); document.body.appendChild(abrir);
  // Aparece cuando llegan a la parte borrosa (no tapa el sobre ni la portada)
  var primero = inicio || secciones[desde];
  if(!primero) enBorroso = true;
  else {
    if(!C.pago) panel.classList.add("oculto");
    var mirando = 0, mira = function(){
      mirando = 0; var si = primero.getBoundingClientRect().top < innerHeight * .7 && scrollY > 40; if(si === enBorroso) return;
      enBorroso = si; if(!cerrado && !C.pago) panel.classList.toggle("oculto", !si); tirita();
    };
    window.addEventListener("scroll", function(){ if(!mirando) mirando = requestAnimationFrame(mira); }, { passive: true });
  }

  // Si entran a pagar y se regresan, los botones vuelven a servir
  window.addEventListener("pageshow", function(e){ if(e.persisted) $$(".idb-paq button").forEach(function(b){ b.disabled = false; b.lastChild.textContent = "Elegir y pagar"; }); });
  function pagar(paquete, boton){
    $$(".idb-paq button").forEach(function(b){ b.disabled = true; });
    boton.lastChild.textContent = "Abriendo pago…";
    fetch(C.api + "pagar.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: C.slug, token: C.token, paquete: paquete }) })
      .then(function(r){ return r.json(); })
      .then(function(r){
        if(r.ok && r.pagada) { location.reload(); return; }
        if(r.ok && r.ir) { location.href = r.ir; return; }
        throw new Error(r.error || "No se pudo abrir el pago");
      })
      .catch(function(e){ aviso(e.message); $$(".idb-paq button").forEach(function(b){ b.disabled = false; }); boton.lastChild.textContent = "Intenta de nuevo"; });
  }
})();
