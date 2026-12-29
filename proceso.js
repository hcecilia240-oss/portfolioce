/* Cómo trabajamos: pasos interactivos con qué hago yo y qué hacés vos. */
(function () {
  var root = document.getElementById('pr');
  if (!root) return;
  var D = [
    {t:'Charla inicial', w:'Sin costo ni compromiso', yo:'Te escucho, te hago preguntas y te cuento qué web te conviene según lo que vendés y a quién.', vos:'Me contás qué hacés, a quién le vendés y qué querés lograr. Sin tecnicismos.', tip:'Alcanza con una charla por WhatsApp.'},
    {t:'Propuesta', w:'En el día', yo:'Te paso por escrito la estructura de tu web, los plazos y un presupuesto cerrado.', vos:'Lo mirás con tiempo y me decís si te sirve o qué querés cambiar.', tip:'El precio queda cerrado antes de empezar: no hay sorpresas después.'},
    {t:'Desarrollo', w:'3 a 7 días aproximadamente', yo:'Armo tu web y te paso un link de prueba para que veas cómo va quedando.', vos:'Pedís los cambios que necesites. Con el primer link de prueba se abona el primer 50%.', tip:'Mientras armo tu web, podés pedir todos los cambios que necesites.'},
    {t:'Entrega y mantenimiento', w:'Cuando está terminada', yo:'Publico tu web. Si querés, me encargo de mantenerla con un plan mensual: subo fotos, productos y stock, y hago los cambios que pidas.', vos:'Aprobás tu web y abonás el otro 50%. El mantenimiento es opcional (desde $40.000 por mes).', tip:'El dominio queda siempre a tu nombre.'}
  ];
  var tabs = [].slice.call(root.querySelectorAll('.pr-n')), fill = document.getElementById('pr-fill'), panel = document.getElementById('pr-panel');
  var cur = 0, timer = null, touched = false;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id) { return document.getElementById(id); }
  function show(i, animate) {
    cur = (i + D.length) % D.length;
    var d = D[cur];
    $('pr-t').textContent = d.t; $('pr-w').textContent = d.w; $('pr-yo').textContent = d.yo; $('pr-vos').textContent = d.vos; $('pr-tip').textContent = d.tip;
    tabs.forEach(function (b, k) { b.setAttribute('aria-selected', k === cur ? 'true' : 'false'); b.classList.toggle('done', k < cur); });
    fill.style.width = (cur / (D.length - 1) * 100) + '%';
    $('pr-prev').style.visibility = cur === 0 ? 'hidden' : 'visible';
    $('pr-next').textContent = cur === D.length - 1 ? 'Empezar con la charla' : 'Siguiente paso';
    if (animate && !reduce) { panel.style.animation = 'none'; void panel.offsetWidth; panel.style.animation = ''; }
  }
  function stop() { touched = true; if (timer) { clearInterval(timer); timer = null; } }
  tabs.forEach(function (b) { b.addEventListener('click', function () { stop(); show(+b.getAttribute('data-i'), true); }); });
  $('pr-prev').addEventListener('click', function () { stop(); show(cur - 1, true); });
  $('pr-next').addEventListener('click', function () {
    stop();
    if (cur === D.length - 1) { var a = document.getElementById('agenda'); if (a) a.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
    show(cur + 1, true);
    if (typeof gtag === 'function') gtag('event', 'proceso_paso', { paso: cur + 1 });
  });
  show(0, false);
  if (!reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      if (touched) return;
      if (en[0].isIntersecting) { if (!timer) timer = setInterval(function () { show(cur + 1, true); }, 6000); }
      else if (timer) { clearInterval(timer); timer = null; }
    }, { threshold: 0.5 }).observe(root);
  }
})();