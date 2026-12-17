/* RojgarNest PWA service worker.
 * - Caches core shell for offline
 * - Navigation freshness: bypasses stale CDN HTML
 */
const CACHE = 'rn-v1';
const SHELL = [
  '/', '/styles.css?v=2026121705', '/theme-pro.css', '/theme-glass.css',
  '/site-config.js', '/page.js', '/job-details.js?v=2026121707', '/app.js?v=2026121707',
  '/assets/favicon.png', '/assets/logo-header.webp', '/assets/logo-icon-t.webp',
  '/manifest.json'
];
const NAVIGATION_CACHE_BUSTER = '__rn_fresh';

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Let the browser revalidate the shared counter script across all pages.
  if (url.pathname === '/counter.js' || url.pathname === '/analytics.js') return;

  if (request.mode === 'navigate') {
    url.searchParams.set(NAVIGATION_CACHE_BUSTER, Date.now().toString());
    event.respondWith(
      fetch(url.toString(), {
        cache: 'no-store',
        credentials: 'same-origin',
        redirect: 'follow',
        headers: { Accept: request.headers.get('Accept') || 'text/html' },
      }).then(response => {
        if (!response.ok || /^\/(jobs|naukri)\//.test(url.pathname)) return response;
        const clone = response.clone();
        caches.open(CACHE).then(c => c.put(request, clone));
        return response;
      }).catch(() => /^\/(jobs|naukri)\//.test(url.pathname) ? new Response('Connect to the internet to check current jobs.', {status:503}) : caches.match(request).then(r => r || caches.match('/')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response.ok && (url.pathname.endsWith('.css') || url.pathname.endsWith('.js') || url.pathname.match(/\.(png|webp|woff2?)$/))) {
          const clone = response.clone();
          caches.open(CACHE).then(c => c.put(request, clone));
        }
        return response;
      });
    })
  );
});
