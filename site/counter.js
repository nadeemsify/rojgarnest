// Visitor counter: aaj ke aur kul visitors footer mein.
// Free counter service: Abacus (https://abacus.jasoncameron.dev). Isme signup nahi chahiye aur ye koi cookie nahi lagata.
// Ek browser ko din mein sirf ek baar gina jata hai (localStorage mein aaj ki tareekh rakhte hain),
// isliye page refresh karne se ginti nahi badhti.
(function () {
  const API = 'https://abacus.jasoncameron.dev';
  const NS = 'rojgarnest-in';
  // Bharat ka din (IST) — raat 12 baje naya din shuru
  const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10).replace(/-/g, '');
  const KEY = 'rn_visit_day';
  let seen = false;
  try { seen = localStorage.getItem(KEY) === today; } catch (e) {}
  const op = seen ? 'get' : 'hit';

  const num = async (key) => {
    try {
      const r = await fetch(`${API}/${op}/${NS}/${key}`, { cache: 'no-store' });
      if (!r.ok) return 0;
      const j = await r.json();
      return j.value > 0 ? j.value : 0;
    } catch (e) { return null; }
  };

  const fmt = n => n == null ? '—' : n.toLocaleString('en-IN');

  async function run() {
    const [day, total] = await Promise.all([num('d' + today), num('total')]);
    if (!seen && day != null) { try { localStorage.setItem(KEY, today); } catch (e) {} }
    document.querySelectorAll('[data-visits]').forEach(el => {
      el.innerHTML = `<span class="v-ico">👁️</span>`
        + `<span class="only-hi">आज के विज़िटर</span><span class="only-en">Today</span> <b>${fmt(day)}</b>`
        + `<span class="v-sep">•</span>`
        + `<span class="only-hi">कुल विज़िटर</span><span class="only-en">Total visitors</span> <b>${fmt(total)}</b>`;
      el.hidden = false;
    });
  }

  // Footer JS se banta hai, isliye poora page load hone ke baad chalao
  if (document.readyState === 'complete') run(); else window.addEventListener('load', run);
})();
