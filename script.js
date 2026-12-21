(function () {
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var hero = $('#hero');
  var cv = $('#fx');
  var cx = cv ? cv.getContext('2d') : null;
  var mx = -999, my = -999, W = 0, H = 0, run = true;
  var ry = 1.02, rx = -0.35;
  var LAND, ARCS, BA;

  function css(v) {
    return hero ? getComputedStyle(hero).getPropertyValue(v).trim() : '';
  }

  function ll(lo, la, r) {
    lo *= Math.PI / 180;
    la *= Math.PI / 180;
    r = r || 1;
    return [r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo)];
  }

  function inside(lo, la, P) {
    var c = false;
    for (var i = 0, j = P.length - 1; i < P.length; j = i++) {
      var a = P[i], b = P[j];
      if ((a[1] > la) !== (b[1] > la) && lo < (b[0] - a[0]) * (la - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  function buildGlobe() {
    var polys = [
      [-168,66,-156,71,-125,70,-95,72,-82,68,-62,60,-55,52,-66,44,-70,42,-76,38,-81,31,-80,26,-83,29,-90,30,-97,27,-97,22,-90,21,-87,21,-88,16,-83,15,-83,9,-78,8,-80,7,-85,10,-92,14,-105,20,-110,24,-112,29,-117,32,-124,40,-124,48,-135,58,-150,60,-165,60],
      [-78,8,-72,12,-62,11,-52,5,-50,0,-44,-2,-35,-6,-39,-15,-41,-22,-48,-26,-53,-34,-58,-35,-57,-38,-62,-39,-65,-42,-67,-46,-69,-51,-68,-54,-72,-54,-74,-50,-73,-42,-72,-30,-70,-18,-76,-14,-81,-6,-80,-2,-78,2],
      [-10,36,-9,43,-1,46,-4,48,2,51,8,54,10,58,5,62,14,68,25,71,40,68,60,70,80,73,100,77,115,74,140,72,160,70,180,68,180,65,170,60,162,57,156,51,143,52,140,47,135,43,130,42,127,38,126,35,122,40,121,31,119,24,110,20,108,16,106,10,100,13,100,6,104,1,98,8,98,16,94,17,88,22,80,15,78,8,73,16,72,22,66,25,58,25,56,22,57,18,52,16,43,12,39,21,35,28,34,31,36,36,28,37,26,41,22,37,19,41,13,45,16,38,12,44,10,44,3,43,-1,37,-5,36],
      [-17,21,-16,28,-10,35,-2,35,10,37,11,33,20,31,32,31,34,28,43,12,51,12,48,5,40,-3,40,-15,35,-25,32,-29,27,-34,19,-35,15,-26,12,-17,13,-6,9,4,-8,4,-14,10,-17,15],
      [114,-22,122,-18,130,-12,137,-12,142,-11,146,-19,153,-26,150,-37,141,-38,135,-35,130,-32,115,-34],
      [-45,60,-52,66,-58,75,-30,83,-20,80,-22,70,-40,65],
      [-5,50,1,51,-2,56,-5,58,-6,55],
      [130,31,135,34,141,40,142,45,140,42,136,37,131,34],
      [44,-25,47,-25,50,-15,49,-12,44,-17]
    ].map(function (f) {
      var p = [];
      for (var i = 0; i < f.length; i += 2) p.push([f[i], f[i + 1]]);
      return p;
    });

    LAND = [];
    var N = 3400, ga = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var y = 1 - 2 * (i + 0.5) / N;
      var rr = Math.sqrt(1 - y * y);
      var th = ga * i;
      var x = Math.cos(th) * rr;
      var z = Math.sin(th) * rr;
      var la = Math.asin(y) * 57.2958;
      var lo = Math.atan2(x, z) * 57.2958;
      for (var j = 0; j < polys.length; j++) {
        if (inside(lo, la, polys[j])) { LAND.push([x, y, z]); break; }
      }
    }

    BA = ll(-58.4, -34.6);
    ARCS = [];
    [[-99,19],[-74,41],[-3,40],[3,6],[28,-26],[55,25],[73,19],[140,36],[151,-34]].forEach(function (c) {
      var B = ll(c[0], c[1]);
      var w = Math.acos(Math.max(-1, Math.min(1, BA[0] * B[0] + BA[1] * B[1] + BA[2] * B[2])));
      var sw = Math.sin(w) || 1;
      var A = [];
      for (var s = 0; s <= 40; s++) {
        var t = s / 40;
        var k1 = Math.sin((1 - t) * w) / sw;
        var k2 = Math.sin(t * w) / sw;
        var r = 1 + (0.06 + 0.2 * w / Math.PI) * Math.sin(Math.PI * t);
        A.push([r * (k1 * BA[0] + k2 * B[0]), r * (k1 * BA[1] + k2 * B[1]), r * (k1 * BA[2] + k2 * B[2])]);
      }
      ARCS.push(A);
    });
    ry = 1.02;
  }

  function size() {
    if (!hero || !cv || !cx) return;
    var r = hero.getBoundingClientRect();
    var d = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = W * d; cv.height = H * d;
    cx.setTransform(d, 0, 0, d, 0, 0);
  }

  function draw() {
    if (!run || !cx) return;
    cx.clearRect(0, 0, W, H);
    if (!LAND) buildGlobe();
    var t = performance.now() / 1000;
    var on = mx > -900, tx = on ? mx / W - 0.5 : 0, ty = on ? my / H - 0.5 : 0;
    var dd = ((ry - 1.02 + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    ry += 0.0012 + 0.003 * Math.min(1, Math.abs(dd) / 1.2) + tx * 0.003;
    rx += ((-0.35 + ty * 0.5) - rx) * 0.04;

    var cs = Math.cos(ry), sn = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx);
    var wide = W > 900;
    var R = Math.min(W * (wide ? 0.34 : 0.5), H * 0.52);
    var ox = wide ? W * 0.72 : W * 0.5, oy = H * 0.5, gA = wide ? 1 : 0.5;
    var a = css('--brand') || '#785aff', b = css('--pop') || '#ff5a9e', rr = R * 0.789;

    function pr(p) {
      var x = p[0] * cs + p[2] * sn;
      var z = -p[0] * sn + p[2] * cs;
      var y = p[1] * cX - z * sX;
      z = p[1] * sX + z * cX;
      var k = 1.5 / (1.9 - z * 0.5);
      return [ox + x * R * k, oy - y * R * k, z];
    }

    var g = cx.createRadialGradient(ox, oy, rr * 0.6, ox, oy, rr * 1.12);
    g.addColorStop(0, 'rgba(120,90,255,.08)');
    g.addColorStop(0.85, 'rgba(120,90,255,.16)');
    g.addColorStop(1, 'rgba(120,90,255,0)');
    cx.globalAlpha = gA; cx.fillStyle = g;
    cx.beginPath(); cx.arc(ox, oy, rr * 1.12, 0, 6.283); cx.fill();

    cx.strokeStyle = a; cx.lineWidth = 1; cx.globalAlpha = 0.25 * gA;
    cx.beginPath(); cx.arc(ox, oy, rr, 0, 6.283); cx.stroke();

    for (var i = 0; i < LAND.length; i++) {
      var q = pr(LAND[i]), fr = q[2] > 0, dx = q[0] - mx, dy = q[1] - my, hot = fr && dx * dx + dy * dy < 4900;
      cx.globalAlpha = (fr ? 0.35 + q[2] * 0.65 : 0.07) * gA;
      cx.fillStyle = hot ? b : a;
      cx.beginPath(); cx.arc(q[0], q[1], hot ? 2.8 : (fr ? 1.1 + q[2] * 0.9 : 0.8), 0, 6.283); cx.fill();
    }

    cx.lineWidth = 1.6;
    for (var n = 0; n < ARCS.length; n++) {
      var A = ARCS[n], P = [];
      for (var i = 0; i < A.length; i++) P.push(pr(A[i]));
      cx.strokeStyle = b;
      for (var i = 1; i < P.length; i++) {
        var u = P[i - 1], v = P[i], z = (u[2] + v[2]) / 2;
        if (z < -0.1) continue;
        cx.globalAlpha = Math.min(1, (z + 0.1) * 1.2) * 0.55 * gA;
        cx.beginPath(); cx.moveTo(u[0], u[1]); cx.lineTo(v[0], v[1]); cx.stroke();
      }
      var e = P[P.length - 1];
      if (e[2] > 0) {
        cx.globalAlpha = Math.min(1, e[2] * 2) * gA;
        cx.fillStyle = b; cx.beginPath(); cx.arc(e[0], e[1], 3, 0, 6.283); cx.fill();
      }
      var pt = P[Math.floor(((t * 0.22 + n * 0.37) % 1) * (P.length - 1))];
      if (pt[2] > -0.1) {
        cx.globalAlpha = Math.min(1, (pt[2] + 0.1) * 1.5) * gA;
        cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(pt[0], pt[1], 2.6, 0, 6.283); cx.fill();
      }
    }

    var s = pr(BA);
    if (s[2] > 0) {
      var al = Math.min(1, s[2] * 2) * gA;
      for (var m = 0; m < 2; m++) {
        var k = (t * 0.7 + m * 0.5) % 1;
        cx.globalAlpha = (1 - k) * 0.8 * al;
        cx.strokeStyle = b; cx.lineWidth = 2;
        cx.beginPath(); cx.arc(s[0], s[1], 4 + k * 26, 0, 6.283); cx.stroke();
      }
      cx.globalAlpha = al; cx.fillStyle = b;
      cx.beginPath(); cx.arc(s[0], s[1], 5, 0, 6.283); cx.fill();
      cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.stroke();
      cx.fillStyle = '#fff'; cx.font = '700 14px Figtree,sans-serif';
      cx.fillText('Argentina', s[0] + 14, s[1] + 5);
    }

    requestAnimationFrame(draw);
  }

  if (!reduce && hero) {
    size();
    addEventListener('resize', size);
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', function () { mx = my = -999; });
    new IntersectionObserver(function (en) {
      var v = en[0].isIntersecting;
      if (v && !run) { run = true; draw(); }
      else if (!v) run = false;
    }).observe(hero);
    draw();
  }

  // mensaje de contacto
  function mk(t, tx) {
    var e = document.createElement(t);
    if (tx) e.textContent = tx;
    return e;
  }

  var LL = false;

  function tipos() {
    var box = $('#tipo'); if (!box) return [];
    return [].filter.call(box.children, function (b) { return b.getAttribute('aria-pressed') === 'true'; })
      .map(function (b) { return b.textContent; });
  }

  var EXT = [], EXTT = '', QZT = '', QZK = '';

  function build() {
    var nomEl = $('#nom');
    var n = nomEl ? nomEl.value.trim() : '';
    var t = tipos();
    var m = 'Hola' + (n ? ', soy ' + n : '') + ', quiero consultarte por ' +
      (t.length ? t.join(', ').toLowerCase() : 'una web') +
      (EXT.length && t.length === 1 && t[0] === EXTT ? ' (con ' + EXT.join(', ').toLowerCase() + ')' : '') + '.';
    if (QZT && t.length === 1 && t[0] === QZK) m += ' ' + QZT;
    if (LL) m += ' Prefiero que coordinemos una llamada.';

    if ($('#msg')) $('#msg').textContent = m;
    if ($('#wa')) $('#wa').href = 'https://wa.me/5491123157182?text=' + encodeURIComponent(m);
    if ($('#mail')) $('#mail').href = 'mailto:tu@email.com?subject=' + encodeURIComponent('Consulta por una web') + '&body=' + encodeURIComponent(m);
  }

  if ($('#tipo')) {
    $('#tipo').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      build();
    });
  }
  if ($('#llamada')) {
    $('#llamada').addEventListener('click', function () {
      LL = !LL;
      this.setAttribute('aria-pressed', String(LL));
      build();
    });
  }
  $$('[data-t]').forEach(function (a) {
    a.addEventListener('click', function () {
      var box = $('#tipo'); if (!box) return;
      [].forEach.call(box.children, function (b) { b.setAttribute('aria-pressed', String(b.textContent === a.dataset.t)); });
      build();
    });
  });
  if ($('#nom')) $('#nom').oninput = build;
  build();

  // armá tu web
  var TIPOS = {
    venta: { t: 'Landing page', chip: 'Landing page', p: 'Desde $150.000', d: 'Una página enfocada en una propuesta, pensada para generar consultas. Ideal para promocionar un servicio, un producto o una campaña.', inc: ['Diseño personalizado y profesional','Estructura pensada para que te escriban','Botón de WhatsApp y formulario de contacto','Se ve bien en celulares, tablets y computadoras','Preparada para que te encuentren en Google','Dominio y hosting incluidos'], ext: ['Galería de fotos','Reseñas de clientes','Preguntas frecuentes','Mapa de ubicación','Medición de visitas con Google Analytics'] },
    inst: { t: 'Web institucional', chip: 'Institucional o corporativa', p: 'Desde $150.000', d: 'Una web completa para presentar tu empresa, contar qué hacés y transmitir confianza a nuevos clientes.', inc: ['Diseño con la identidad de tu empresa (logo y colores)','Secciones para presentar tus servicios y productos','Formulario de contacto y botón de WhatsApp','Se ve bien en celulares, tablets y computadoras','Preparada para que te encuentren en Google','Dominio y hosting incluidos'], ext: ['Una página por cada servicio','Galería de trabajos','Reseñas de clientes','Artículos o blog','Preguntas frecuentes','Mapa de ubicación','Medición de visitas con Google Analytics'] },
    tienda: { t: 'Tienda online', chip: 'Tienda online', p: 'Desde $100.000', d: 'Para empresas y comercios que quieren vender por internet y manejar sus productos desde un solo lugar.', inc: ['Catálogo de productos y categorías','Carrito de compras','Se ve bien en celulares, tablets y computadoras','Preparada para que te encuentren en Google','Dominio y hosting incluidos'], ext: ['Medios de pago','Envíos y zonas de entrega','Retiro en el local','Control de stock','Pedido por WhatsApp','Medición de visitas con Google Analytics'] },
    porta: { t: 'Portafolio o web personal', chip: 'Portafolio o web personal', p: 'Desde $90.000', d: 'Mostrá tu trabajo y tu marca personal con un sitio hecho a tu medida, para destacarte frente a la competencia.', inc: ['Diseño con tu estilo y tu marca','Tus trabajos presentados de forma clara','Botón de WhatsApp y formulario de contacto','Se ve bien en celulares, tablets y computadoras','Preparado para que te encuentren en Google','Dominio y hosting incluidos'], ext: ['Galería de proyectos','Reseñas de clientes','Artículos o blog','Agenda de videollamadas','Medición de visitas con Google Analytics'] }
  };
  var B = { k: 'venta', ext: [] };

  function bRender() {
    var T = TIPOS[B.k];
    if ($('#b-title')) $('#b-title').textContent = T.t;
    if ($('#b-desc')) $('#b-desc').textContent = T.d;
    if ($('#b-price')) $('#b-price').textContent = T.p;
    var ul = $('#b-inc');
    if (ul) {
      ul.textContent = '';
      T.inc.forEach(function (x, i) {
        var li = mk('li', x);
        li.style.animationDelay = (i * 60) + 'ms';
        ul.appendChild(li);
      });
    }
    var bx = $('#b-ext');
    if (bx) {
      bx.textContent = '';
      T.ext.forEach(function (x) {
        var b = mk('button', x);
        b.type = 'button';
        b.setAttribute('aria-pressed', String(B.ext.indexOf(x) > -1));
        b.onclick = function () {
          var i = B.ext.indexOf(x);
          if (i > -1) B.ext.splice(i, 1); else B.ext.push(x);
          b.setAttribute('aria-pressed', String(i === -1));
        };
        bx.appendChild(b);
      });
    }
    $$('.b-tabs button').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.k === B.k)); });
  }

  $$('.b-tabs button').forEach(function (b) {
    b.onclick = function () { B.k = b.dataset.k; B.ext = []; bRender(); };
  });
  if ($('#b-cta')) {
    $('#b-cta').addEventListener('click', function () {
      EXT = B.ext.slice();
      EXTT = TIPOS[B.k].chip;
      var box = $('#tipo');
      if (box) {
        [].forEach.call(box.children, function (b) { b.setAttribute('aria-pressed', String(b.textContent === EXTT)); });
      }
      build();
    });
  }
  bRender();

  // ¿qué web necesito?
  var QS = [
    { q: '¿Qué querés lograr con tu web?', o: [['Que me contacten por mis servicios', 'inst'], ['Vender mis productos online', 'tienda'], ['Promocionar una oferta o campaña', 'venta'], ['Mostrar mi trabajo o mi marca', 'porta']] },
    { q: '¿Ya tenés una web?', o: [['No, sería la primera', 'Es mi primera web.'], ['Sí, quiero renovarla', 'Ya tengo una web y quiero renovarla.']] },
    { q: '¿Para cuándo la necesitás?', o: [['Lo antes posible', 'La necesito lo antes posible.'], ['En el próximo mes', 'La necesito para el próximo mes.'], ['Sin apuro', 'No tengo apuro.']] }
  ];
  var QA = [];

  function qRender() {
    var box = $('#q-body'); if (!box) return;
    var n = QA.length;
    box.textContent = '';
    $$('.q-dots i').forEach(function (d, i) { d.className = i <= n ? 'on' : ''; });

    if (n < 3) {
      var Q = QS[n];
      box.appendChild(mk('h3', Q.q));
      var g = mk('div'); g.className = 'q-opts';
      Q.o.forEach(function (o, i) {
        var b = mk('button', o[0]);
        b.type = 'button';
        b.style.animationDelay = (i * 60) + 'ms';
        b.onclick = function () { QA.push(o[1]); qRender(); };
        g.appendChild(b);
      });
      box.appendChild(g);
      if (n > 0) {
        var bk = mk('button', '← Volver');
        bk.type = 'button'; bk.className = 'q-back';
        bk.onclick = function () { QA.pop(); qRender(); };
        box.appendChild(bk);
      }
    } else {
      var T = TIPOS[QA[0]], r = mk('div');
      r.className = 'q-res';
      r.appendChild(mk('p', 'Tu recomendación')).className = 'eyebrow';
      r.appendChild(mk('h3', T.t));
      r.appendChild(mk('p', T.d));
      var ul = mk('ul'); ul.className = 'b-inc';
      T.inc.forEach(function (x) { ul.appendChild(mk('li', x)); });
      r.appendChild(ul);

      var ac = mk('div'); ac.className = 'acts';
      var go = mk('a', 'Pedir esta web');
      go.className = 'btn'; go.href = '#agenda';
      go.onclick = function () {
        QZT = QA[1] + ' ' + QA[2];
        QZK = T.chip; EXT = []; EXTT = T.chip;
        var tp = $('#tipo');
        if (tp) [].forEach.call(tp.children, function (b) { b.setAttribute('aria-pressed', String(b.textContent === T.chip)); });
        build();
      };
      var rs = mk('button', 'Volver a empezar');
      rs.type = 'button'; rs.className = 'btn ghost';
      rs.onclick = function () { QA = []; qRender(); };
      ac.appendChild(go); ac.appendChild(rs);
      r.appendChild(ac);
      box.appendChild(r);
    }
  }
  qRender();

  // recuadros interactivos
  $$('.pain,.sv').forEach(function (c) {
    if (!reduce) {
      c.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty('--x', x + 'px');
        c.style.setProperty('--y', y + 'px');
        c.style.setProperty('--ry', ((x / r.width - 0.5) * 8) + 'deg');
        c.style.setProperty('--rx', (-(y / r.height - 0.5) * 8) + 'deg');
      });
      c.addEventListener('pointerleave', function () {
        c.style.setProperty('--rx', '0deg');
        c.style.setProperty('--ry', '0deg');
      });
    }
    if (c.classList.contains('pain')) {
      c.addEventListener('click', function () { c.classList.toggle('open'); });
      c.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.classList.toggle('open'); }
      });
    } else {
      c.addEventListener('click', function (e) {
        var a = c.querySelector('a');
        if (a && !e.target.closest('a')) a.click();
      });
    }
  });

  // vista previa de proyectos
  function pjScale() {
    $$('.pj-view,.pj-phone').forEach(function (v) {
      v.style.setProperty('--s', v.clientWidth / (+v.dataset.w || 1280));
    });
  }
  pjScale();
  addEventListener('resize', pjScale);

  // medir contactos en Google Analytics
  function evento(nombre) { if (window.gtag) gtag('event', nombre); }
  [['#wa', 'click_whatsapp'], ['#mail', 'click_mail'], ['#fab', 'click_boton_flotante']].forEach(function (x) {
    var el = $(x[0]);
    if (el) el.addEventListener('click', function () { evento(x[1]); });
  });
  $$('.pj-shot').forEach(function (a) {
    a.addEventListener('click', function () { evento('ver_proyecto'); });
  });

  // botón flotante y aparición
  var fab = $('#fab'), hv = true, cvis = false, fv = false;
  function ff() { if (fab) fab.classList.toggle('on', !hv && !cvis && !fv); }
  if (hero) new IntersectionObserver(function (e) { hv = e[0].isIntersecting; ff(); }).observe(hero);
  if ($('#agenda')) new IntersectionObserver(function (e) { cvis = e[0].isIntersecting; ff(); }).observe($('#agenda'));
  if ($('footer')) new IntersectionObserver(function (e) { fv = e[0].isIntersecting; ff(); }).observe($('footer'));

  if (!reduce) {
    var rs = $$('footer .end-big,footer .end-sub,footer .btn,main section .eyebrow,main section h2,main section .lead,main section .pain,main section .sv,main section .steps li,main section .incl li,main section fieldset,main section .preview,main section .acts');
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add('in');
        io.unobserve(el);
        setTimeout(function () { el.classList.remove('rv', 'in'); el.style.removeProperty('--d'); }, 1700);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    rs.forEach(function (el) {
      var i = [].indexOf.call(el.parentNode.children, el);
      el.style.setProperty('--d', (Math.min(i, 5) * 0.09) + 's');
      el.classList.add('rv');
      io.observe(el);
    });
  }
})();
/* ===== IMPACTO ===== */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // frase que se escribe sola
  var rot = $('#rot');
  if (rot) {
    var W = ['tu tienda online', 'tu empresa', 'tu servicio', 'tu marca personal', 'tu emprendimiento'];
    if (reduce) { rot.textContent = W[0]; }
    else {
      var wi = 0, ci = 0, del = false;
      (function tick() {
        var w = W[wi];
        ci += del ? -1 : 1;
        rot.textContent = w.slice(0, ci);
        var d = del ? 35 : 75;
        if (!del && ci === w.length) { del = true; d = 1500; }
        else if (del && ci === 0) { del = false; wi = (wi + 1) % W.length; d = 350; }
        setTimeout(tick, d);
      })();
    }
  }

  // barra de progreso
  var prog = $('#prog');
  function onScroll() {
    var h = document.documentElement.scrollHeight - innerHeight;
    if (prog && h > 0) prog.style.transform = 'scaleX(' + Math.min(1, scrollY / h) + ')';
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // luz que sigue al mouse
  if (!reduce) {
    $$('section.alt,#proyectos,#agenda,footer.end').forEach(function (s) {
      s.addEventListener('pointermove', function (e) {
        var r = s.getBoundingClientRect();
        s.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        s.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }
})();