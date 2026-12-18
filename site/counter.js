// Digital visitor counter: aaj ke aur kul visitors footer mein (odometer jaise ghoomte digits).
// A first-party Cloudflare Worker records one visit per browser per India calendar day.
// Ek browser ko din mein sirf ek baar gina jata hai (localStorage mein aaj ki tareekh rakhte hain),
// isliye page refresh karne se ginti nahi badhti.
// Clickjacking se bachaav: koi doosri site RojgarNest ko iframe mein chhupa kar na dikhaye.
// (GitHub Pages par X-Frame-Options header nahi lag sakta, isliye yeh script se.)
(function () {
  if (window.top === window.self) return;
  try { if (window.top.location.hostname === location.hostname) return; } catch (e) { /* doosri site ka frame */ }
  // Browser bahar nikalna chupchap rok sakta hai — isliye pehle page chhupao, phir koshish karo
  document.documentElement.style.display = 'none';
  try { window.top.location.replace(location.href); } catch (e) { /* page chhupa hi rahega */ }
})();

(function () {
  const TODAY_API = 'https://rojgarnest-visitors.nadeemsify.workers.dev/counts';
  // Bharat ka din (IST): raat 12 baje naya din shuru
  const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10).replace(/-/g, '');
  const TODAY_KEY = 'rn_daily_visitor';
  const TOTAL_KEY = 'rn_verified_visitor_total';
  const RESTORED_TOTAL = 5504;

  // Digital font sirf counter ke liye
  if (!document.querySelector('link[data-vc-font]')) {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.dataset.vcFont = '1';
    l.href = 'https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&display=swap';
    document.head.appendChild(l);
  }

  function dailyVisitorId() {
    const prefix = today + ':';
    const saved = localStorage.getItem(TODAY_KEY);
    if (saved?.startsWith(prefix)) return saved.slice(prefix.length);
    const id = crypto.randomUUID();
    localStorage.setItem(TODAY_KEY, prefix + id);
    return id;
  }

  async function readCounts() {
    let visitor;
    try {
      visitor = navigator.locks
        ? await navigator.locks.request(TODAY_KEY, dailyVisitorId)
        : dailyVisitorId();
    } catch { /* Read the count if this browser cannot persist a daily ID. */ }
    try {
      const r = await fetch(TODAY_API, {
        method: visitor ? 'POST' : 'GET',
        body: visitor,
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
      });
      if (!r.ok) return null;
      const data = await r.json();
      return Number.isSafeInteger(data.count) && data.count >= 0 &&
        Number.isSafeInteger(data.total) && data.total >= RESTORED_TOTAL ? data : null;
    } catch { return null; }
  }

  // Ek digit = 0-9 ki khadi patti, jo sahi number tak ghoomti hai
  const reel = () => `<span class="vc-d" aria-hidden="true"><span class="vc-reel">${'0123456789'.split('').map(n => `<i>${n}</i>`).join('')}</span></span>`;
  const digitsHtml = (len) => Array.from({ length: len }, reel).join('');

  function setDigits(box, value, minLen) {
    if (value == null) {
      box.textContent = '—';
      box.setAttribute('aria-label', 'Visitor count unavailable');
      return;
    }
    box.setAttribute('aria-label', String(value));
    const s = value == null ? '' : String(value).padStart(minLen, '0');
    const len = Math.max(minLen, s.length);
    if (box.children.length !== len) box.innerHTML = digitsHtml(len);
    [...box.children].forEach((d, i) => {
      const n = s ? +s[i] : 0;
      const reelEl = d.firstElementChild;
      reelEl.style.transitionDelay = `${(len - i) * 90}ms`;
      reelEl.style.transform = `translateY(-${n * 10}%)`;
      d.classList.toggle('lead', !!s && i < len - String(value).length); // aage ke faltu zero halke
    });
  }

  function shell(el) {
    el.innerHTML = `
      <div class="vc" title="Live visitors">
        <span class="vc-live"></span>
        <div class="vc-box"><span class="vc-label"><span class="only-hi">आज</span><span class="only-en">Today</span></span><div class="vc-digits" data-k="day" role="img">${digitsHtml(4)}</div></div>
        <div class="vc-box vc-total"><span class="vc-label"><span class="only-hi">कुल</span><span class="only-en">Total</span></span><div class="vc-digits" data-k="total" role="img">${digitsHtml(7)}</div></div>
      </div>`;
    el.hidden = false;
  }

  async function run() {
    const els = document.querySelectorAll('[data-visits]');
    if (!els.length) return;
    const counts = await readCounts();
    const liveTotal = counts?.total ?? null;
    let displayTotal = liveTotal ?? RESTORED_TOTAL;
    try {
      const stored = localStorage.getItem(TOTAL_KEY);
      if (liveTotal === null && stored !== null && /^\d+$/.test(stored) && Number.isSafeInteger(Number(stored))) {
        displayTotal = Math.max(displayTotal, Number(stored));
      }
      if (liveTotal !== null) localStorage.setItem(TOTAL_KEY, String(liveTotal));
    } catch (e) { /* Storage can be unavailable in private browsing. */ }
    // Thoda ruk kar ghumao taaki animation dikhe
    requestAnimationFrame(() => setTimeout(() => els.forEach(el => {
      shell(el);
      setDigits(el.querySelector('[data-k="day"]'), counts?.count, 4);
      const totalBox = el.querySelector('[data-k="total"]');
      setDigits(totalBox, displayTotal, 7);
      if (displayTotal !== liveTotal) {
        totalBox.title = displayTotal === RESTORED_TOTAL ? 'Restored visitor total' : 'Last verified total';
      }
    }), 120));
  }

  // Footer JS se banta hai, isliye poora page load hone ke baad chalao
  if (document.readyState === 'complete') run(); else window.addEventListener('load', run);
})();
