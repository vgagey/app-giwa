/* Portal de demos. Las demos salen de la hoja «Demos» de la planilla GIWA · Accesos Demos (API de GIWA - WEB/api).
   Demo_Acceso: Abierta = entra directo · Registro = deja sus datos una vez (van a la hoja Solicitudes) · Privada = sólo el equipo. */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbzWCaQA7M-9hqMRGVmHukGbpa3nrHOexUr6SJ-amC9DdrDOjzkoM1mDleJxBq3OSSYt-w/exec';
  var CLAVE = 'giwa-demos-registro';
  var $ = function (id) { return document.getElementById(id); };
  var elegida = null;

  function nodo(tag, clase, texto) {
    var el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto) el.textContent = texto;
    return el;
  }

  function enviar(datos) {
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(datos) })
      .then(function (r) { return r.json(); });
  }

  function guardado() {
    try { return JSON.parse(localStorage.getItem(CLAVE)) || null; } catch (e) { return null; }
  }

  function aviso(texto) { $('eReg').textContent = texto; $('eReg').hidden = !texto; }

  function abrirModal() {
    aviso('');
    $('tReg').textContent = elegida.titulo;
    $('moReg').hidden = false;
    document.body.classList.add('sin-scroll');
    $('fReg').nombre.focus();
  }

  function cerrarModal() { $('moReg').hidden = true; document.body.classList.remove('sin-scroll'); }

  // La ventana se abre antes de esperar la respuesta para que el navegador no la bloquee.
  function registrar(datos, boton) {
    var ventana = window.open('', '_blank');
    boton.disabled = true;
    datos.action = 'registro';
    datos.demo = elegida.id;
    return enviar(datos)
      .then(function (res) {
        if (!res.ok) { if (ventana) ventana.close(); return res.error; }
        if (ventana) { ventana.opener = null; ventana.location = res.url; } else { location.href = res.url; }
        return '';
      })
      .catch(function () {
        if (ventana) ventana.close();
        return 'No pudimos abrir la demo. Probá de nuevo en un rato.';
      })
      .finally(function () { boton.disabled = false; });
  }

  function boton(d) {
    var acc = nodo('div', 'demo-acc');
    if (!d.activa) { acc.appendChild(nodo('span', 'est', 'Próximamente')); return acc; }
    if (d.acceso === 'Privada') {
      var p = nodo('a', 'btn bg', 'Acceso equipo');
      p.href = 'equipo/';
      acc.appendChild(p);
      return acc;
    }
    if (d.acceso === 'Abierta') {
      var a = nodo('a', 'btn bp', 'Ingresar');
      a.href = d.url; a.target = '_blank'; a.rel = 'noopener';
      acc.appendChild(a);
      return acc;
    }
    var b = nodo('button', 'btn bp', 'Ingresar');
    b.type = 'button';
    b.addEventListener('click', function () {
      elegida = d;
      var yo = guardado();
      if (!yo) { abrirModal(); return; }
      registrar(yo, b).then(function (error) {
        if (error) { localStorage.removeItem(CLAVE); abrirModal(); aviso(error); }
      });
    });
    acc.appendChild(b);
    return acc;
  }

  function tarjeta(d) {
    var card = nodo('article', 'demo');
    if (d.preview) {
      var img = nodo('img', 'demo-prev');
      img.src = /^https:\/\//.test(d.preview) ? d.preview : 'img/' + d.preview;
      img.alt = 'Vista de ' + d.titulo;
      img.loading = 'lazy';
      img.width = 960; img.height = 540;
      card.appendChild(img);
    }
    var cuerpo = nodo('div', 'demo-cuerpo');
    cuerpo.appendChild(nodo('h2', '', d.titulo));
    cuerpo.appendChild(nodo('p', 'demo-que', d.descripcion));
    if (d.para) cuerpo.appendChild(nodo('p', 'demo-para', d.para));
    cuerpo.appendChild(boton(d));
    card.appendChild(cuerpo);
    return card;
  }

  fetch(API + '?action=demos')
    .then(function (r) { return r.json(); })
    .then(function (res) {
      if (!res.ok) throw new Error(res.error);
      res.demos.forEach(function (d) { $('demos').appendChild(tarjeta(d)); });
      $('estado').hidden = true;
    })
    .catch(function () { $('estado').textContent = 'No pudimos cargar las demos. Probá de nuevo en un rato.'; });

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-cerrar]') || e.target.id === 'moReg') cerrarModal();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarModal(); });

  $('fReg').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    var datos = { nombre: f.nombre.value.trim(), email: f.email.value.trim(), empresa: f.empresa.value.trim(), telefono: f.telefono.value.trim(), sitio: f.sitio.value, acepta: f.acepta.checked };
    if (!datos.nombre) { aviso('Completá tu nombre.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email)) { aviso('Revisá el email.'); return; }
    if (!datos.acepta) { aviso('Necesitamos que aceptes la política de privacidad.'); return; }
    aviso('');
    registrar(datos, f.querySelector('[type=submit]')).then(function (error) {
      if (error) { aviso(error); return; }
      try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (err) { /* sin almacenamiento: lo pide de nuevo */ }
      cerrarModal();
    });
  });
})();
