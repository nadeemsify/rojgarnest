// Visitor counter for GlobalyApproach (abroad-jobs section)
// Uses same Abacus free counter service as rojgarnest.in
// Separate namespace so abroad-jobs visits are tracked independently
(function () {
  var API = 'https://abacus.jasoncameron.dev';
  var NS = 'rojgarnest-abroad-jobs';
  var today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10).replace(/-/g, '');
  var KEY = 'ga_visit_day';
  var seen = false;
  try { seen = localStorage.getItem(KEY) === today; } catch (e) {}
  var op = seen ? 'get' : 'hit';

  if (!document.querySelector('link[data-vc-font]')) {
    var l = document.createElement('link');
    l.rel = 'stylesheet'; l.dataset.vcFont = '1';
    l.href = 'https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&display=swap';
    document.head.appendChild(l);
  }

  var num = function (key) {
    return fetch(API + '/' + op + '/' + NS + '/' + key, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : { value: 0 }; })
      .then(function (j) { return j.value > 0 ? j.value : 0; })
      .catch(function () { return null; });
  };

  var reel = function () {
    return '<span class="vc-d"><span class="vc-reel">' +
      '0123456789'.split('').map(function (n) { return '<i>' + n + '</i>'; }).join('') +
      '</span></span>';
  };

  var digitsHtml = function (len) {
    var arr = [];
    for (var i = 0; i < len; i++) arr.push(reel());
    return arr.join('');
  };

  function setDigits(box, value, minLen) {
    var s = value == null ? '' : String(value).padStart(minLen, '0');
    var len = Math.max(minLen, s.length);
    if (box.children.length !== len) box.innerHTML = digitsHtml(len);
    Array.from(box.children).forEach(function (d, i) {
      var n = s ? +s[i] : 0;
      var reelEl = d.firstElementChild;
      reelEl.style.transitionDelay = (len - i) * 90 + 'ms';
      reelEl.style.transform = 'translateY(-' + (n * 10) + '%)';
      d.classList.toggle('lead', !!s && i < len - String(value).length);
    });
    if (value == null) { box.textContent = 'Unavailable'; }
    if (value == null) { box.textContent = 'Unavailable'; }
    if (value == null) box.closest('.vc-box').classList.add('vc-off');
  }

  function shell(el) {
    el.innerHTML =
      '<div class="vc" title="Browser visits, not unique people">' +
        '<span class="vc-live"></span>' +
        '<div class="vc-box"><span class="vc-label">Visits today</span><div class="vc-digits" data-k="day">' + digitsHtml(4) + '</div></div>' +
        '<div class="vc-box vc-total"><span class="vc-label">Total visits</span><div class="vc-digits" data-k="total">' + digitsHtml(6) + '</div></div>' +
      '</div>';
    el.hidden = false;
  }

  function run() {
    var els = document.querySelectorAll('[data-visits]');
    if (!els.length) return;
    els.forEach(shell);
    Promise.all([num('d' + today), num('total')]).then(function (vals) {
      var day = vals[0], total = vals[1];
      if (!seen && day != null) { try { localStorage.setItem(KEY, today); } catch (e) {} }
      requestAnimationFrame(function () {
        setTimeout(function () {
          els.forEach(function (el) {
            setDigits(el.querySelector('[data-k="day"]'), day, 4);
            setDigits(el.querySelector('[data-k="total"]'), total, 6);
          });
        }, 120);
      });
    });
  }

  if (document.readyState === 'complete') run();
  else window.addEventListener('load', run);
})();
