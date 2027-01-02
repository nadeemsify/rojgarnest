/* Approximate visits to the international section, separate from the main site. */
(function () {
  const API = 'https://abacus.jasoncameron.dev';
  const NS = 'rojgarnest-abroad-jobs';
  const KEY = 'ga_visit_day';
  const day = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10).replace(/-/g, '');
  async function run() {
    const targets = document.querySelectorAll('[data-international-visits]');
    if (!targets.length) return;
    let seen = false;
    try { seen = localStorage.getItem(KEY) === day; } catch (error) { /* Storage is optional. */ }
    const operation = seen ? 'get' : 'hit';
    async function count(key) {
      const response = await fetch(API + '/' + operation + '/' + NS + '/' + key, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error('Visit counter unavailable');
      const data = await response.json();
      if (!Number.isSafeInteger(data.value) || data.value < 0) throw new Error('Invalid visit counter response');
      return data.value;
    }
    try {
      const [today, total] = await Promise.all([count('d' + day), count('total')]);
      if (!seen) { try { localStorage.setItem(KEY, day); } catch (error) { /* Storage is optional. */ } }
      targets.forEach(target => { target.hidden = false; target.textContent = 'International visits (approx.) — Today: ' + today.toLocaleString('en-IN') + ' · Total tracked: ' + total.toLocaleString('en-IN'); });
    } catch (error) {
      targets.forEach(target => { target.hidden = false; target.textContent = 'Visit count unavailable'; });
    }
  }
  if (document.readyState === 'complete') run(); else window.addEventListener('load', run, { once: true });
})();
