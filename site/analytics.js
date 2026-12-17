(() => {
  'use strict';
  const clean = value => String(value || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
  const service = () => {
    const page = location.pathname.split('/').pop()?.replace(/\.html$/, '') || 'home';
    if (location.pathname.startsWith('/jobs/')) return 'job_detail';
    return clean(page) || 'home';
  };
  window.rnTrack = (eventName, parameters = {}) => {
    if (typeof window.gtag !== 'function') return;
    const safe = { service: service() };
    for (const [key, value] of Object.entries(parameters)) {
      if (value == null || !/^[a-z][a-z0-9_]{0,39}$/.test(key)) continue;
      safe[key] = typeof value === 'number' ? value : clean(value);
    }
    window.gtag('event', clean(eventName), safe);
  };

  document.addEventListener('DOMContentLoaded', () => {
    window.rnTrack('service_view');
    document.addEventListener('click', event => {
      const target = event.target.closest('a,button');
      if (!target) return;
      if (target.matches('a[download]')) window.rnTrack('study_material_download', { format: new URL(target.href, location.href).pathname.split('.').pop().match(/^(?:pdf|docx?|zip|xlsx?)$/i)?.[0] || 'other' });
      if (target.matches('a[target="_blank"]') && (target.closest('.quick, .rn-links, .seo-links') || /apply|official|admission/i.test(target.textContent || ''))) {
        const destination = new URL(target.href, location.href);
        if (destination.origin !== location.origin) window.rnTrack('official_link_click', { destination: destination.hostname.replace(/^www\./, '') });
      }
      if (target.matches('#serviceCards a.svc, .service-card, .hero-service-card')) {
        const url = new URL(target.href, location.href);
        if (url.origin !== location.origin) return;
        const tab = /^#tab=([a-z-]+)$/.exec(url.hash);
        const name = tab ? tab[1] : url.pathname.split('/').pop().replace(/\.html$/, '');
        if (name) window.rnTrack('service_open', { target: name });
      }
      if (target.matches('button.tab[data-k]')) window.rnTrack('service_open', { target: target.dataset.k });
    });
  });
})();
