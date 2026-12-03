'use strict';
/* 啟動：最後載入。問伺服器我是誰 → 沒登入就顯示登入；登入了就拿資料、開即時更新 */
(async function boot() {
  try { APP.pub = await api('/api/me'); }
  catch { $('#main').innerHTML = '<p class="empty">連不上伺服器，請確認伺服器已經開啟。</p>'; return; }
  APP.me = APP.pub.me;
  $('#siteName').textContent = APP.pub.name;
  $('#siteF').textContent = `© ${new Date().getFullYear()} ${APP.pub.name}`;
  if (APP.pub.env === 'test') document.body.insertAdjacentHTML('beforeend', '<div class="env-badge">測試版</div>');
  if (APP.me) { await DB.load(); listen(); }
  render();
  swRegister();
})();

/* 安裝成 App：註冊 service worker（只在 https 或 localhost）；有新版時提示「重新整理」，不自動換 */
function swRegister() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloading) { reloading = true; location.reload(); } });
  navigator.serviceWorker.register('/sw.js').then(reg => {
    const offer = w => {
      if (!w || !navigator.serviceWorker.controller || $('.sw-update')) return;   // 第一次安裝不用提示
      const bar = document.createElement('div'); bar.className = 'sw-update'; bar.setAttribute('role', 'status');
      bar.innerHTML = '<span>網站有新版本</span><button type="button">重新整理</button><button type="button" class="ghost">稍後</button>';
      bar.children[1].onclick = () => { bar.children[1].disabled = true; w.postMessage('SKIP_WAITING'); };
      bar.children[2].onclick = () => bar.remove();
      document.body.appendChild(bar);
    };
    if (reg.waiting) offer(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed') offer(w); }); });
    const check = () => reg.update().catch(() => {});
    setInterval(check, 30 * 60 * 1000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
  }).catch(() => {});
}
