(function () {
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var hero = $('#hero');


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
    var mailEl = $('#mail');
    if (mailEl) {
      var correo = 'ceciliadesarrolladoraweb@gmail.com';
      var asunto = 'Consulta por una web';
      var movil = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (movil) {
        mailEl.href = 'mailto:' + correo + '?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(m);
        mailEl.removeAttribute('target');
      } else {
        mailEl.href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + correo + '&su=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(m);
        mailEl.target = '_blank';
        mailEl.rel = 'noopener';
      }
    }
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
    inst: { t: 'Web institucional', chip: 'Institucional o corporativa', p: 'Desde $180.000', d: 'Una web completa para presentar tu empresa, contar qué hacés y transmitir confianza a nuevos clientes.', inc: ['Diseño con la identidad de tu empresa (logo y colores)','Secciones para presentar tus servicios y productos','Formulario de contacto y botón de WhatsApp','Se ve bien en celulares, tablets y computadoras','Preparada para que te encuentren en Google','Dominio y hosting incluidos'], ext: ['Una página por cada servicio','Galería de trabajos','Reseñas de clientes','Artículos o blog','Preguntas frecuentes','Mapa de ubicación','Medición de visitas con Google Analytics'] },
    tienda: { t: 'Tienda online', chip: 'Tienda online', p: 'Desde $200.000', d: 'Para empresas y comercios que quieren vender por internet y manejar sus productos desde un solo lugar.', inc: ['Catálogo de productos y categorías','Carrito de compras','Se ve bien en celulares, tablets y computadoras','Preparada para que te encuentren en Google','Dominio y hosting incluidos'], ext: ['Medios de pago','Envíos y zonas de entrega','Retiro en el local','Control de stock','Pedido por WhatsApp','Medición de visitas con Google Analytics'] },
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

/* ===== Preguntas frecuentes en formato chat ===== */
(function () {
  var sec = document.getElementById('faq'); if (!sec) return;
  var list = sec.querySelector('.faq'); if (!list) return;
  var items = [].map.call(list.querySelectorAll('details'), function (d) {
    return { q: d.querySelector('summary').textContent.trim(), a: d.querySelector('p').textContent.trim() };
  });
  if (!items.length) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WA = 'https://wa.me/5491123157182?text=' + encodeURIComponent('Hola, tengo una consulta sobre una web.');
  var busy = false;

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }

  var box = el('div', 'fq-chat');
  var head = el('div', 'fq-head');
  var av = el('img', 'fq-av'); av.src = 'assets/logo.png'; av.alt = '';
  var who = el('div', 'fq-who');
  who.appendChild(el('b', null, 'Cecilia'));
  who.appendChild(el('span', null, 'Te respondo al instante'));
  head.appendChild(av); head.appendChild(who);
  var log = el('div', 'fq-log');
  var hint = el('p', 'fq-hint', 'Tocá una pregunta:');
  var tray = el('div', 'fq-tray');
  var endBox = el('div', 'fq-end'); endBox.hidden = true;
  var sr = el('p', 'fq-sr'); sr.setAttribute('aria-live', 'polite');
  var wa = el('a', 'btn', 'Escribime por WhatsApp'); wa.href = WA; wa.target = '_blank'; wa.rel = 'noopener';
  var rs = el('button', 'btn ghost', 'Volver a empezar'); rs.type = 'button';
  endBox.appendChild(wa); endBox.appendChild(rs);
  box.appendChild(head); box.appendChild(log); box.appendChild(hint); box.appendChild(tray); box.appendChild(endBox); box.appendChild(sr);
  list.parentNode.insertBefore(box, list);
  sec.classList.add('fq-on');

  function toBottom() { log.scrollTo({ top: log.scrollHeight, behavior: reduce ? 'auto' : 'smooth' }); }

  function addMsg(text, side) {
    var m = el('p', 'fq-msg fq-' + side, text);
    log.appendChild(m); toBottom(); return m;
  }

  function typing() {
    var m = el('p', 'fq-msg fq-in');
    var d = el('span', 'fq-dots'); d.appendChild(el('i')); d.appendChild(el('i')); d.appendChild(el('i'));
    m.appendChild(d); log.appendChild(m); toBottom(); return m;
  }

  function reveal(node, text, done) {
    if (reduce) { node.textContent = text; done(); return; }
    var w = text.split(' '), i = 0;
    var vis = document.createTextNode(''), ghost = el('span', 'fq-ghost');
    node.appendChild(vis); node.appendChild(ghost);
    (function step() {
      i++;
      vis.nodeValue = w.slice(0, i).join(' ');
      ghost.textContent = i < w.length ? ' ' + w.slice(i).join(' ') : '';
      toBottom();
      if (i < w.length) setTimeout(step, 26); else done();
    })();
  }

  function finish() {
    hint.hidden = true; tray.hidden = true;
    addMsg('Esas son las dudas más comunes. Si te quedó alguna otra, escribime y lo vemos.', 'in');
    endBox.hidden = false;
  }

  function ask(i, btn) {
    if (busy) return; busy = true;
    var it = items[i];
    var next = btn.nextElementSibling || btn.previousElementSibling;
    btn.remove();
    addMsg(it.q, 'out');
    var t = typing();
    setTimeout(function () {
      t.remove();
      var m = addMsg('', 'in');
      reveal(m, it.a, function () {
        sr.textContent = it.a;
        busy = false;
        if (!tray.children.length) finish();
        else if (next && next.focus) next.focus({ preventScroll: true });
      });
    }, reduce ? 0 : 900);
  }

  function init() {
    log.textContent = ''; tray.textContent = '';
    hint.hidden = false; tray.hidden = false; endBox.hidden = true; busy = false;
    addMsg('¡Hola! Soy Cecilia. Tocá la pregunta que quieras y te respondo.', 'in');
    items.forEach(function (it, i) {
      var b = el('button', null, it.q); b.type = 'button';
      b.style.animationDelay = (i * 60) + 'ms';
      b.addEventListener('click', function () { ask(i, b); });
      tray.appendChild(b);
    });
  }
  rs.addEventListener('click', init);
  init();
})();