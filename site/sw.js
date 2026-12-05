/* RojgarNest navigation freshness worker.
 * The browser keeps the clean canonical address while the worker bypasses
 * stale browser/CDN HTML in the background.
 */
const NAVIGATION_CACHE_BUSTER = '__rn_fresh';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.mode !== 'navigate' || request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  url.searchParams.set(NAVIGATION_CACHE_BUSTER, Date.now().toString());
  event.respondWith(
    fetch(url.toString(), {
      cache: 'no-store',
      credentials: 'same-origin',
      redirect: 'follow',
      headers: { Accept: request.headers.get('Accept') || 'text/html' },
    }).then(response => {
      if (!response.ok) throw new Error(`Fresh navigation failed: ${response.status}`);
      return response;
    }).catch(() => fetch(request, { cache: 'no-store' }))
  );
});
