const CACHE = 'finpulse-4.2';
const V = '?v=4.2';
const FILES = ['config.js', 'i18n.js', 'i18n-uk.js', 'i18n-es.js', 'i18n-tr.js', 'i18n-ar.js', 'i18n-zh.js',
  'content-ru.js', 'content-en.js', 'content-uk.js', 'content-es.js', 'content-tr.js', 'content-ar.js', 'content-zh.js', 'i18n-v4.js', 'items.js', 'app.js', 'features.js', 'reports.js', 'laws.js', 'v42.js', 'boot.js', 'style.css'];
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icons/fp-180.png', './icons/fp-192.png', './icons/fp-512.png', ...FILES.map(f => './' + f + V)];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'finpulse-meta').map(k => caches.delete(k)))));
  self.clients.claim();
});
// Сначала сеть (чтобы обновления приходили), без сети — из кэша
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin) || e.request.url.includes('__meta')) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(r => {
      const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
// Нажатие на уведомление открывает нужный раздел
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const v = e.notification.data?.view;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if ('focus' in c) { if (v) c.postMessage({ view: v }); return c.focus(); } }
    return self.clients.openWindow('./' + (v && v !== 'home' ? '#' + v : ''));
  }));
});
/* Фоновые уведомления (Android, установленное приложение): «скучаем» и мысль дня.
   Данные готовит приложение и кладёт в кэш finpulse-meta. */
async function background() {
  const c = await caches.open('finpulse-meta'), r = await c.match('./__meta'); if (!r) return;
  const m = await r.json(), now = Date.now(); m.sent = m.sent || {};
  const days = (now - (m.lastOpen || now)) / 864e5;
  for (const d of (m.inact || []).sort((a, b) => b - a)) {
    const key = 'inact' + d + ':' + m.lastOpen;
    if (days >= d && !m.sent[key]) { await self.registration.showNotification(m.inactTitle || 'FinPulse', { body: m.inactText?.[d] || '', icon: 'icons/fp-192.png', tag: 'inact' }); m.sent[key] = now; break; }
  }
  if (m.feed && m.feed.q?.length) {
    const [hh, mm] = (m.feed.time || '09:00').split(':').map(Number), t = new Date(); const due = new Date(); due.setHours(hh, mm, 0, 0);
    const dayKey = 'feed' + t.toDateString();
    if (t >= due && !m.sent[dayKey]) { const i = Math.floor(now / 864e5) % m.feed.q.length, it = m.feed.q[i]; await self.registration.showNotification(it.title, { body: it.body, icon: 'icons/fp-192.png', tag: 'feed', data: { view: 'home' } }); m.sent[dayKey] = now; }
  }
  for (const x of m.pay || []) if (now >= x.at && now - x.at < 1728e5 && !m.sent[x.key]) { await self.registration.showNotification(x.title, { body: x.body, icon: 'icons/fp-192.png', tag: x.key, data: { view: 'calendar' } }); m.sent[x.key] = now; }
  await c.put('./__meta', new Response(JSON.stringify(m)));
}
self.addEventListener('periodicsync', e => { if (e.tag === 'finpulse') e.waitUntil(background()); });
self.addEventListener('message', e => { if (e.data === 'bg-test') e.waitUntil?.(background()); });
