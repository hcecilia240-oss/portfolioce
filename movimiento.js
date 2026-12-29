/* Trabajos en movimiento: la web del cliente se recorre sola al bajar
   y el fondo de la página cambia al color de cada trabajo. */
(function () {
  var sec = document.getElementById('proyectos');
  if (!sec) return;
  var works = [].slice.call(sec.querySelectorAll('.work'));
  if (!works.length) return;
  document.documentElement.classList.add('js-mov');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ticking = false;

  function clamp(x) { return Math.max(0, Math.min(1, x)); }

  function update() {
    ticking = false;
    var vh = window.innerHeight, active = null;
    works.forEach(function (w) {
      var r = w.getBoundingClientRect();
      var total = r.height - vh;
      var p = total > 0 ? clamp(-r.top / total) : 0;
      if (r.top < vh * 0.5 && r.bottom > vh * 0.5) active = w;
      w.classList.toggle('is-on', r.top < vh * 0.6 && r.bottom > vh * 0.25);
      w.style.setProperty('--p', p);
      if (reduce) return;

      var v = w.querySelector('.pj-view');
      var f = v && v.querySelector('iframe');
      if (f && v.clientWidth) {
        var s = v.clientWidth / 1280;
        var max = Math.max(0, 3000 - v.clientHeight / s);
        f.style.transform = 'scale(' + s + ') translateY(' + (-p * max * 0.85) + 'px)';
      }
      var ph = w.querySelector('.pj-phone');
      var pf = ph && ph.querySelector('iframe');
      if (pf && ph.clientWidth) {
        var s2 = ph.clientWidth / 390;
        var max2 = Math.max(0, 1800 - ph.clientHeight / s2);
        pf.style.transform = 'scale(' + s2 + ') translateY(' + (-p * max2 * 0.85) + 'px)';
      }
    });
    sec.style.setProperty('--work-bg', active ? active.getAttribute('data-bg') : '#0E0E10');
    sec.style.setProperty('--work-ink', active ? active.getAttribute('data-ink') : '#FFFFFF');
  }

  function request() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }

  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  update();
})();