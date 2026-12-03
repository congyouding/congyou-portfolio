/* service worker：只快取網頁和圖片；資料（/api、/_blob）一律走網路
   每次改 public/ 裡的檔案都要把 VERSION 加 1：大家的瀏覽器才會發現有新版、提示重新整理，並清掉舊快取 */
const VERSION = 'v1';
const CACHE = 'site-static-' + VERSION;
const PRECACHE = ['/', '/manifest.json'];   // 有 App 圖示後（icons/）加進來

self.addEventListener('install', e => {
  /* 不自動接手：等使用者在畫面上按「重新整理」（SKIP_WAITING）才換新版，避免用到一半畫面被換掉 */
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('site-static-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

const isStatic = p => p.startsWith('/assets/') || p.startsWith('/icons/') || p === '/manifest.json';

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const p = url.pathname;
  if (p.startsWith('/api/') || p.startsWith('/_blob/') || p === '/sw.js') return;   // 資料：不碰，直接走網路

  if (req.mode === 'navigate' || p === '/' || p.endsWith('.html')) {
    /* 網頁：先拿網路上最新的，連不上才用快取 */
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('/', copy)); }
      return res;
    }).catch(() => caches.match('/')));
    return;
  }
  if (p.startsWith('/js/') || p.startsWith('/css/') || (p.startsWith('/assets/') && p.endsWith('.js'))) {
    /* 程式和樣式（js/、css/）：和網頁一樣先拿最新的，版本才不會和網頁對不上 */
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req)));
    return;
  }
  if (isStatic(p)) {
    /* 圖片、圖標：先用快取（換版本號時整個清掉重抓） */
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    })));
  }
});
