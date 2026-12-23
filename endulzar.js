// Le pone palabras bonitas a lo que escribe la pareja: "en un café" → "en un maravilloso café".
// Solo agrega un adjetivo; nunca cambia lo que contaron, y si ellos ya pusieron uno, lo respeta.
(function(){
  "use strict";
  // palabra que escriben → adjetivos posibles (se usa el primero que no se haya usado en esa invitación)
  var M = {
    "caf[eé]|cafecito": "maravilloso,encantador", "cafeter[ií]a": "encantadora,linda", "restaurante?|restorán": "encantador,maravilloso", "bar": "divertido,increíble", "antro": "divertido,increíble",
    "atardecer": "hermoso,mágico", "amanecer": "hermoso,mágico", "tarde|tardecita": "hermosa,linda", "noche": "mágica,hermosa", "ma[ñn]ana": "hermosa,linda", "d[ií]a": "hermoso,lindo", "verano": "inolvidable,hermoso", "invierno": "inolvidable,hermoso", "oto[ñn]o": "inolvidable,hermoso", "primavera": "inolvidable,hermosa", "navidad": "mágica,hermosa",
    "playa": "hermosa,maravillosa", "parque": "hermoso,lindo", "jard[ií]n": "hermoso,precioso", "lago": "hermoso,precioso", "cascada": "hermosa,impresionante", "monta[ñn]a": "hermosa,majestuosa", "bosque": "mágico,hermoso", "cenote": "mágico,hermoso", "mirador": "hermoso,increíble", "plaza": "hermosa,linda", "pueblito|pueblo": "hermoso,encantador", "ciudad": "hermosa,maravillosa", "hacienda": "hermosa,maravillosa", "iglesia": "hermosa,preciosa", "terraza": "hermosa,linda",
    "viaje": "inolvidable,maravilloso", "paseo": "hermoso,lindo", "fiesta": "divertida,increíble", "posada": "divertida,linda", "boda": "hermosa,inolvidable", "concierto": "increíble,inolvidable", "cumplea[ñn]os": "inolvidable,divertido", "cena": "romántica,deliciosa", "comida": "deliciosa,linda", "picnic": "romántico,lindo", "cita": "maravillosa,linda", "baile": "inolvidable,lindo", "reuni[oó]n": "linda,divertida",
    "amiga": "querida,gran", "amigo": "querido,gran", "sorpresa": "hermosa,linda", "beso": "dulce,mágico", "abrazo": "tierno,dulce", "sonrisa": "hermosa,linda", "mirada": "dulce,tierna", "anillo": "hermoso,precioso", "historia": "hermosa,linda", "lugar": "maravilloso,hermoso", "momento": "inolvidable,mágico"
  };
  var DULCE = "(?:muy|m[aá]s|tan|hermos|bonit|lind|bell|precios|maravillos|especial|incre[ií]ble|inolvidable|m[aá]gic|rom[aá]ntic|so[ñn]ad|perfect|divertid|encantador|delicios|querid|buen|gran|espectacular|fant[aá]stic|chul|padr[ií]sim|dulce|tiern|fe[oa]\\b|horrible|terrible|trist|mal[oa]?\\b|peor|pinche)";
  var DUELO = /falleci|muri[oó]|funeral|velorio|hospital|enferm|accidente|luto|pandemia/i;
  var L = "a-záéíóúüñA-ZÁÉÍÓÚÜÑ", LISTA = Object.keys(M).map(function(k){ return [new RegExp("^(?:" + k + ")$", "i"), M[k].split(",")]; });
  function texto(t, usados){
    if(!t || DUELO.test(t)) return t; var van = 0;
    function elige(p){ var a = LISTA.filter(function(x){ return x[0].test(p); })[0]; if(!a) return ""; var r = a[1].filter(function(x){ return !usados[x]; })[0] || ""; if(r) usados[r] = 1; return r; }
    // "al atardecer" → "en un hermoso atardecer"
    t = t.replace(/(^|[^a-záéíóúüñ])(a)l (atardecer|amanecer)(?=$|\s*[.,;:!…]|\s*$)/i, function(m, antes, a, p){ var j = elige(p); if(!j) return m; van++; return antes + (a === "A" ? "En" : "en") + " un " + j + " " + p; });
    return t.replace(new RegExp("(^|[^" + L + "])(una?|la|el)(\\s+)([" + L + "]+)(?=([^" + L + "]*)([" + L + "]*))", "gi"), function(m, antes, art, esp, p, sep, sig){
      if(van >= 2 || new RegExp("^" + DULCE, "i").test(sig) && !/[.,;:!?\n]/.test(sep)) return m;
      if(/^(la|el)$/i.test(art) && !(/^playa$/i.test(p) && /(^|\s)en\s*$/i.test(antesDe(t, arguments[arguments.length - 2], antes)))) return m;   // con "la" o "el" casi siempre suena raro: solo "en la playa"
      if(/^(d[ií]a|noche|tarde|ma[ñn]ana)$/i.test(p) && /^(antes|despu[eé]s|que|de|y|en|me|nos|le|a|por|cualquiera|noche)$/i.test(sig) && !/[.,;:!?\n]/.test(sep) && (/^d/i.test(p) || !/^(de|en|y|a|me|nos|le)$/i.test(sig))) return m;
      if(/^(amig[oa]|lugar|momento)$/i.test(p) && /^(que|donde)$/i.test(sig)) return m;
      var j = elige(p); if(!j) return m; van++; return antes + art + esp + j + " " + p;
    });
    function antesDe(s, i, a){ return s.slice(0, i) + a; }
  }
  window.IDB_ENDULZAR = function(textos){ var u = {}; return textos.map(function(t){ return texto(t, u); }); };
})();
