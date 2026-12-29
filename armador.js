(function () {
  var sum = document.getElementById('b-sum'), title = document.getElementById('b-title');
  if (!sum || !title) return;
  function upd() {
    var n = document.querySelectorAll('#b-ext button[aria-pressed="true"]').length;
    sum.textContent = title.textContent + (n ? ' + ' + n + (n === 1 ? ' extra' : ' extras') : '');
  }
  var tabs = document.querySelector('.b-tabs'), ext = document.getElementById('b-ext');
  if (tabs) tabs.addEventListener('click', function () { setTimeout(upd, 0); });
  if (ext) ext.addEventListener('click', function () { setTimeout(upd, 0); });
  upd();
})();
