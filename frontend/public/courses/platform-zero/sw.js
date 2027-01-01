/* Makes lessons you've opened, and compilers you've used, work without a connection. */
const APP = 'app-f98adcb6911b', TC = 'tc-e3b0c44298fc', SHELL = ["assets/display-Dmp3uHHw.woff2","assets/index-DQl6mEHz.js","assets/index-MEkQJYhe.css","assets/jetbrains-mono-greek-wght-normal-Bw9x6K1M.woff2","assets/jetbrains-mono-latin-ext-wght-normal-DBQx-q_a.woff2","assets/jetbrains-mono-latin-wght-normal-B9CIFXIH.woff2","assets/onest-latin-ext-wght-normal-QAhDxQuo.woff2","assets/onest-latin-wght-normal-Dun_Rd-l.woff2","assets/onest-math-wght-normal-Bl4ZGkZl.woff2","assets/onest-symbols-wght-normal-DxQzqQfC.woff2","content/cards.json","content/index.json","content/search.json","icon.png","icon.svg","index.html","kits/shell.html","manifest.webmanifest","theme.js"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(APP).then((c) => c.addAll(['./', ...SHELL])).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== APP && k !== TC).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.mp4')) return;
  const keep = async (name, r) => { if (r.ok && r.status === 200) { const c = await caches.open(name); await c.put(e.request, r.clone()).catch(() => {}); } return r; };
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).then((r) => keep(APP, r)).catch(async () => (await caches.match('./')) ?? Response.error())); return; }
  if (u.pathname.endsWith('/kits/frame.html')) return;
  const name = u.pathname.includes('/tc/') ? TC : APP;
  e.respondWith(caches.open(name).then(async (c) => (await c.match(e.request)) ?? fetch(e.request).then((r) => keep(name, r))));
});
