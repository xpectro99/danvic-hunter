// Red primero, copia guardada si no hay conexion
const C = 'danvic-hunter-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C && n.startsWith('danvic-hunter')).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(C).then(q => q.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
