const V = 'ciclo-v2';
const FILES = ['./', './index.html', './style.css', './data.js', './app.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'ciclo-estado').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* rede primeiro (pega atualizações), cache se estiver sem internet */
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./index.html'))));
});
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
async function daily() {
  const c = await caches.open('ciclo-estado'), r = await c.match('./__estado.json'); if (!r) return;
  const s = await r.json(), n = new Date(), hm = pad(n.getHours()) + ':' + pad(n.getMinutes());
  if (!s.on || s.last === ymd(n) || hm < s.time) return;
  const left = Math.round((new Date(s.prova + 'T12:00:00') - new Date(ymd(n) + 'T12:00:00')) / 864e5);
  await self.registration.showNotification('Hoje no Ciclo TJSP' + (left > 0 ? ' · faltam ' + left + ' dias' : ''), { body: s.block + '\n' + s.rot[n.getDay()], tag: 'ciclo-diario', icon: './icon-192.png', badge: './icon-192.png' });
  s.last = ymd(n);
  await c.put('./__estado.json', new Response(JSON.stringify(s), { headers: { 'content-type': 'application/json' } }));
}
/* Push vazio vindo do GitHub Actions: monta o aviso com o estado salvo pelo app. */
async function fromPush() {
  const c = await caches.open('ciclo-estado'), r = await c.match('./__estado.json'), n = new Date();
  let title = 'Hoje no Ciclo TJSP', body = 'Abra o app para ver o bloco da vez.';
  if (r) {
    const s = await r.json();
    const left = Math.round((new Date(s.prova + 'T12:00:00') - new Date(ymd(n) + 'T12:00:00')) / 864e5);
    if (left > 0) title += ' · faltam ' + left + ' dias';
    body = s.block + '\n' + s.rot[n.getDay()];
    s.last = ymd(n); await c.put('./__estado.json', new Response(JSON.stringify(s), { headers: { 'content-type': 'application/json' } }));
  }
  await self.registration.showNotification(title, { body, tag: 'ciclo-diario', icon: './icon-192.png', badge: './icon-192.png', renotify: true });
}
self.addEventListener('push', e => e.waitUntil(fromPush()));
self.addEventListener('periodicsync', e => { if (e.tag === 'aviso-diario') e.waitUntil(daily()); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow('./')));
});
