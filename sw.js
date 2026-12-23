// Red primero, preguntando siempre si hay version nueva (GitHub Pages deja guardar 10 minutos); copia guardada si no hay conexion
const C = 'danvic-hunter-2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C && n.startsWith('danvic-hunter')).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(C).then(async q => { await q.delete(e.request, { ignoreSearch: true }); await q.put(e.request, c); })); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
