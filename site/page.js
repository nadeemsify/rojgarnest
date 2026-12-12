// About / Disclaimer / Terms / Privacy / Contact / Sitemap pages ke liye common script:
// header (logo + bhasha + theme), footer, aur Hindi/English badalna.
(() => {
  const root = document.documentElement;
  root.dataset.theme = localStorage.getItem('jd-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const setLang = l => {
    root.lang = l; localStorage.setItem('jd-lang', l);
    document.querySelectorAll('#lang button').forEach(b => b.classList.toggle('active', b.dataset.l === l));
    const h = document.querySelector('[data-title-' + l + ']');
    if (h) document.title = h.getAttribute('data-title-' + l) + ' — ' + SITE.name;
  };

  document.getElementById('pageNav').innerHTML = `
    <div class="wrap">
      <a class="logo" href="./" aria-label="${SITE.name} — Home"><span class="logo-box">
        <img class="logo-full" src="assets/logo-header.webp?v=8" width="1117" height="332" alt="${SITE.name} — ${SITE.tagline.en}">
        <img class="logo-mini" src="assets/logo-icon-t.webp?v=8" width="256" height="256" alt="${SITE.name}"></span></a>
      <div class="nav-actions">
        <a class="icon-btn" href="./">🏠 <span class="lang-label only-hi">होम</span><span class="lang-label only-en">Home</span></a>
        <button class="icon-btn" id="themeBtn" aria-label="Theme">${root.dataset.theme === 'dark' ? '☀️' : '🌙'}</button>
        <div class="seg seg-simple" id="lang"><button data-l="hi">हिं</button><button data-l="en">EN</button></div>
      </div>
    </div>`;
  renderSiteFooter(document.getElementById('siteFooter'));
  document.querySelectorAll('[data-fraud]').forEach(renderFraud);
  const why = document.getElementById('why'); if (why) why.innerHTML = whyHtml();
  // Ad ki jagah (header ke neeche)
  const hero = document.querySelector('.page-hero');
  if (hero && !document.body.hasAttribute('data-no-ads') && !document.querySelector('[data-ad-slot]')) hero.insertAdjacentHTML('afterend', '<div class="wrap ad-slot" data-ad-slot="page"></div>');
  renderAds();

  document.getElementById('lang').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setLang(b.dataset.l); });
  document.getElementById('themeBtn').addEventListener('click', e => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next; localStorage.setItem('jd-theme', next); e.currentTarget.textContent = next === 'dark' ? '☀️' : '🌙';
  });
  setLang(localStorage.getItem('jd-lang') || 'hi');
  // #fraud jaise link par seedha us hisse tak
  if (/^#[\w-]+$/.test(location.hash)) requestAnimationFrame(() => (document.querySelector(`.only-${root.lang} ${location.hash}`) || document.querySelector(location.hash))?.scrollIntoView({ block: 'start' }));

  if (!document.querySelector('link[rel="manifest"]')) {
    const ml = document.createElement('link'); ml.rel = 'manifest'; ml.href = 'manifest.json'; document.head.appendChild(ml);
  }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(?:localhost|127\.0\.0\.1)$/.test(location.hostname))) {
    addEventListener('load', () => navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then(r => r.update()).catch(() => {}));
  }
})();
