/* Videollamada: elegir día y horario y mandar el pedido por WhatsApp. */
(function () {
  var AGENDA_URL = '';   // opcional: link de tu página de reservas de Google Calendar (si lo tenés, aparece un segundo botón)
  var DESDE = 8, HASTA = 20, PASO = 30, ANTICIPO_MIN = 60, DIAS = 14;
  // Días sin atención (feriados o vacaciones). Formato 'MM-DD' (se repite todos los años) o 'AAAA-MM-DD' (solo ese año).
  var CERRADO = ['01-01'];
  // Días con horario reducido: fecha y hora hasta la que atendés (la última llamada termina a esa hora).
  var HASTA_ESPECIAL = { '12-31': 14 };

  var daysBox = document.getElementById('vc-days'), slotsBox = document.getElementById('vc-slots');
  if (!daysBox || !slotsBox) return;
  var nom = document.getElementById('vc-nom'), sum = document.getElementById('vc-sum'), wa = document.getElementById('vc-wa'), cal = document.getElementById('vc-cal');
  var DN = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'], DC = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
  var MN = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  var selDay = null, selSlot = null, days = [];

  function ahora() { return new Date(Date.now() - 3 * 3600 * 1000); } // hora de Argentina (UTC-3, sin horario de verano)
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function mk(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }

  function claves(d) { var mm = pad(d.m + 1) + '-' + pad(d.d); return [mm, d.y + '-' + mm]; }
  function cerrado(d) { return claves(d).some(function (k) { return CERRADO.indexOf(k) > -1; }); }
  function hastaDe(d) { var h = HASTA; claves(d).forEach(function (k) { if (HASTA_ESPECIAL[k] !== undefined) h = HASTA_ESPECIAL[k]; }); return h; }

  function slotsDe(d) {
    var out = [], n = ahora(), min = n.getTime() + ANTICIPO_MIN * 60000, fin = hastaDe(d);
    for (var m = DESDE * 60; m + PASO <= fin * 60; m += PASO) {
      var t = Date.UTC(d.y, d.m, d.d, Math.floor(m / 60), m % 60);
      out.push({ txt: pad(Math.floor(m / 60)) + ':' + pad(m % 60), ok: t >= min });
    }
    return out;
  }

  function armarDias() {
    var n = ahora(), base = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate());
    days = [];
    for (var i = 0; i < DIAS; i++) {
      var dt = new Date(base + i * 86400000);
      if (dt.getUTCDay() === 0) continue; // domingos no
      var o = { y: dt.getUTCFullYear(), m: dt.getUTCMonth(), d: dt.getUTCDate(), w: dt.getUTCDay(), i: i };
      if (cerrado(o)) continue;
      o.libre = slotsDe(o).some(function (s) { return s.ok; });
      days.push(o);
    }
  }

  function pintarDias() {
    daysBox.textContent = '';
    days.forEach(function (o, k) {
      var b = mk('button'); b.type = 'button'; b.disabled = !o.libre;
      var top = o.i === 0 ? 'Hoy' : o.i === 1 ? 'Mañana' : DC[o.w];
      b.appendChild(mk('span', null, top)); b.appendChild(mk('b', null, String(o.d))); b.appendChild(mk('span', null, MN[o.m].slice(0, 3)));
      b.setAttribute('aria-pressed', String(selDay === k));
      b.onclick = function () { selDay = k; selSlot = null; pintarDias(); pintarSlots(); resumen(); };
      daysBox.appendChild(b);
    });
  }

  function pintarSlots() {
    slotsBox.textContent = '';
    if (selDay === null) { slotsBox.appendChild(mk('p', 'vc-empty', 'Primero elegí un día.')); return; }
    slotsDe(days[selDay]).forEach(function (s) {
      var b = mk('button', null, s.txt); b.type = 'button'; b.disabled = !s.ok;
      b.setAttribute('aria-pressed', String(selSlot === s.txt));
      b.onclick = function () { selSlot = s.txt; pintarSlots(); resumen(); };
      slotsBox.appendChild(b);
    });
  }

  function fecha() { var o = days[selDay]; return DN[o.w] + ' ' + o.d + ' de ' + MN[o.m]; }

  function resumen() {
    var listo = selDay !== null && selSlot;
    if (listo) {
      var n = nom.value.trim();
      sum.textContent = 'Videollamada el ' + fecha() + ' a las ' + selSlot + ' hs.';
      var msg = 'Hola Cecilia, ' + (n ? 'soy ' + n + '. Quiero agendar' : 'quiero agendar') + ' una videollamada por Meet el ' + fecha() + ' a las ' + selSlot + ' hs (hora de Argentina). ¿Te queda bien?';
      wa.href = 'https://wa.me/5491123157182?text=' + encodeURIComponent(msg);
      wa.target = '_blank'; wa.rel = 'noopener';
      wa.setAttribute('aria-disabled', 'false');
    } else {
      sum.textContent = selDay === null ? 'Elegí un día y un horario.' : 'Ahora elegí un horario.';
      wa.href = '#llamada'; wa.removeAttribute('target'); wa.setAttribute('aria-disabled', 'true');
    }
  }

  wa.addEventListener('click', function () { if (wa.getAttribute('aria-disabled') !== 'true' && typeof gtag === 'function') gtag('event', 'pedir_videollamada'); });
  nom.addEventListener('input', resumen);
  if (AGENDA_URL) { cal.hidden = false; cal.href = AGENDA_URL; cal.target = '_blank'; cal.rel = 'noopener'; }

  armarDias();
  var primero = days.findIndex(function (o) { return o.libre; });
  selDay = primero > -1 ? primero : null;
  pintarDias(); pintarSlots(); resumen();
})();