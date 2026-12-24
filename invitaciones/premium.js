/* Cuadro "Fotos, video y canción": hasta 20 fotos, el video de la pareja y el enlace de su canción. Solo lo ve la pareja, ya pagada. En Esencial sale nada más la canción. */
window.IDB_PREMIUM = function(C, aviso, boton){
  var MAX = 20, fotos = (C.fotos_ids || []).slice(), video = C.video || "", can = C.cancion || { nombre: "", url: "" }, cambio = false, ocupado = 0, caja = null;
  function el(t, x, c){ var e = document.createElement(t); if(x) e.textContent = x; if(c) e.className = c; if(t === "button") e.type = "button"; return e; }
  var ROT = C.premium ? "Fotos, video y canción" : "Nuestra canción";
  function rotulo(){ boton.textContent = ROT; }
  rotulo();
  var css = el("style"); css.className = "idb-css";
  css.textContent = ".idb-pr{position:fixed;inset:0;z-index:100003;background:rgba(58,18,48,.45);display:none;align-items:center;justify-content:center;padding:14px;font:16px/1.45 Jost,system-ui,sans-serif;color:#3a1230}.idb-pr.on{display:flex}.idb-pr *{box-sizing:border-box}" +
    ".idb-pr-c{background:#fff;border-radius:22px;width:min(100%,480px);max-height:calc(100dvh - 28px);overflow:auto;padding:22px 18px 18px;position:relative;box-shadow:0 18px 50px rgba(58,18,48,.3)}.idb-pr h3{font:500 1.5rem/1.2 'Bodoni Moda','Cormorant Garamond',serif;margin:0 44px 14px 0;color:#3a1230}" +
    ".idb-pr button,.idb-pr label.sube,.idb-pr a.g{font:600 1rem Jost,system-ui,sans-serif;color:#3a1230;cursor:pointer}.idb-pr .x{position:absolute;top:8px;right:8px;width:44px;height:44px;border:0;background:none;font-size:1.8rem;font-weight:400;line-height:1;color:#7a5a6e}" +
    ".idb-pr section{all:unset;display:block;border:1px solid #f3d3e6;border-radius:18px;padding:14px;margin:0 0 12px}.idb-pr h4{font:600 1.08rem Jost,system-ui,sans-serif;margin:0 0 2px;color:#a83279}.idb-pr p{margin:0 0 10px;font-size:.95rem;color:#6d5063}" +
    ".idb-pr .fs{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;margin:0 0 10px}.idb-pr .fs div{position:relative;aspect-ratio:1;border-radius:10px;background:#fbeaf4}.idb-pr .fs img{width:100%;height:100%;object-fit:cover;border-radius:10px;display:block}.idb-pr .fs button{position:absolute;top:-6px;right:-6px;width:28px;height:28px;border-radius:50%;border:1.5px solid #f0b9c4;background:#fff;color:#b3202e;font-size:1.1rem;line-height:1;padding:0}" +
    ".idb-pr label.sube,.idb-pr .g{display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;border-radius:99px;border:0;background:#fec0e7;text-align:center;text-decoration:none;padding:8px 14px}.idb-pr label.sube input{position:absolute;width:1px;height:1px;opacity:0}.idb-pr label.sube:focus-within{outline:3px solid #c2418f}.idb-pr .no{opacity:.55;pointer-events:none}" +
    ".idb-pr input[type=text]{display:block;width:100%;font:16px Jost,system-ui,sans-serif;color:#3a1230;border:1.5px solid #f3b6d9;border-radius:14px;padding:12px 14px;margin:0 0 10px;background:#fff}.idb-pr video{display:block;max-width:100%;max-height:230px;margin:0 auto 10px;border-radius:12px;background:#000}.idb-pr .quita{display:block;margin:8px auto 0;border:0;background:none;color:#b3202e;font-weight:500;min-height:40px}" +
    ".idb-pr .av{height:10px;border-radius:99px;background:#fbeaf4;overflow:hidden;margin:0 0 10px}.idb-pr .av i{display:block;height:100%;width:0;background:#c2418f;transition:width .25s}.idb-pr .ver{display:flex;align-items:center;gap:8px;margin:0 0 8px;flex-wrap:wrap}.idb-pr .ver i{width:26px;height:26px;border-radius:50%;flex:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14)}.idb-pr .ver a{flex:1 1 calc(100% - 92px);min-width:0;overflow-wrap:anywhere;color:#3a1230;font-weight:600}.idb-pr .ver button{border:1.5px solid #f3b6d9;background:#fff;border-radius:99px;min-height:40px;padding:0 12px;font-size:.92rem}.idb-pr .ver button{order:2;flex:1}.idb-pr .ver button:last-child{order:1;flex:none;padding:0;width:40px;color:#b3202e;font-size:1.2rem}";
  document.head.appendChild(css);

  function pide(accion, cuerpo, tipo){
    return fetch(C.api + "premium.php?accion=" + accion, { method: "POST", headers: { "X-Slug": C.slug, "X-Clave": C.token, "Content-Type": tipo || "application/json" }, body: tipo ? cuerpo : JSON.stringify(cuerpo || {}) })
      .then(function(r){ return r.json().catch(function(){ throw new Error("El servidor no respondió. Intenta de nuevo."); }); }).then(function(r){ if(!r.ok) throw new Error(r.error || "No se pudo guardar"); return r; });
  }
  function mal(e){ aviso(e && e.message && !/Failed to fetch|Load failed|NetworkError/.test(e.message) ? e.message : "Se fue la conexión. Intenta de nuevo."); }
  function salir(e){ e.preventDefault(); e.returnValue = ""; }
  function trabaja(n){ ocupado += n; if(ocupado) addEventListener("beforeunload", salir); else removeEventListener("beforeunload", salir); }

  // ---------- Fotos ----------
  function achicar(a){
    return new Promise(function(ok, no){
      var u = URL.createObjectURL(a), g = new Image(); g.onerror = function(){ URL.revokeObjectURL(u); no(new Error("Una de las fotos no se pudo leer")); };
      g.onload = function(){ var m = Math.min(1, 1600 / Math.max(g.naturalWidth, g.naturalHeight)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(g.naturalWidth * m)); c.height = Math.max(1, Math.round(g.naturalHeight * m)); var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(g, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", .85)); };
      g.src = u;
    });
  }
  function bloqueFotos(){
    var s = el("section"), h = el("h4", "Fotos"), p = el("p"), g = el("div", "", "fs"), l = el("label", "", "sube"), lt = el("span"), i = el("input"); i.type = "file"; i.accept = "image/*"; i.multiple = true; l.appendChild(lt); l.appendChild(i);
    function pinta(){
      g.innerHTML = ""; fotos.forEach(function(id, k){ var d = el("div"), m = el("img"), x = el("button", "×"); m.src = C.api + "foto.php?id=" + id; m.alt = "Foto " + (k + 1); x.setAttribute("aria-label", "Quitar foto " + (k + 1)); x.onclick = function(){ var v = fotos.slice(); fotos.splice(k, 1); pinta(); guarda().catch(function(e){ fotos = v; pinta(); mal(e); }); }; d.appendChild(m); d.appendChild(x); g.appendChild(d); });
      g.style.display = fotos.length ? "" : "none"; p.textContent = "Llevas " + fotos.length + " de " + MAX + "."; lt.textContent = "+ Agregar fotos"; l.style.display = fotos.length >= MAX ? "none" : ""; l.classList.remove("no"); i.disabled = false; rotulo();
    }
    function guarda(){ return pide("fotos", { fotos: fotos }).then(function(){ cambio = true; }); }
    i.onchange = function(){
      var f = Array.prototype.slice.call(i.files), cabe = MAX - fotos.length, n = 0, fallo = null; if(!f.length) return; if(f.length > cabe){ aviso("Solo caben " + cabe + " más; se suben las primeras"); f = f.slice(0, cabe); }
      i.disabled = true; l.classList.add("no"); trabaja(1);
      f.reduce(function(t, a){ return t.then(function(){ lt.textContent = "Subiendo " + ++n + " de " + f.length + "…"; return achicar(a).then(function(d){ return fetch(C.api + "editar-foto.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: C.slug, token: C.token, foto: d }) }); }).then(function(r){ return r.json(); }).then(function(r){ if(!r.ok) throw new Error(r.error); if(fotos.indexOf(r.id) < 0) fotos.push(r.id); }).catch(function(e){ fallo = e; }); }); }, Promise.resolve())
        .then(guarda).then(function(){ if(fallo) mal(fallo); else aviso("Fotos guardadas ✓"); }, mal).then(function(){ trabaja(-1); i.value = ""; pinta(); });
    };
    [h, p, g, l].forEach(function(e){ s.appendChild(e); }); pinta(); return s;
  }

  // ---------- Video ----------
  function bloqueVideo(){
    var s = el("section"), h = el("h4", "Video"), p = el("p"), hueco = el("div"), av = el("div", "", "av"), ba = el("i"), l = el("label", "", "sube"), lt = el("span"), i = el("input"), q = el("button", "Quitar video", "quita"); i.type = "file"; i.accept = "video/*"; av.appendChild(ba); l.appendChild(lt); l.appendChild(i);
    function pinta(){
      hueco.innerHTML = ""; av.style.display = "none"; p.textContent = video ? "Ya se ve en tu invitación, abajo de las fotos." : "Súbelo desde tu celular, hasta 100 MB. Se ve en tu invitación, abajo de las fotos.";
      if(video){ var v = el("video"); v.src = video + "#t=0.1"; v.controls = true; v.setAttribute("playsinline", ""); v.preload = "metadata"; hueco.appendChild(v); }
      lt.textContent = video ? "Cambiar video" : "+ Subir video"; q.style.display = video ? "" : "none"; l.classList.remove("no"); i.disabled = false; rotulo();
    }
    i.onchange = function(){
      var a = i.files[0]; if(!a) return; if(a.size > 100 * 1048576){ aviso("El video pesa más de 100 MB. Recórtalo un poco y súbelo otra vez."); i.value = ""; return; }
      i.disabled = true; l.classList.add("no"); q.style.display = "none"; av.style.display = ""; ba.style.width = "0"; lt.textContent = "Subiendo… 0%"; trabaja(1);
      pide("iniciar", { bytes: a.size }).then(function(r){
        var total = Math.ceil(a.size / r.pedazo), n = 0;
        function manda(k, veces){ return pide("pedazo&id=" + r.id + "&n=" + k, a.slice(k * r.pedazo, (k + 1) * r.pedazo), "application/octet-stream").catch(function(e){ if(veces >= 3) throw e; return new Promise(function(z){ setTimeout(z, 1200 * (veces + 1)); }).then(function(){ return manda(k, veces + 1); }); }); }
        function sigue(){ if(n >= total) return; return manda(n, 0).then(function(){ n++; var t = Math.round(n / total * 100); ba.style.width = t + "%"; lt.textContent = "Subiendo… " + t + "%"; return sigue(); }); }
        return Promise.resolve(sigue()).then(function(){ return pide("terminar&id=" + r.id); });
      }).then(function(r){ video = r.url; cambio = true; aviso(r.hevc ? "Video guardado. Pruébalo también en un Android: si no se ve, mándanoslo por WhatsApp." : "Video guardado ✓"); }, mal).then(function(){ trabaja(-1); i.value = ""; pinta(); });
    };
    q.onclick = function(){ if(!confirm("¿Quitar el video de tu invitación?")) return; pide("quitar-video").then(function(){ video = ""; cambio = true; pinta(); }, mal); };
    [h, p, hueco, av, l, q].forEach(function(e){ s.appendChild(e); }); pinta(); return s;
  }

  // ---------- Canción: un botón en la invitación que abre su canción en Spotify o YouTube ----------
  function bloqueCancion(){
    var s = el("section"), h = el("h4", "Nuestra canción"), p = el("p"), i = el("input"), u = el("input"), b = el("button", "Poner nuestra canción", "g"), q = el("button", "Quitar canción", "quita");
    i.type = u.type = "text"; i.maxLength = 160; u.maxLength = 300; i.placeholder = "Nombre de la canción y artista"; u.placeholder = "Pega aquí el enlace de Spotify o YouTube"; i.setAttribute("aria-label", i.placeholder); u.setAttribute("aria-label", "Enlace de Spotify o YouTube"); u.inputMode = "url"; u.autocomplete = "off"; i.value = can.nombre; u.value = can.url;
    function pinta(){ p.textContent = can.url ? "¡Listo! Tus invitados la escuchan con el botón “Escuchar en " + (/youtube/.test(can.url) ? "YouTube" : "Spotify") + "”." : "En Spotify o YouTube busca tu canción, toca Compartir y luego Copiar enlace. Pégalo aquí."; b.textContent = can.url ? "Cambiar canción" : "Poner nuestra canción"; q.style.display = can.url ? "" : "none"; }
    function tras(){ var S = window.IDB_SEC, l = S ? S.lista() : [], r = l.filter(function(x){ return /historia|palabras/i.test(S.nombre(x)); }).pop() || l[1] || l[0]; return r ? r.k : ""; }
    function manda(url){ b.disabled = q.disabled = true; return pide("cancion", { nombre: i.value.trim(), url: url, tras: tras() }).then(function(r){ can = { nombre: i.value.trim(), url: r.url }; u.value = r.url; cambio = true; pinta(); aviso(r.url ? "Tu canción ya está ✓" : "Canción quitada"); }, mal).then(function(){ b.disabled = q.disabled = false; }); }
    b.onclick = function(){ if(!i.value.trim()){ i.focus(); aviso("Escribe la canción y el artista"); return; } if(!u.value.trim()){ u.focus(); aviso("Pega el enlace de Spotify o YouTube"); return; } manda(u.value.trim()); };
    q.onclick = function(){ if(confirm("¿Quitar “Nuestra canción” de tu invitación?")) manda(""); };
    [h, p, i, u, b, q].forEach(function(e){ s.appendChild(e); }); pinta(); return s;
  }

  // ---------- Otras versiones: la misma invitación en otros colores, cada una con su enlace ----------
  function bloqueVersiones(){
    var s = el("section"), h = el("h4", "Tus versiones"), p = el("p"), g = el("div"), i = el("input"), b = el("button", "Guardar la que tengo ahora", "g"), l = C.versiones = C.versiones || []; i.type = "text"; i.maxLength = 40; i.placeholder = "Nombre · Ej. Rosa"; i.setAttribute("aria-label", "Nombre de esta versión"); s.id = "idb-versiones";
    function copia(v){ var u = C.publica + "?v=" + v.id; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function(){ aviso("Enlace de “" + v.nombre + "” copiado ✓"); }, function(){ prompt("Copia tu enlace:", u); }); }
    function llega(r){ l = C.versiones = r.versiones; pinta(); }
    function pinta(){
      p.textContent = l.length ? "Llevas " + l.length + " de 10. Cada una tiene su enlace." : "Guarda hasta 10 colores distintos de tu invitación y manda el que quieras. Cada uno tiene su enlace."; g.innerHTML = "";
      l.forEach(function(v){
        var f = el("div", "", "ver"), d = el("i"), n = el("a", v.nombre), c = el("button", "Copiar enlace"), u = el("button", "Usar"), q = el("button", "×"); d.style.background = v.color || "linear-gradient(135deg,#fec0e7,#c2418f)"; n.href = C.publica + "?v=" + v.id; n.target = "_blank"; n.rel = "noopener"; q.setAttribute("aria-label", "Quitar versión " + v.nombre); u.title = "Ponerla como la principal";
        c.onclick = function(){ copia(v); }; u.onclick = function(){ if(!confirm("¿Poner “" + v.nombre + "” como tu invitación principal? Los colores que tienes ahora se cambian; guárdalos antes si los quieres conservar.")) return; pide("usar-version", { id: v.id }).then(function(){ cambio = true; cerrar(); }, mal); };
        q.onclick = function(){ if(confirm("¿Quitar la versión “" + v.nombre + "”? Su enlace ya no mostrará esos colores.")) pide("quitar-version", { id: v.id }).then(llega, mal); }; [d, n, c, u, q].forEach(function(e){ f.appendChild(e); }); g.appendChild(f);
      }); i.style.display = b.style.display = l.length >= 10 ? "none" : "";
    }
    b.onclick = function(){ var n = i.value.trim(); if(!n){ i.focus(); aviso("Ponle un nombre, por ejemplo Rosa"); return; } b.disabled = true; pide("guardar-version", { nombre: n }).then(function(r){ i.value = ""; llega(r); aviso("Versión guardada ✓"); }, mal).then(function(){ b.disabled = false; }); };
    [h, p, g, i, b].forEach(function(e){ s.appendChild(e); }); pinta(); return s;
  }

  function cerrar(){ if(ocupado){ aviso("Espera a que termine de subir"); return; } caja.classList.remove("on"); if(cambio) location.reload(); }
  return function(aVer){
    if(!caja){
      caja = el("div", "", "idb-ui idb-pr"); caja.setAttribute("role", "dialog"); caja.setAttribute("aria-modal", "true"); caja.setAttribute("aria-label", ROT);
      var c = el("div", "", "idb-pr-c"), x = el("button", "×", "x"), l = el("button", "Listo", "g"); x.setAttribute("aria-label", "Cerrar"); x.onclick = l.onclick = cerrar;
      c.appendChild(x); c.appendChild(el("h3", C.premium ? ROT : "Tu canción")); if(C.premium){ c.appendChild(bloqueFotos()); c.appendChild(bloqueVideo()); } c.appendChild(bloqueCancion()); if(C.premium) c.appendChild(bloqueVersiones()); c.appendChild(l); caja.appendChild(c); document.body.appendChild(caja);
      document.addEventListener("keydown", function(k){ if(k.key === "Escape" && caja.classList.contains("on")) cerrar(); });
    }
    caja.classList.add("on"); if(aVer === "versiones") document.getElementById("idb-versiones").scrollIntoView({ block: "center" });
  };
};
