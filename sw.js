// 離線快取：第一次載入後，所有檔案都存在手機裡，沒網路也能玩。
// 更新遊戲時，把 VERSION 加 1，舊快取會在啟動時清掉。
const VERSION = 'v10';
const CACHE = 'down-the-stairs-' + VERSION;
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => fetch(f, { cache: 'reload' }).then(r => c.put(f, r))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const nav = e.request.mode === 'navigate';
  // 頁面本身：有網路就先抓最新版（略過瀏覽器快取），失敗才用手機裡的快取，所以離線也能玩
  if (nav) {
    e.respondWith(fetch(e.request, { cache: 'reload' }).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => { c.put('index.html', copy.clone()); c.put('./', copy); }); return res;
    }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
  }).catch(() => caches.match('index.html'))));
});
