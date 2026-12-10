(() => {
  'use strict';
  const clean = value => String(value || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
  const service = () => {
    const page = location.pathname.split('/').pop()?.replace(/\.html$/, '') || 'home';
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
      if (target.matches('a[download]')) window.rnTrack('study_material_download', { format: target.href.split('.').pop() });
      if (target.matches('a[target="_blank"]') && /apply|official|admission/i.test(target.textContent || '')) {
        window.rnTrack('official_link_click', { destination: new URL(target.href, location.href).hostname.replace(/^www\./, '') });
      }
      if (target.closest('.service-card,.hero-service-card')) window.rnTrack('service_open', { target: target.getAttribute('href') || '' });
    });
  });
})();
