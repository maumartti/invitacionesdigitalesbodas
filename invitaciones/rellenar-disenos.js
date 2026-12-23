/* Llena con los datos de la pareja los diseños de boda (todos menos Rosa romántica, que vive en rellenar.js).
   rellenar.js lo llama con sus utilidades. Cada diseño solo dice en FICHAS qué tiene de especial;
   lo demás se reconoce por la forma de la página. Todo se escribe con textContent. */
window.IDB_LLENAR = function(U){
  var C = U.C, D = U.D, $ = U.$, $$ = U.$$, txt = U.txt, ocultar = U.ocultar, lineas = U.lineas;
  var MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  var ABREV = MESES.map(function(m){ return m.slice(0, 3); });
  var DIAS = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
  var ROMANOS = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];

  // a, b: nombres de ejemplo · f: fecha de ejemplo · fuera: partes que solo cuentan la historia de la pareja de ejemplo
  // textos: frases de ejemplo que se cambian por una neutral · fe: partes que solo van en boda religiosa
  var FICHAS = {
    "paulina-y-adrian": { a: "Paulina", b: "Adrián", f: [2027, 8, 14],
      fuera: [".castillo-sec", ".candado-sec", ".palabras-sec", ".nota-cortejo", ".colores-cortejo", ".portada .lugar", ".bienv-texto", "#bienvenida .cita", ".pase-datos span:last-child"],
      textos: [["#bienvenida .frase", "Nos hará muy felices compartir contigo el capítulo más bonito de nuestro cuento."], [".lugar-sec .eyebrow", "Un lugar especial"], ["#rsvp h2", "¿Nos acompañas?"], [".pase-ruta span:first-child", "TÚ"], [".pase-ruta span:last-child", "NOSOTROS"]],
      fe: [".biblica"], fotos: [".foto-siempre"], para: "#sobre .nombres" },
    "elena-y-nicolas": { a: "Elena", b: "Nicolás", f: [2027, 10, 16],
      fuera: [".reyes", ".suajili", ".acacia-sec", ".novios", ".nota-cortejo", ".colores-cortejo", "#bienvenida .cita", ".portada .lugar"],
      textos: [["#bienvenida .bienv-texto", "Queremos que seas parte del día más importante de nuestra vida. Nada nos haría más felices que compartirlo contigo."], [".porque .eyebrow", "Un lugar especial"]],
      fe: ["#biblia"], pase: { ".pase-datos span:last-child": "recepcion" }, palabras: ".carta-inv" },
    "julia-y-matias": { a: "Julia", b: "Matías", f: [2027, 11, 13],
      fuera: [".balam", ".ceiba", ".nota-cortejo", ".colores-cortejo", ".portada .lugar"],
      textos: [["#bienvenida .bienv-texto:not(.invita)", "Nada nos haría más felices que compartirlo contigo."]],
      fe: ["#bienvenida .eyebrow", "#bienvenida .frase", "#bienvenida .cita"], para: "#sobre .nombres" },
    "daniela-y-alejandro": { a: "Daniela", b: "Alejandro", f: [2027, 11, 20], hora: "17:00",
      fuera: ["section.banda", ".padres-foto", ".postales", ".vest-foto", "#padres .padrinos-zona .lead", ".hospedaje .lead"],
      textos: [[".portada .eyebrow", "¡Nos casamos!"], [".perg-papel .lug", "nos casamos frente al mar"], ["#bienvenida .lead", "Tenemos el honor de invitarte a celebrar el día más importante de nuestra vida. Nada nos haría más felices que verte ahí."], [".flamenco-dato", ""], [".postales-sec .eyebrow", "Un lugar especial"], [".carta-sec .firma small", ""]],
      fe: ["#bienvenida .bendicion", "#bienvenida .cita", "#bienvenida .cita-autor", ".perg-papel > small"], fotos: ["#bienvenida .polaroid"], despues: function(){
        $$(".lugar-portada").forEach(ocultar);
        $$(".carta-sec *").forEach(function(e){ if(!e.children.length && /CANC[ÚU]N/.test(e.textContent)) e.textContent = "CON AMOR"; });
        var m = $(".carta-sec .matasellos"); if(m) lineas(m, ["CON", "AMOR", D.fecha.slice(0, 4)]);
        campo("Fecha", F.d + " " + ABREV[F.m - 1].toUpperCase() + " " + String(F.a).slice(2)); campo("Abordaje", D.hora); campo("Puerta", D.ceremonia_lugar || "La boda");
        campo("Confirmar antes de", D.limite ? fecha(D.limite).d + " " + ABREV[fecha(D.limite).m - 1].toUpperCase() + " " + String(fecha(D.limite).a).slice(2) : null);
        function campo(n, v){ $$(".campos > div").forEach(function(c){ var s = $("small", c); if(!s || s.textContent.trim() !== n) return; if(!v) return ocultar(c); c.textContent = ""; c.appendChild(s); c.appendChild(document.createTextNode(v)); }); }
      } },
    "fernanda-y-patricio": { a: "Fernanda", b: "Patricio", f: [2027, 9, 18],
      fuera: ["div.banda", ".postales-sec", ".tradiciones-sec"],
      textos: [["#bienvenida .wrap > p:not([class])", "Vamos a prometernos amor para siempre, y no imaginamos ese momento sin ti."], [".itinerario-sec .parada small", ""]],
      fe: ["#bienvenida .eyebrow", "#bienvenida .bendicion", "#bienvenida .cita"], para: ".puerta-nombres .nombres", despues: function(){ txt($(".portada .gaelico"), "a las " + D.hora + " horas"); } },
    "itzel-y-santiago": { a: "Itzel", b: "Santiago", f: [2027, 3, 20], para: "#sobre .nombres",
      fuera: [".equinoccio", ".maya", "#rumbos"],
      textos: [[".texto-inv", "Con el corazón lleno de alegría, queremos que seas parte del día más importante de nuestras vidas."], [".final .cierre", "Gracias por ser parte de nuestra historia."]],
      fe: [".biblica", "#bienvenida .eyebrow"] },
    "natalia-y-gabriel": { a: "Natalia", b: "Gabriel", f: [2027, 12, 18], para: ".sobre-nombres",
      fuera: [".nota-cielo", ".lugar-foto", ".foto > span"],
      textos: [["#bienvenida .wrap > p:not([class])", "Uniremos nuestras vidas para siempre. Nada nos haría más felices que celebrarlo contigo."], [".matasellos-s", ["CON", "AMOR"]], [".estampilla .dentro", ["CON", "AMOR"]]],
      fe: ["#bienvenida .eyebrow:first-of-type", "#bienvenida .frase", "#bienvenida .cita"], despues: function(){
        $$(".postal .matasellos").forEach(function(m){ lineas(m, ["CON AMOR", F.d + " · " + ABREV[F.m - 1].toUpperCase(), String(F.a)]); });
        if(F.m !== 12){ ocultar($(".nota-frio")); txt($(".regalos-intro"), "Tu presencia es nuestro mejor regalo. Si deseas tener un detalle con nosotros, te dejamos estas opciones."); }
      } },
    "renata-y-emilio": { a: "Renata", b: "Emilio", f: [2027, 10, 23], para: "#sobre .nombres",
      fuera: [".sec-dicen", ".dedica", ".cancion-info > p", ".franja .autor", ".portada .lugar"],
      fe: ["#frase .eyebrow", "#frase .cita-grande", "#frase .cita-ref"], fotos: ["#carta .polaroid", "#lugar .porque > img"], despues: function(){
        // Lo de "otoño" solo si la boda es en otoño
        if(F.m < 9 || F.m > 12){ txt($(".portada .eyebrow"), "¡Nos casamos!"); txt($("#menu .eyebrow"), "Para consentirte"); txt($(".final .gracias"), "Gracias por ser parte de nuestra historia."); }
      } },
    "regina-y-tomas": { a: "Regina", b: "Tomás", f: [2027, 5, 22], hora: "17:30",
      textos: [["#lugar .caps", "Un lugar especial"], ["#menu .caps", "Para consentirte"]], fe: ["section.frase"], para: ".s-cab .s-nom", despues: lugarPortada },
    "valeria-y-emiliano": { a: "Valeria", b: "Emiliano", f: [2027, 8, 14], hora: "19:00", fe: ["#frase"], para: "#entrada .nom",
      textos: [["#hospedaje .regalos-intro", "Para quienes nos visitan de lejos, estas son opciones cerca del evento."]], despues: function(){ var e = $(".pin .etq"); txt(e, D.recepcion_lugar); var a = $(".mapa-panel a.btn"); if(a) a.href = U.mapa(D.recepcion_lugar, D.recepcion_dir); } },
    "ximena-y-joaquin": { a: "Ximena", b: "Joaquín", f: [2027, 5, 22], bloque: ".papel", para: ".s-cab h1", fuera: [".vestimenta .polaroid", ".portada .lugar-script"], despues: function(){
        if(!religiosa) $$(".papel .parrafo").forEach(function(e){ if(/bendici[oó]n de Dios/.test(e.textContent)) txt(e, "Tenemos el honor de invitarte a celebrar el día en que uniremos nuestras vidas. Nada nos hará más felices que tenerte con nosotros."); });
        var vx = $(".vestimenta"); if(vx){ vx.style.gridTemplateColumns = "1fr"; vx.style.textAlign = "center"; }
        // Calendario del mes de la boda
        var cal = $(".calendario"), hoy = cal && $(".hoy", cal); if(!cal || !hoy) return;
        txt($(".mes-t"), U.cap(MESES[F.m - 1]) + " " + F.a);
        $$(":scope > span:not(.dia-s)", cal).forEach(function(s){ if(s !== hoy) s.remove(); });
        var vacios = (new Date(F.a, F.m - 1, 1).getDay() + 6) % 7, n = new Date(F.a, F.m, 0).getDate(), i, s;
        for(i = 0; i < vacios; i++) cal.insertBefore(document.createElement("span"), hoy);
        for(i = 1; i <= n; i++){ if(i === F.d){ var tn = Array.prototype.filter.call(hoy.childNodes, function(x){ return x.nodeType === 3 && x.nodeValue.trim(); })[0]; if(tn) tn.nodeValue = i; cal.appendChild(hoy); continue; } s = document.createElement("span"); s.textContent = i; cal.appendChild(s); }
      }, fe: [".papel-in > .cita", ".cita-ref"] },
    "camila-y-sebastian": { a: "Camila", b: "Sebastián", f: [2028, 2, 12], fuera: [".portada .lugar"], despues: function(){ var g = $(".galeria"), h = g && $("h2", bloque(g)); txt(h, "Nuestros momentos"); } },
    "isabela-y-rodrigo": { a: "Isabela", b: "Rodrigo", f: [2027, 11, 20], fuera: [".portada .lugar"] },
    "lucia-y-andres": { a: "Lucía", b: "Andrés", f: [2027, 3, 13], hora: "19:00", despues: function(){ if(!fotos.length) ocultar($("#play")); if(!(D.historia || []).length) $$(".portada a").forEach(function(x){ if(/historia/i.test(x.textContent)) ocultar(x); }); } },
    "sofia-y-mateo": { a: "Sofía", b: "Mateo", f: [2027, 9, 18], hora: "17:00", despues: lugarPortada }
  };
  var K = FICHAS[C.diseno]; if(!K) return;
  function fecha(s){ var p = (s || "").split("-"); return { a: +p[0], m: +p[1], d: +p[2], s: new Date(+p[0], +p[1] - 1, +p[2]).getDay() }; }
  var F = fecha(D.fecha), E = { a: K.f[0], m: K.f[1], d: K.f[2], s: new Date(K.f[0], K.f[1] - 1, K.f[2]).getDay() };
  var religiosa = /religiosa/.test(D.ceremonia_tipo), BLOQUE = K.bloque || "section";
  function sin(s){ return s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function esMayus(s){ return /[A-ZÁÉÍÓÚÑ]/.test(s) && s === s.toUpperCase(); }
  function comoEl(orig, s){ return esMayus(orig) ? s.toUpperCase() : s; }
  function bloque(el){ return el ? el.closest(BLOQUE) || el.closest("section, .papel") : null; }
  function visible(e){ for(; e && e !== document.body; e = e.parentElement) if(e.style.display === "none") return false; return true; }
  function nuevo(t, texto, clase){ var e = document.createElement(t); if(texto) e.textContent = texto; if(clase) e.className = clase; return e; }
  // Primer elemento cuyo texto cumple (para reconocer cajas por su rótulo)
  function rotulo(sel, re, r){ return $$(sel, r).filter(function(e){ return re.test(sin(e.textContent.trim().toLowerCase())); })[0]; }
  function tituloAntes(el){ var p = el && el.previousElementSibling; while(p && /est-deco|orn|rama/.test(p.className)) p = p.previousElementSibling; return p && (/^H[1-4]$/.test(p.tagName) || p.classList.contains("titulo") || $("h2", p)) ? p : null; }
  function ocultarTitulo(el){ var t = tituloAntes(el); if(!t) return; ocultar(t); }

  // ---------- 1 · Quitar lo que es solo de la pareja de ejemplo ----------
  (K.fuera || []).forEach(function(s){ $$(s).forEach(function(e){ e.remove(); }); });
  if(!religiosa) (K.fe || []).forEach(function(s){ $$(s).forEach(ocultar); });
  (K.textos || []).forEach(function(x){ $$(x[0]).forEach(function(e){ if(Array.isArray(x[1])) lineas(e, x[1]); else if(x[1]) txt(e, x[1]); else ocultar(e); }); });

  // ---------- 2 · Nombres, iniciales y fechas en toda la página ----------
  var ini = function(s){ return s.charAt(0).toUpperCase(); };
  var reA = new RegExp("(^|[^\\p{L}])(" + K.a + "|" + K.a.toUpperCase() + ")(?![\\p{L}])", "gu"), reB = new RegExp("(^|[^\\p{L}])(" + K.b + "|" + K.b.toUpperCase() + ")(?![\\p{L}])", "gu");
  var mesE = MESES[E.m - 1], abE = ABREV[E.m - 1];
  var reLarga = new RegExp("((?:" + DIAS.join("|") + ")\\s+)?" + E.d + " de " + mesE + "( de " + E.a + ")?", "gi");
  var reCorta = new RegExp("(^|\\D)0?" + E.d + "(\\s*[·.]?\\s*)(" + mesE + "|" + abE + "|" + ROMANOS[E.m - 1] + "|" + ("0" + E.m).slice(-2) + ")(\\s*[·.]?\\s*)(" + E.a + "|" + String(E.a).slice(2) + ")(?!\\d)", "gi");
  function cambiarFechas(t){
    return t.replace(reLarga, function(m, dia, anio){ var r = (dia ? U.cap(DIAS[F.s]) + " " : "") + F.d + " de " + MESES[F.m - 1] + (anio ? " de " + F.a : ""); return comoEl(m.replace(/ de /g, " DE ") === m ? m : m, r); })
      .replace(reCorta, function(m, antes, s1, mes, s2, anio){
        var x = /^\d+$/.test(mes) ? ("0" + F.m).slice(-2) : mes === ROMANOS[E.m - 1] ? ROMANOS[F.m - 1] : comoEl(mes, mes.length === 3 && mesE.length > 3 ? ABREV[F.m - 1] : (mes.charAt(0) === mes.charAt(0).toUpperCase() ? U.cap(MESES[F.m - 1]) : MESES[F.m - 1]));
        return antes + ("0" + F.d).slice(/^\d+$/.test(mes) ? -2 : (F.d > 9 ? -2 : -1)) + s1 + x + s2 + (anio.length === 2 ? String(F.a).slice(2) : F.a);
      });
  }
  // Fechas partidas en pedacitos: "Sábado" · "14" · "Agosto 2027"
  function parteFecha(t){
    var s = t.trim(), k = sin(s.toLowerCase()), r = null;
    if(k === sin(DIAS[E.s])) r = U.cap(DIAS[F.s]);
    else if(k === sin(DIAS[E.s]).slice(0, 3)) r = U.cap(sin(DIAS[F.s]).slice(0, 3));
    else if(k === String(E.d)) r = String(F.d);
    else if(k === mesE) r = U.cap(MESES[F.m - 1]);
    else if(k === mesE + " " + E.a) r = U.cap(MESES[F.m - 1]) + " " + F.a;
    else if(k === abE + " · " + E.a) r = ABREV[F.m - 1].toUpperCase() + " · " + F.a;
    else if(k === String(E.a)) r = String(F.a);
    else if(k === "dos mil veintisiete") r = "Dos mil " + ({ 26: "veintiséis", 27: "veintisiete", 28: "veintiocho", 29: "veintinueve", 30: "treinta", 31: "treinta y uno", 32: "treinta y dos" }[F.a - 2000] || F.a - 2000);
    return r === null ? t : t.replace(s, comoEl(s, r));
  }
  var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodos = [], n0;
  while((n0 = w.nextNode())) if(n0.nodeValue.trim() && !/^(SCRIPT|STYLE)$/.test(n0.parentElement.tagName)) nodos.push(n0);
  var PARTES = ".fecha, .fecha-portada, .fecha-fila, .st-fecha, .detalles, .portada .dia, .portada .caps, .portada .cap, .matasellos, .estampilla";
  nodos.forEach(function(n){
    var t = n.nodeValue, r = t.replace(reA, function(m, p, x){ return p + comoEl(x, D.novia); }).replace(reB, function(m, p, x){ return p + comoEl(x, D.novio); });
    r = cambiarFechas(r);
    if(n.parentElement.closest(PARTES)) r = parteFecha(r);
    if(r !== t) n.nodeValue = r;
  });
  $$("[aria-label],[alt]").forEach(function(e){ ["aria-label", "alt"].forEach(function(a){ var v = e.getAttribute(a); if(v) e.setAttribute(a, v.replace(reA, function(m, p){ return p + D.novia; }).replace(reB, function(m, p){ return p + D.novio; })); }); });
  // Monogramas (sello, corona, candado): letras sueltas
  var A0 = ini(K.a), B0 = ini(K.b), reMono = new RegExp("^(" + A0 + "[&Y+·]?" + B0 + ")");
  $$("svg, .mono, #abrir, .sello, .s-sello").forEach(function(c){
    if(!reMono.test(sin(c.textContent).toUpperCase().replace(/\s+/g, ""))) return;
    var ww = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), x, lista = [];
    while((x = ww.nextNode())) lista.push(x);
    lista.forEach(function(x){ if(x.idbHecho) return; var s = x.nodeValue.trim(); if(!/^[A-ZÁÉÍÓÚ]([\s&+·]*[A-ZÁÉÍÓÚ])?$/.test(s)) return; x.idbHecho = 1;
      x.nodeValue = s.length === 1 ? (s === A0 ? ini(D.novia) : s === B0 ? ini(D.novio) : s) : s.replace(/^(.)(.*)(.)$/, function(m, p, y, q){ return ini(D.novia) + y + ini(D.novio); }); });
    if(c.getAttribute("aria-label")) c.setAttribute("aria-label", /abr/i.test(c.getAttribute("aria-label")) ? c.getAttribute("aria-label") : ini(D.novia) + " y " + ini(D.novio));
  });
  function horaLetra(h){
    var p = h.split(":"), H = +p[0], M = +p[1], N = ["doce","una","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez","once"];
    return "a " + (H % 12 === 1 ? "la " : "las ") + N[H % 12] + (M === 30 ? " y media" : M === 15 ? " y cuarto" : M ? " y " + M : "") + (H < 12 ? " de la mañana" : H < 19 ? " de la tarde" : " de la noche");
  }
  function horaComo(orig, h){
    if(/[ap]\.\s?m/i.test(orig)) return comoEl(orig, U.hora12(h));
    var suf = orig.trim().replace(/^[\d:\s]+/, ""); return h + (suf ? " " + suf : "");
  }
  $$(".portada .hora").forEach(function(e){ txt(e, /a las/.test(e.textContent) ? horaLetra(D.hora) : horaComo(e.textContent, D.hora)); });
  function lugarPortada(){
    var e = $(".portada .lugar"); if(!e) return;
    lineas(e, D.recepcion_lugar && D.recepcion_lugar !== D.ceremonia_lugar ? ["En " + D.ceremonia_lugar + ",", "después en " + D.recepcion_lugar] : ["En " + D.ceremonia_lugar]);
  }

  // ---------- 3 · Fotos de la pareja en lugares fijos ----------
  var fotos = C.fotos || [], usadas = 0;
  (K.fotos || []).forEach(function(s){ var c = $(s), im = c && (c.tagName === "IMG" ? c : $("img", c)); if(!c) return;
    if(im && fotos.length){ im.src = fotos[usadas++ % fotos.length]; im.removeAttribute("srcset"); im.alt = D.novia + " y " + D.novio; } else ocultar(c); });

  // ---------- 4 · Padres, padrinos, damas y caballeros ----------
  function caja(rot){ if(!rot) return null; var c = rot.closest(".tarjeta, .marco-oro, .tarjeta-vidrio") || rot.parentElement; return $$("p", c).length > 1 && rot.tagName === "H4" ? { t: rot, c: null, p: rot.nextElementSibling } : { t: rot, c: c, p: $("p", c) }; }
  function poner(k, arr){
    if(!k) return;
    if(arr && arr.length){ lineas(k.p, arr); if(k.c) $$("p", k.c).forEach(function(p){ if(p !== k.p) ocultar(p); }); }
    else if(k.c) ocultar(k.c); else { ocultar(k.t); ocultar(k.p); }
  }
  var pn = rotulo("small, h4", /^(padres )?de la novia$/), po = rotulo("small, h4", /^(padres )?del novio$/);
  var hayPadres = (D.padres_novia || []).length + (D.padres_novio || []).length;
  poner(caja(pn), D.padres_novia); poner(caja(po), D.padres_novio);
  var gPadres = pn && (pn.closest(".padres, .familia > *, .dos, .marco-arco, .familia"));
  if(gPadres && gPadres.tagName !== "SECTION" && !hayPadres){ var pg = gPadres.classList.contains("padres") || gPadres.classList.contains("dos") || gPadres.classList.contains("marco-arco") ? gPadres : pn.closest("div.familia") || gPadres; ocultar(pg); ocultarTitulo(pg); }

  var gPad = $$(".padrinos").filter(function(e){ return !e.classList.contains("honor") && !e.classList.contains("cortejo"); })[0];
  if(gPad){
    if((D.padrinos || []).length) repetir(gPad, null, D.padrinos, function(it, modelos){
      return modelos.filter(function(m){ return sin(($("small, h4", m).textContent || "").toLowerCase()) === sin(it.rol.toLowerCase()); })[0];
    }, function(n, it){ var s = $("small, h4", n); txt(s, comoEl(s.textContent, it.rol)); txt($("p", n), it.nombres); });
    else { ocultar(gPad); ocultarTitulo(gPad); }
  }
  // Damas y caballeros: con retrato (bandos) o lista sencilla
  var hayCorte = (D.damas || []).length + (D.caballeros || []).length, corte = null;
  if($(".bando")){
    corte = $("section.cortejo");
    [[".bando.damas", D.damas, "Dama de honor"], [".bando.caballeros", D.caballeros, "Caballero de honor"]].forEach(function(x){
      var b = $(x[0]); if(!b) return; if(!(x[1] || []).length) return ocultar(b);
      b.classList.add("idb-sinfoto");
      repetir($(".personas", b), null, x[1], function(it, m){ return m[1] || m[0]; }, function(n, it){ var f = $(".foto-m", n); if(f) f.textContent = ""; txt($(".inicial", n), ini(it)); txt($("b", n), it); txt($("small", n), x[2]); });
    });
    var cs = nuevo("style"); cs.textContent = ".idb-sinfoto .inicial{inset:0!important;left:0!important;bottom:0!important;width:100%!important;height:100%!important;margin:0!important;background:none!important;box-shadow:none!important;border:0!important;font-size:4rem!important;color:#fff8e8!important;z-index:2}.idb-sinfoto .persona b{margin-top:16px}";
    document.head.appendChild(cs);
    if(!hayCorte) ocultar(corte);
  } else {
    var dn = rotulo("small, h4", /^damas( ?de honor)?$/), dc = rotulo("small, h4", /^caballeros( ?de honor)?$/);
    if(dn){
      poner(caja(dn), D.damas); poner(caja(dc), D.caballeros);
      if(!hayCorte){ var gh = dn.closest(".honor, .cortejo, .padres, .dos"); var secD = bloque(dn);
        if(gh){ ocultar(gh); ocultarTitulo(gh); } if(secD && !gPadres || secD && !secD.contains(gPadres || document.body)) ocultar(secD); }
    }
  }
  var secPadres = bloque(gPadres);
  if(secPadres && !hayPadres && !(D.padrinos || []).length && !(hayCorte && dn && secPadres.contains(dn))) ocultar(secPadres);
  if(K.bloque && gPad && !(D.padrinos || []).length) ocultar(bloque(gPad));
  if(K.bloque && !hayPadres) ocultar(bloque(pn));

  // Repite elementos de una lista usando el más parecido como molde
  function repetir(cont, sel, items, elegir, llenar){
    if(!cont) return;
    var modelos = $$(sel || ":scope > *", cont); if(!modelos.length) return;
    var marca = document.createComment(""); modelos[0].parentNode.insertBefore(marca, modelos[0]);
    modelos.forEach(function(m){ m.remove(); });
    items.forEach(function(it, i){ var n = ((elegir && elegir(it, modelos, i)) || modelos[i % modelos.length]).cloneNode(true); n.removeAttribute("id"); llenar(n, it, i); marca.parentNode.insertBefore(n, marca); });
    marca.remove();
  }

  // ---------- 5 · Secciones que el diseño no trae: se arman con su mismo estilo ----------
  function seccionExtra(despues, arriba, titulo, llenar){
    var base = bloque(gPad); if(!base || !despues) return null;
    var s = base.cloneNode(true); s.removeAttribute("id"); s.style.display = ""; s.classList.add("idb-extra");
    $$("[id]", s).forEach(function(e){ e.removeAttribute("id"); });
    var g = $$(".padrinos", s)[0], cuerpo = g.parentNode, cab = null;
    $$(":scope > *", cuerpo).forEach(function(e){ if(!cab && ($("h2", e) || e.tagName === "H2")) { cab = e; e.style.display = ""; } else if(e !== g) e.remove(); });
    if(!cab) return null;
    var h = cab.tagName === "H2" ? cab : $("h2", cab), sp = $("span", h); txt(sp && sp.textContent.trim() ? sp : h, titulo);
    var eb = $(".eyebrow, .caps", cab); if(eb) txt(eb, arriba);
    var modelo = $(":scope > *", g).cloneNode(true); g.textContent = ""; g.style.display = "";
    llenar(g, modelo);
    despues.parentNode.insertBefore(s, despues.nextSibling);
    return s;
  }
  function celda(g, modelo, rot, valor, detalle){
    var n = modelo.cloneNode(true), s = $("small, h4", n), p = $("p", n), sv = $$("svg, .ico", n); sv.forEach(function(x){ if(x.parentNode) x.remove(); });
    n.style.display = ""; if(rot) txt(s, comoEl(s.textContent, rot)); else ocultar(s); txt(p, valor); if(detalle){ var d = nuevo("p", detalle); d.style.cssText = "font-size:.92em;opacity:.8;margin-top:4px"; p.parentNode.appendChild(d); }
    g.appendChild(n); return n;
  }
  function enLista(g){ g.style.display = "grid"; g.style.gridTemplateColumns = "1fr"; g.style.maxWidth = "620px"; g.style.marginLeft = g.style.marginRight = "auto"; g.style.rowGap = "26px"; }
  var eventos = $$(".evento, .postal").filter(function(e){ return !e.closest(".evento .postal") && $("a", e); }), secEv = bloque(eventos[0]) || $("#ubicacion");
  var ancla = secPadres;

  // ---------- 6 · Historia ----------
  var H = D.historia || [], itemsH = $$(".momento, .recuerdo, .camino .paso, ul.historia > li"), secH = itemsH.length ? bloque(itemsH[0]) : ($("section#historia") || $("section.historia"));
  function claseH(t){ return /conocimos|encontramos|mirada/i.test(t) ? 0 : /cita|beso|novios|te amo|aventura/i.test(t) ? 1 : /hogar|vivir|nido|arbol|árbol/i.test(t) ? 2 : /dijo que s|casamos|pedida|anillo|propuesta|siempre/i.test(t) ? 3 : -1; }
  if(!H.length) ocultar(secH);
  else if(itemsH.length){
    var hist = H.concat([{ anio: D.fecha.slice(0, 4), titulo: "¡Nos casamos!", texto: "Y el " + U.fechaLarga(D.fecha) + " queremos celebrarlo contigo." }]);
    repetir(itemsH[0].parentNode, ":scope > .momento, :scope > .recuerdo, :scope > .paso, :scope > li", hist, function(it, m){
      var k = claseH(it.titulo); return k < 0 ? m[1] : m.filter(function(x){ return claseH($("h3", x).textContent) === k; })[0] || m[k];
    }, function(n, it, i){
      var an = $(".anio", n), h3 = $("h3", n), marco = $(".pola, .polaroid-box", n), im = $("img", n);
      txt(an, it.anio); if(!it.anio) ocultar(an);
      txt(h3, it.titulo);
      $$("p", n).forEach(function(p){ if(p.classList.contains("lugar-h")) ocultar(p); else if(it.texto) txt(p, it.texto); else ocultar(p); });
      $$("figcaption", n).forEach(ocultar);
      if(im){
        if(fotos.length){ im.src = fotos[i % fotos.length]; im.alt = ""; }
        else if(marco){ if(marco.contains(an)) h3.parentNode.insertBefore(an, h3); an.style.position = "static"; ocultar(marco); if(n.classList.contains("recuerdo")) n.style.gridTemplateColumns = "1fr"; }
        else ocultar(im);
      }
    });
  } else if(secH){
    var cajaH = $(".historia .texto, .historia > div:not(.marco), p.texto", secH) || $("p", secH), donde = cajaH.tagName === "P" ? cajaH.parentNode : cajaH;
    $$("p", donde).forEach(function(p){ if(!p.classList.contains("caps") && !p.classList.contains("eyebrow")) p.remove(); });
    var th = $("h3", donde); if(th) txt(th, "Así empezó todo");
    var mk = $(".marco", secH), mi = mk && $("i", mk);
    if(mi){ if(fotos.length){ mi.style.backgroundImage = "url('" + fotos[0] + "')"; mi.style.backgroundSize = "cover"; mi.style.backgroundPosition = "center"; } else { ocultar(mk); mk.parentNode.style.gridTemplateColumns = "1fr"; } }
    var h2h = $("h2.script", secH); if(h2h) txt(h2h, "Así empezó todo");
    H.forEach(function(x){
      var b = [x.anio, x.titulo].filter(Boolean).join(" · "), p = nuevo("p", "", cajaH.tagName === "P" ? cajaH.className : ""), bb = nuevo("b", b);
      p.appendChild(bb); if(x.texto){ p.appendChild(nuevo("br")); p.appendChild(document.createTextNode(x.texto)); } donde.appendChild(p);
    });
  } else ancla = seccionExtra(ancla, "Cómo empezó todo", "Nuestra historia", function(g, m){ enLista(g); H.forEach(function(x){ celda(g, m, [x.anio, x.titulo].filter(Boolean).join(" · "), x.texto || x.titulo); }); }) || ancla;
  if(!H.length && $("a[href='#historia']")) $$("a[href='#historia']").forEach(ocultar);

  if(!$(".bando") && !dn && hayCorte) var secCorte = seccionExtra(secPadres, "A nuestro lado", "Damas y caballeros de honor", function(g, m){
    g.style.gridTemplateColumns = (D.damas || []).length && (D.caballeros || []).length ? "1fr 1fr" : "1fr";
    [["Damas", D.damas], ["Caballeros", D.caballeros]].forEach(function(x){ if((x[1] || []).length) lineas($("p", celda(g, m, x[0], "")), x[1]); });
  });
  if(secCorte && ancla === secPadres) ancla = secCorte;

  // ---------- 7 · Palabras de los novios ----------
  var secP = K.palabras ? $(K.palabras) : $("#palabras") || $(".novios") || $(".carta-sec") || $(".carta:not(#rsvp .carta)");
  if(!secP) $$(".carta").forEach(function(c){ if(!c.closest("#rsvp, #entrada, #sobre")) secP = secP || c; });
  if(secP && !secP.matches("section, .papel")) secP = bloque(secP);
  var parrafos = (D.palabras || "").split(/\n+/).map(function(t){ return t.trim(); }).filter(Boolean).map(function(t){ return /[:,]$/.test(t) ? t : U.pulir(t); });
  if(secP && !parrafos.length) ocultar(secP);
  else if(secP){
    var palabras = $$(".palabra", secP);
    if(palabras.length){ palabras.slice(1).forEach(ocultar); lineas($(".cita", palabras[0]), parrafos); txt($(".firma", palabras[0]), D.novia + " y " + D.novio); }
    else {
      var ps = $$("p, .saludo", secP).filter(function(p){ return !p.matches(".eyebrow, .caps, .firma, .cierre, .con, .carta-cierre, .carta-firma, .titulo") && !p.closest("h2, header, figure") && !/^con todo nuestro/i.test(p.textContent.trim()); });
      var pm = ps.filter(function(p){ return !p.className; })[0] || ps[ps.length - 1];
      parrafos.forEach(function(t){ var p = pm.cloneNode(false); p.textContent = t; pm.parentNode.insertBefore(p, pm); });
      ps.forEach(function(p){ p.remove(); });
      $$(".firma", secP).forEach(function(f){ if(/dani|alex|fer |pato|naty|gabo/i.test(f.textContent)) { if(/con todo/i.test(f.textContent)) lineas(f, ["Con todo nuestro amor,", D.novia + " & " + D.novio]); else txt(f, D.novia + " & " + D.novio); } });
    }
  } else if(parrafos.length) ancla = seccionExtra(ancla, "De nuestro corazón al tuyo", "Palabras de los novios", function(g, m){ enLista(g); parrafos.forEach(function(t){ celda(g, m, "", t); }); }) || ancla;
  $$(".remite").forEach(function(r){ lineas(r, ["Con amor,", D.novia + " & " + D.novio]); });

  // ---------- 8 · Itinerario ----------
  var CLASES = [/ceremonia|misa|iglesia|civil/i, /hielo|c[oó]ctel|aperitivo|brindis|bienvenida/i, /entrada|recepci/i, /cena|comida|pastel|postre|banquete/i, /vals|baile|fiesta|mariachi|ramo|hora loca|show|m[uú]sica|dj/i, /chilaquil|tornafiesta|fogata|bye|fin|despedida/i];
  function claseI(t){ for(var i = CLASES.length - 1; i >= 0; i--) if(i !== 4 && CLASES[i].test(t)) return i; return CLASES[4].test(t) ? 4 : -1; }
  var tiempos = $$("time").filter(function(t){ return t.closest("li, .parada"); }), itI = tiempos.map(function(t){ return t.closest("li, .parada"); }), secI = bloque(itI[0]);
  function actividad(n){ return $("span:not(.punto):not(.ico), b", $("time", n).parentNode) || $("span", n); }
  if(secI && !(D.itinerario || []).length) ocultar(secI);
  else if(secI){
    itI.forEach(function(x){ x.setAttribute("data-idb", ""); });
    repetir(itI[0].parentNode, ":scope > [data-idb]", D.itinerario, function(it, m){ var k = claseI(it.actividad); return k < 0 ? null : m.filter(function(x){ return claseI(actividad(x).textContent) === k; })[0]; }, function(n, it){
      n.removeAttribute("data-idb"); var t = $("time", n), a = actividad(n), hora = horaComo(t.textContent, it.hora || ""), nt = Array.prototype.filter.call(t.childNodes, function(x){ return x.nodeType === 3 && x.nodeValue.trim(); })[0];
      if(!it.hora) hora = ""; if(nt) nt.nodeValue = hora; else t.textContent = hora;
      $$("small", n).forEach(function(s){ s.remove(); }); txt(a, it.actividad);
    });
  }

  // ---------- 9 · Menú ----------
  var M = D.menu || {}, secM = $("#menu:not(nav)") || $(".menu-sec"), ORDEN = ["entrada", "crema", "fuerte", "postre", "bebidas"], ROT = { entrada: "Entrada", crema: "Crema", fuerte: "Plato fuerte", postre: "Postre", bebidas: "Para brindar" };
  function claveM(t){ t = sin(t.toLowerCase()); return /vegetarian/.test(t) ? "" : /entrada/.test(t) ? "entrada" : /crema|sopa|segundo|ensalada/.test(t) ? "crema" : /fuerte/.test(t) ? "fuerte" : /postre/.test(t) ? "postre" : /brindar|bebida/.test(t) ? "bebidas" : null; }
  var hayMenu = ORDEN.some(function(k){ return M[k]; });
  if(secM && !hayMenu) ocultar(secM);
  else if(secM){
    var tiemposM = {}, dl = $("dl", secM), SR = "small, h4, .menu-bebidas b";
    // Sube desde el rótulo hasta la caja completa de ese tiempo (incluye su dibujo)
    function tiempoDe(s){ var e = s.parentElement; while(e.parentElement && e.parentElement !== secM && $$(SR, e.parentElement).filter(function(x){ return claveM(x.textContent) !== null; }).length === 1) e = e.parentElement; return e; }
    var rots = $$(dl ? "dt" : "small, h4, .menu-bebidas b", secM).filter(function(s){ return claveM(s.textContent) !== null && !/opci[oó]n veg/i.test(s.textContent) || dl; });
    rots.forEach(function(s){
      var k = claveM(s.textContent), it = dl ? [s, s.nextElementSibling] : [s.closest(".menu-bebidas") || tiempoDe(s)];
      if(k && !tiemposM[k]) tiemposM[k] = { it: it, s: s }; else it.forEach(function(e){ e.remove(); });
    });
    $$("small, h4", secM).forEach(function(s){ if(/vegetarian/i.test(s.textContent) && s.isConnected) { var q = tiempoDe(s); if($("h3, h4, small", q) === s) q.remove(); else s.remove(); } });
    function escribirM(o, k){
      if(o.it.length === 2){ txt(o.it[1], M[k]); return; }
      var c = o.it[0], v = $("h3, p", c), b = o.s.tagName !== "B" && $("b", c); if(c.classList.contains("menu-bebidas")){ c.textContent = ""; c.appendChild(o.s); c.appendChild(document.createTextNode(M[k])); return; }
      v = b || v; txt(v, M[k]); $$("p, em, i", c).forEach(function(e){ if(e !== v && !v.contains(e) && e.isConnected) ocultar(e); });
    }
    var previo = null, DIBM = {
      crema: '<path d="M10 22h28v8a10 10 0 0 1-10 10h-8a10 10 0 0 1-10-10z" class="relleno-suave"/><path d="M10 22h28v8a10 10 0 0 1-10 10h-8a10 10 0 0 1-10-10z"/><path d="M10 27H5M38 27h5M12 22a12 8 0 0 1 24 0"/><circle cx="24" cy="11.500" r="2" class="relleno"/>',
      bebidas: '<path d="M15 17h18l-1 6a8 8 0 0 1-16 0z" class="relleno-suave"/><path d="M14 8h20l-2 15a8 8 0 0 1-16 0zM24 31v9M16 40h16"/><path d="M15 17h18" class="fino"/>'
    };
    ORDEN.forEach(function(k){
      var o = tiemposM[k];
      if(!M[k]){ if(o) o.it.forEach(ocultar); return; }
      if(!o){
        var ref = tiemposM.fuerte || tiemposM.entrada || tiemposM.postre; if(!ref) return;
        var cl = ref.it.map(function(e){ var x = e.cloneNode(true); x.style.display = ""; return x; });
        o = { it: cl, s: cl.length === 2 ? cl[0] : $("small, h4", cl[0]) }; var dib = $(".ico svg.ico-linea", cl[0]);
        if(dib && DIBM[k]){ dib.setAttribute("viewBox", "0 0 48 48"); dib.innerHTML = DIBM[k]; }   // con su dibujo, para que quede parejo con los demás
        else $$("svg, .ico", cl[0]).forEach(function(x){ if(x.parentNode && !x.closest("h4, small")) x.remove(); });
        txt(o.s, comoEl(ref.s.textContent, ROT[k]));
        // En su lugar: después del tiempo anterior
        var antesDe = previo ? previo.it[previo.it.length - 1].nextSibling : ref.it[0].parentNode.firstChild, pa = previo ? previo.it[0].parentNode : ref.it[0].parentNode;
        cl.forEach(function(e){ pa.insertBefore(e, antesDe); });
      }
      escribirM(o, k); previo = o;
    });
  } else if(hayMenu) seccionExtra(secI && visible(secI) ? secI : ancla, "Para consentirte", "Menú", function(g, m){ ORDEN.forEach(function(k){ if(M[k]) celda(g, m, ROT[k], M[k]); }); });

  // ---------- 10 · Vestimenta ----------
  var tv = rotulo("h2, .titulo, .eyebrow, .caps, h3.titulo", /^(codigo de )?vestimenta$/), cajaV = tv && (tv.closest(".vestimenta") && tv.closest("#ubicacion") ? tv.closest(".vestimenta") : bloque(tv));
  if(cajaV){
    if(D.vestimenta === "") ocultar(cajaV);
    else {
      var nv = K.bloque ? $(".tipo", cajaV) : $(".reveal h3, h3.estilo", cajaV), estilo = U.vestimenta[0];
      if(!nv || nv === tv) nv = $$("h3", cajaV).filter(function(h){ return h !== tv && !h.closest(".dress, .prenda"); })[0];
      if(!nv && tv.matches(".eyebrow, .caps")) nv = $("h2", cajaV);
      if(!nv) nv = $("b", cajaV);
      if($(".estilo", cajaV) && $(".estilo small", cajaV)){ var es = $(".estilo", cajaV), sm = $("small", es); es.textContent = ""; es.appendChild(sm); es.appendChild(document.createTextNode(estilo)); nv = null; ocultar(sm); }
      if(nv) txt(nv, estilo);
      else if(!$(".estilo", cajaV)){ var eb = $(".eyebrow", cajaV); if(eb) txt(eb, estilo); }
      var nota = $$("p", cajaV).filter(function(p){ return /reservados para la novia/.test(p.textContent); })[0];
      if(nota) txt(nota, "El blanco y sus tonos están reservados para la novia." + (D.damas_color ? " Las damas van de " + U.colorDamas(D.damas_color) + "." : "") + " Todos los colores restantes están disponibles.");
      $$(".paleta, .muestras, .colores, .colores-marco", cajaV).forEach(ocultar);
      $$(".prenda", cajaV).forEach(function(p){ if($("h3", p) && !/^playa/.test(D.vestimenta)) ocultar(p); });
    }
  }

  // ---------- 11 · Dónde y cuándo ----------
  var cajasEv = eventos.length ? eventos : $$(".lugares > *");
  [[cajasEv[0], U.tipoCeremonia, D.hora, D.ceremonia_lugar, D.ceremonia_dir], [cajasEv[1], "Recepción", D.recepcion_hora || D.hora, D.recepcion_lugar, D.recepcion_dir]].forEach(function(x){
    var e = x[0]; if(!e) return;
    var ho = $(".hora, .hr", e), h3 = $("h3", e), pb = $("p b", e), lu = $(".lugar", e), tipo = $(".tipo, .info .eyebrow", e), a = $("a.btn, a.boton, a", e);
    if(ho){ var sm = $("small", ho); if(sm){ var q = U.hora12(x[2]).split(" "); sm.textContent = comoEl(sm.textContent, q[1]); ho.firstChild.nodeValue = q[0] + " "; } else txt(ho, horaComo(ho.textContent, x[2])); }
    if(tipo){ txt(tipo, comoEl(tipo.textContent, x[1])); txt(h3, x[3]); var p = $$("p", e).filter(function(p){ return p !== tipo; })[0]; if(x[4]) txt(p, x[4]); else ocultar(p); }
    else { txt(h3, comoEl(h3.textContent, x[1]));
      if(pb){ var pp = pb.parentNode; pp.textContent = ""; txt(pb, x[3]); pp.appendChild(pb); if(x[4]){ if(getComputedStyle(pb).display !== "block") pp.appendChild(nuevo("br")); pp.appendChild(document.createTextNode(x[4])); } }
      else if(lu && !lu.contains(h3)){ txt(lu, x[3]); var di = $(".dir", e); if(x[4]) txt(di, x[4]); else ocultar(di); }
      else lineas($("p", e), [x[3], x[4]].filter(Boolean)); }
    if(a){ a.href = U.mapa(x[3], x[4]); a.target = "_blank"; a.rel = "noopener"; }
  });
  $$(".detalles > div").forEach(function(d){ var h = $("h3", d), t = h && sin(h.textContent.trim().toLowerCase()); if(t === "ceremonia" || t === "recepcion"){ var c = t === "ceremonia"; txt($(".hora", d), horaComo($(".hora", d).textContent, c ? D.hora : D.recepcion_hora || D.hora)); lineas($("p", d), (c ? [D.ceremonia_lugar, D.ceremonia_dir] : [D.recepcion_lugar, D.recepcion_dir]).filter(Boolean)); } });
  Object.keys(K.pase || {}).forEach(function(s){ txt($(s), (D.recepcion_lugar || "").toUpperCase()); });

  // ---------- 12 · ¿Por qué este lugar? ----------
  var tl = rotulo("h2, .titulo, .lado", /por que (este lugar|elegimos)/), secL = bloque(tl), R0 = D.razones || [];
  if(secL && !D.porque && !R0.length) ocultar(secL);
  else if(secL){
    var gr = $(".razones", secL), ps2 = $$("p", secL).filter(function(p){ return !p.matches(".eyebrow, .caps, .titulo") && !p.closest(".razones, .titulo"); });
    ps2.slice(1).forEach(ocultar);
    if(ps2[0]){ if(D.porque) txt(ps2[0], D.porque); else if(gr) ocultar(ps2[0]); else txt(ps2[0], R0.map(U.inicial).join(" · ")); }
    if(gr && R0.length){ repetir(gr, null, R0, null, function(n, t){ var h = $("h3", n); txt(h, U.inicial(t)); $$("p", n).forEach(ocultar); }); if(R0.length < 3 && matchMedia("(min-width:761px)").matches) gr.style.gridTemplateColumns = "repeat(" + R0.length + ",1fr)"; }
    else if(gr) ocultar(gr);
    else if(D.porque && R0.length){ var pr = ps2[0].cloneNode(false); pr.textContent = R0.map(U.inicial).join(" · "); pr.style.marginTop = "14px"; ps2[0].parentNode.insertBefore(pr, ps2[0].nextSibling); }
  } else if(D.porque || R0.length) seccionExtra(secEv, "Un lugar especial", "¿Por qué este lugar?", function(g, m){ if(D.porque){ enLista(g); celda(g, m, "", D.porque); if(R0.length) celda(g, m, "", R0.map(U.inicial).join(" · ")); } else R0.forEach(function(r){ celda(g, m, "", U.inicial(r)); }); });

  // ---------- 13 · Hospedaje ----------
  var ho0 = D.hoteles || [], gh0 = $(".hoteles") || $(".etiquetas"), secHo = bloque(gh0);
  if(gh0 && !ho0.length){ if(gh0.classList.contains("etiquetas")){ ocultar(gh0); ocultar($("#hospedaje")); } else ocultar(secHo); }
  else if(gh0) repetir(gh0, null, ho0, null, function(n, it){
    var h = $("h3", n); txt(h, comoEl(h.textContent, it.nombre));
    $$(".hotel-foto, .img, img", n).forEach(function(f){ if(C.diseno !== "daniela-y-alejandro") ocultar(f); });
    if($(".hotel-foto", n)) $$(".ico", n).forEach(function(i){ i.style.position = "static"; i.style.margin = "0 0 12px"; });
    $$("p", n).forEach(function(p, i){ if(!i && it.detalle) txt(p, it.detalle); else ocultar(p); });
    var a = $("a", n); if(a){ if(it.link){ a.href = it.link; a.target = "_blank"; a.rel = "noopener"; a.removeAttribute("onclick"); txt(a, "Ver hotel"); } else ocultar(a); }
  });
  else if(ho0.length) seccionExtra(secEv, "Para tu comodidad", "Hospedaje sugerido", function(g, m){ enLista(g); ho0.forEach(function(x){ var n = celda(g, m, "Hotel", x.nombre, x.detalle); if(x.link){ var a = nuevo("a", "Ver hotel", "btn"); a.href = x.link; a.target = "_blank"; a.rel = "noopener"; a.style.marginTop = "10px"; n.appendChild(a); } }); });
  if(gh0 && ho0.length === 1){ gh0.style.gridTemplateColumns = "minmax(0,560px)"; gh0.style.justifyContent = "center"; }

  // ---------- 14 · Galería ----------
  var gal = $(".galeria") || $(".polaroids") || $("#carrusel"), nf = fotos.length;
  if(gal && !nf){ if(gal.id === "carrusel"){ var pc = gal.parentNode; ocultar(pc); if(pc.previousElementSibling && pc.previousElementSibling.classList.contains("titulo")) ocultar(pc.previousElementSibling); } else ocultar(bloque(gal)); $$("a[href='#galeria']").forEach(ocultar); }
  else if(gal){
    repetir(gal, null, fotos, null, function(n, url){ if(n.tagName === "A") n.href = url; var im = $("img", n); im.src = url; im.removeAttribute("srcset"); im.alt = "Foto de " + D.novia + " y " + D.novio; im.style.objectPosition = "center"; $$("span, figcaption", n).forEach(ocultar); });
    if(nf < 4 && gal.classList.contains("galeria") && getComputedStyle(gal).display === "grid"){
      $$("a", gal).forEach(function(a){ a.classList.remove("alta", "ancha", "v"); });
      gal.style.gridTemplateColumns = "repeat(" + nf + ", 1fr)"; gal.style.gridAutoRows = nf === 1 ? "min(70vh, 460px)" : "min(56vh, 380px)";
      if(nf === 1){ gal.style.maxWidth = "560px"; gal.style.marginLeft = gal.style.marginRight = "auto"; }
    }
    if(nf < 3) $$(".desliza").forEach(ocultar);
  }

  // ---------- 15 · Mesa de regalos ----------
  var G = D.regalos || {}, tarj = {}, molde = null, algo = false;
  $$(".regalo, .caja, .op").forEach(function(r){ var h = $("h3", r), t = h && sin(h.textContent.trim().toLowerCase()), k = !t ? null : /^liverpool/.test(t) ? "liverpool" : /^amazon/.test(t) ? "amazon" : /^lluvia/.test(t) ? "sobres" : /luna de miel/.test(t) ? "luna" : /^transferencia/.test(t) ? "clabe" : null; if(k) tarj[k] = r; });
  molde = tarj.liverpool || tarj.clabe; var secR = bloque(molde);
  [["liverpool", G.liverpool], ["amazon", G.amazon], ["luna", G.luna], ["sobres", G.sobres], ["clabe", G.clabe]].forEach(function(x){
    var r = tarj[x[0]], k = x[0];
    if(!x[1]) return ocultar(r);
    algo = true;
    if(!r && molde){
      r = molde.cloneNode(true); r.style.display = ""; $$(":scope > svg, :scope > .ico, .ico-linea", r).forEach(function(s){ s.remove(); }); molde.parentNode.appendChild(r);
      var h = $("h3", r); txt(h, comoEl(h.textContent, { liverpool: "Liverpool", amazon: "Amazon", luna: "Luna de miel", sobres: "Lluvia de sobres", clabe: "Transferencia" }[k]));
    }
    var p = $("p", r), dato = $(".dato, code", r), a = $("a.btn, a.boton, button.btn, button.boton", r);
    if(k === "liverpool") txt(dato, (/^evento/i.test(dato.textContent.trim()) ? "Evento " : "") + G.liverpool);
    if(k === "amazon"){ txt(p, "Lista de bodas"); txt(dato, D.novia + " & " + D.novio); enlace(a, G.amazon, "Ver lista"); }
    if(k === "sobres" && /parisino|ba[uú]l|piedra|navide/.test(r.textContent)) txt(p, "Habrá un cofre especial en la recepción.");
    if(k === "luna"){ txt(p, "Ayúdanos a vivir el viaje de nuestros sueños con la cantidad que tú gustes."); if(dato) txt(dato, "Fondo de luna de miel"); enlace(a, G.luna, "Abrir link"); }
    if(k === "clabe"){ var num = "CLABE " + G.clabe.replace(/(\d{4})(?=\d)/g, "$1 "); if(p){ txt(p, G.banco || "Transferencia"); txt(dato, dato.tagName === "CODE" ? num.slice(6) : num); } else { txt($("h3", r), "Transferencia"); lineas(dato, [G.banco, num].filter(Boolean)); } if(a) a.setAttribute("data-copiar", G.clabe); }
    function enlace(b, url, t){
      if(!b){ b = $("a.btn, a.boton", molde) || $("button", molde); if(!b) return; b = nuevo("a", "", b.className); r.appendChild(b); }
      if(b.tagName !== "A"){ var z = nuevo("a", "", b.className); b.parentNode.replaceChild(z, b); b = z; }
      b.textContent = t; b.href = url; b.target = "_blank"; b.rel = "noopener"; b.removeAttribute("onclick"); b.removeAttribute("data-copiar");
    }
  });
  if(!algo){ var ov = $("#regalos.ovalo"); ocultar(ov || secR); }

  // ---------- 16 · Confirmación ----------
  var Q = new URLSearchParams(location.search), para = (Q.get("para") || "").trim().slice(0, 60), rs = $("#rsvp");
  if(para){
    // Los diseños que ya saben poner el nombre del invitado lo leen de "invitado"
    if(!Q.get("invitado")){ Q.set("invitado", U.nombre(para)); try { history.replaceState(null, "", location.pathname + "?" + Q.toString() + location.hash); } catch(e){} }
    var nom = K.para && $(K.para), ds = document.getElementById("datos-cliente");
    if(nom && !$("#para-invitado") && ds){ var pp = nuevo("p", "Para", "idb-para"), pi = nuevo("p", U.nombre(para), "idb-invitado"); nom.parentNode.insertBefore(pp, nom); nom.parentNode.insertBefore(pi, nom);
      var st = nuevo("style"); st.textContent = ".idb-para{margin:0 0 2px!important;font-size:.72rem!important;letter-spacing:.3em;text-transform:uppercase;opacity:.75;text-align:center}.idb-invitado{margin:0 0 12px!important;font-size:1.35rem!important;line-height:1.25;text-align:center}"; document.head.appendChild(st); }
    var fn = $("#rsvp [name=nombre]"); if(fn) fn.value = U.nombre(para);
  }
  if(rs){
    if(!Q.get("pases")){
      window.IDB_GENERAL = true;
      $$("#rsvp .pase, #rsvp .etiqueta-wrap, #rsvp .boleto-cabeza").forEach(ocultar);
      document.addEventListener("DOMContentLoaded", function(){
        var sp = $("#f-pases"), sc = $("#f-cantidad");
        if(sp){ sp.innerHTML = ""; for(var i = 1; i <= 10; i++){ var o = nuevo("option", String(i)); o.value = i; sp.appendChild(o); } }
        if(sc){ var otras = $$("option", sc).filter(function(o){ return !/^\d+ persona/.test(o.textContent); }); sc.innerHTML = ""; for(var j = 1; j <= 10; j++){ var q = nuevo("option", j + (j === 1 ? " persona" : " personas")); q.value = j; sc.appendChild(q); } otras.forEach(function(o){ sc.appendChild(o); }); sc.value = "1"; }
      });
    }
    var li = $(".limite", rs) || $$("p, .eyebrow, .caps, .sub", rs).filter(function(p){ return /antes del/i.test(p.textContent) && !p.closest("form"); })[0];
    if(li){
      if(!D.limite){ if(/^antes del/i.test(li.textContent.trim())) txt(li, "Nos encantará verte"); else ocultar(li); }
      else { var bl = $("b", li), L = fecha(D.limite); if(bl) txt(bl, U.fechaLarga(D.limite)); else li.textContent = li.textContent.replace(/\d{1,2} de [a-zé]+( de \d{4})?/i, function(m, y){ return L.d + " de " + MESES[L.m - 1] + (y ? " de " + L.a : ""); }); }
    }
    var ad = $(".adultos, .solo-adultos", rs) || $(".adultos, .solo-adultos"); if(!D.adultos) ocultar(ad);
    if(D.confirmar === false){
      if(D.adultos && ad){ var cu = ad.parentNode; $$(":scope > *", cu).forEach(function(e){ if(e !== ad && !/^IMG$/.test(e.tagName)) ocultar(e); }); } else ocultar(rs);
      $$("a[href='#rsvp']").forEach(ocultar);
    }
  }

  // ---------- 17 · Hashtag ----------
  // Diseño sin lugar para el hashtag: va en el cierre, debajo de la firma
  if(D.hashtag && !$(".hashtag, .hash")){
    var fi = $(".cierre .firma, .final .firma");
    if(fi){ var ph = nuevo("p", "Comparte tus fotos con nuestro hashtag"), bh = nuevo("p", D.hashtag); ph.style.margin = "22px 0 2px"; bh.style.cssText = "margin:0;font-weight:600;font-size:1.25em;overflow-wrap:anywhere"; fi.parentNode.insertBefore(ph, fi.nextSibling); ph.parentNode.insertBefore(bh, ph.nextSibling); }
  }
  $$(".hashtag, .hash").forEach(function(h){
    if(D.hashtag){ txt(h, D.hashtag); $$("[data-copiar^='#']").forEach(function(b){ b.setAttribute("data-copiar", D.hashtag); }); return; }
    var s = h.closest("section"); if(s && !s.classList.contains("final")) ocultar(s); else { ocultar(h); if(h.nextElementSibling && /hashtag/i.test(h.nextElementSibling.textContent)) ocultar(h.nextElementSibling); }
  });
  if(K.despues) K.despues();

  // Menú de navegación (Hobbiton): sin enlaces a partes que no aparecen
  $$("nav a[href^='#']").forEach(function(a){ var s = document.getElementById(a.getAttribute("href").slice(1)); if(!s || s.style.display === "none") a.remove(); });

  // Nombres largos: se achican hasta caber
  function ajustar(){ $$("h1, .nombres, .nom, .s-nom, .st-nom, .nombres-g, .sobre-nombres, .firma, .carta-firma, .firma-f, .nombres-f").forEach(function(e){
    if(!e.getClientRects().length) return; e.style.fontSize = "";
    var caja = getComputedStyle(e).display === "inline" ? e.parentElement : e, cs = getComputedStyle(caja), lim = Math.min(document.documentElement.clientWidth - 16, caja.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
    var r = document.createRange(), t = parseFloat(getComputedStyle(e).fontSize), i = 0; r.selectNodeContents(e); if(lim < 40) return;
    while(i++ < 14 && r.getBoundingClientRect().width > lim + 2){ t *= .94; e.style.fontSize = t + "px"; }
  }); }
  window.IDB_AJUSTAR = ajustar;
  document.addEventListener("DOMContentLoaded", ajustar); if(document.fonts && document.fonts.ready) document.fonts.ready.then(ajustar);
};
