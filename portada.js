/* Portada interactiva: elegís el rubro y escribís el nombre, y la web de ejemplo cambia. */
(function () {
  var chips = document.getElementById('hc-rubros');
  if (!chips) return;
  var T = {
    gym:   {n:'Tu gimnasio',   u:'tugimnasio',   l:'Clases',    h:'Entrená hoy. Sentite distinto mañana.', p:'Musculación, funcional y planes para todos los niveles.', b:'Probá una clase gratis', c:['Musculación','Funcional','Planes'], sb:'#111114', si:'#FFFFFF', sa:'#FF4D2E', say:'un gimnasio'},
    pan:   {n:'Tu panadería',  u:'tupanaderia',  l:'Carta',     h:'Pan caliente, todos los días.', p:'Panificados, confitería y café para disfrutar o llevar.', b:'Hacé tu pedido', c:['Panificados','Confitería','Café'], sb:'#FFF3E0', si:'#3B2314', sa:'#C4611F', say:'una panadería o café'},
    ropa:  {n:'Tu tienda',     u:'tutienda',     l:'Colección', h:'Nueva temporada, ya en el local.', p:'Looks para cada día, con talles para todos.', b:'Ver la colección', c:['Mujer','Hombre','Niños'], sb:'#F5EFE9', si:'#1B1B1B', sa:'#B03A66', say:'una tienda de ropa'},
    fiesta:{n:'Tu salón',      u:'tusalon',      l:'Eventos',   h:'El lugar para tu próxima fiesta.', p:'Cumpleaños, casamientos y eventos con todo incluido.', b:'Consultá fechas', c:['Cumpleaños','Casamientos','Eventos'], sb:'#0F3D3E', si:'#FFFFFF', sa:'#F2B544', say:'un salón de fiestas'},
    taller:{n:'Tu taller',     u:'tutaller',     l:'Servicios', h:'Lo resolvemos rápido y bien.', p:'Atención profesional, con turno y presupuesto sin vueltas.', b:'Pedí tu turno', c:['Servicios','Repuestos','Turnos'], sb:'#0B3F7A', si:'#FFFFFF', sa:'#FFB703', say:'un taller o servicio'},
    otro:  {n:'Tu negocio',    u:'tunegocio',    l:'Servicios', h:'Tus clientes te encuentran y te escriben.', p:'Una web clara, rápida y pensada para que te contacten.', b:'Escribinos por WhatsApp', c:['Quiénes somos','Qué hacemos','Contacto'], sb:'#1A1A1E', si:'#FFFFFF', sa:'#FF5A36', say:'un negocio'}
  };
  var win = document.getElementById('hc-win'), nom = document.getElementById('hc-nom'), wa = document.getElementById('hc-wa');
  var cur = 'gym';
  function $(id) { return document.getElementById(id); }
  function slug(t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '') || ''; }
  function nombre() { return nom.value.trim(); }

  function paint(animate) {
    var d = T[cur], name = nombre() || d.n;
    win.style.setProperty('--sb', d.sb); win.style.setProperty('--si', d.si); win.style.setProperty('--sa', d.sa);
    $('hc-name').textContent = name;
    $('hc-url').textContent = (slug(nombre()) || d.u) + '.com.ar';
    $('hc-l2').textContent = d.l;
    $('hc-h').textContent = d.h; $('hc-p').textContent = d.p; $('hc-b').textContent = d.b;
    $('hc-c1').textContent = d.c[0]; $('hc-c2').textContent = d.c[1]; $('hc-c3').textContent = d.c[2];
    var msg = 'Hola Cecilia, tengo ' + d.say + (nombre() ? ' que se llama ' + nombre() : '') + ' y quiero una web como la del ejemplo de tu portada.';
    wa.href = 'https://wa.me/5491123157182?text=' + encodeURIComponent(msg);
    wa.target = '_blank'; wa.rel = 'noopener';
    if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ['hc-h', 'hc-p', 'hc-b'].forEach(function (id) {
        var e = $(id); e.classList.remove('hc-swap'); void e.offsetWidth; e.classList.add('hc-swap');
      });
    }
  }

  chips.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-r]');
    if (!b) return;
    cur = b.getAttribute('data-r');
    [].forEach.call(chips.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    paint(true);
    if (typeof gtag === 'function') gtag('event', 'portada_rubro', { rubro: cur });
  });
  nom.addEventListener('input', function () { paint(false); });
  wa.addEventListener('click', function () {
    if (typeof gtag === 'function') gtag('event', 'portada_quiero_web', { rubro: cur });
  });

  /* leve inclinación con el mouse, solo en compu */
  var demo = document.querySelector('.hc-demo');
  if (demo && matchMedia('(hover:hover) and (min-width: 62rem) and (prefers-reduced-motion: no-preference)').matches) {
    demo.addEventListener('mousemove', function (e) {
      var r = demo.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      win.style.setProperty('--ry', (x * 6) + 'deg'); win.style.setProperty('--rx', (-y * 6) + 'deg');
    });
    demo.addEventListener('mouseleave', function () { win.style.setProperty('--ry', '0deg'); win.style.setProperty('--rx', '0deg'); });
  }
  /* celular con mapa: sin web / con web */
  var ph = document.getElementById('ph'), stage = document.querySelector('.hc-stage'), t0 = document.getElementById('hc-t0'), t1 = document.getElementById('hc-t1'), note = document.getElementById('hc-note');
  var Q = {gym:'gimnasio cerca',pan:'panadería cerca',ropa:'tienda de ropa cerca',fiesta:'salón de fiestas cerca',taller:'taller cerca',otro:'negocios cerca'};
  var NOTE = note.textContent, userTouched = false;
  function setWeb(on) {
    ph.setAttribute('data-web', on ? '1' : '0');
    stage.classList.toggle('noweb', !on);
    t1.setAttribute('aria-pressed', on ? 'true' : 'false'); t0.setAttribute('aria-pressed', on ? 'false' : 'true');
    note.textContent = on ? NOTE : 'Sin web, tu negocio casi no aparece cuando alguien busca lo que vendés. Y quien aparece primero se lleva al cliente.';
    var w = ph.querySelector(on ? '.ph-web' : '.ph-noweb'); if (w) { w.style.animation = 'none'; void w.offsetWidth; w.style.animation = ''; }
  }
  t0.addEventListener('click', function () { userTouched = true; setWeb(false); if (typeof gtag === 'function') gtag('event', 'portada_sin_web'); });
  t1.addEventListener('click', function () { userTouched = true; setWeb(true); });
  var basePaint = paint;
  paint = function (a) {
    basePaint(a);
    var d = T[cur];
    ph.style.setProperty('--pa', d.sa === '#FFFFFF' ? '#FF5A36' : d.sa);
    document.getElementById('ph-q').textContent = Q[cur];
    document.getElementById('ph-pname').textContent = nombre() || d.n;
    document.getElementById('ph-sn').textContent = nombre() || d.n;
  };
  paint(false);
  /* al cargar muestra primero "sin web" y a los 2,5 segundos pasa a "con web" */
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setWeb(false);
    setTimeout(function () { if (!userTouched) setWeb(true); }, 2800);
  }
})();