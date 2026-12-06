// Digital visitor counter: aaj ke aur kul visitors footer mein (odometer jaise ghoomte digits).
// Free counter service: Abacus (https://abacus.jasoncameron.dev). Isme signup nahi chahiye aur ye koi cookie nahi lagata.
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
  const API = 'https://abacus.jasoncameron.dev';
  const NS = 'rojgarnest-in';
  // Bharat ka din (IST): raat 12 baje naya din shuru
  const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10).replace(/-/g, '');
  const KEY = 'rn_visit_day';
  // Purane hosting ke recorded visits (owner ke mutabik). Total mein jodte hain aur label mein saaf likha hai.
  const BASE = 5000;
  let seen = false;
  try { seen = localStorage.getItem(KEY) === today; } catch (e) {}
  const op = seen ? 'get' : 'hit';

  // Digital font sirf counter ke liye
  if (!document.querySelector('link[data-vc-font]')) {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.dataset.vcFont = '1';
    l.href = 'https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&display=swap';
    document.head.appendChild(l);
  }

  const num = async (key) => {
    try {
      const r = await fetch(`${API}/${op}/${NS}/${key}`, { cache: 'no-store' });
      if (!r.ok) return 0;
      const j = await r.json();
      return j.value > 0 ? j.value : 0;
    } catch (e) { return null; }
  };

  // Ek digit = 0-9 ki khadi patti, jo sahi number tak ghoomti hai
  const reel = () => `<span class="vc-d"><span class="vc-reel">${'0123456789'.split('').map(n => `<i>${n}</i>`).join('')}</span></span>`;
  const digitsHtml = (len) => Array.from({ length: len }, reel).join('');

  function setDigits(box, value, minLen) {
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
    if (value == null) box.closest('.vc-box').classList.add('vc-off');
  }

  function shell(el) {
    el.innerHTML = `
      <div class="vc" title="Live visitors">
        <span class="vc-live"></span>
        <div class="vc-box"><span class="vc-label"><span class="only-hi">आज</span><span class="only-en">Today</span></span><div class="vc-digits" data-k="day">${digitsHtml(4)}</div></div>
        <div class="vc-box vc-total"><span class="vc-label" title="पुराने होस्टिंग के 5000 visits + आज तक के live visits"><span class="only-hi">कुल (पुराने 5000 सहित)</span><span class="only-en">Total (incl. 5000 old)</span></span><div class="vc-digits" data-k="total">${digitsHtml(7)}</div></div>
      </div>`;
    el.hidden = false;
  }

  async function run() {
    const els = document.querySelectorAll('[data-visits]');
    els.forEach(shell);
    const [day, total] = await Promise.all([num('d' + today), num('total')]);
    if (!seen && day != null) { try { localStorage.setItem(KEY, today); } catch (e) {} }
    // Thoda ruk kar ghumao taaki animation dikhe
    requestAnimationFrame(() => setTimeout(() => els.forEach(el => {
      setDigits(el.querySelector('[data-k="day"]'), day, 4);
      setDigits(el.querySelector('[data-k="total"]'), total == null ? null : total + BASE, 7);
    }), 120));
  }

  // Footer JS se banta hai, isliye poora page load hone ke baad chalao
  if (document.readyState === 'complete') run(); else window.addEventListener('load', run);
})();
