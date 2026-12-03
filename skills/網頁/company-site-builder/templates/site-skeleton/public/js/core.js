'use strict';
/* =========================================================
   共用工具、和伺服器溝通、資料
   - 所有 js 檔是一般 script，共用同一個全域範圍（index.html 依序載入）
   - 資料：開頁時拿一次全部看得到的（/api/snapshot），之後由 /api/events 推更新；
     寫入用 DB.set／update／del，伺服器拒絕時顯示原因、畫面改回伺服器上的內容
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* 使用者打的字放進 HTML 一律 esc() */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const fmtTs = ts => { if (!ts) return ''; const d = new Date(ts); return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const clone = o => o == null ? o : JSON.parse(JSON.stringify(o));
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
function deepMerge(target, src) {
  const out = isObj(target) ? {...target} : {};
  for (const k of Object.keys(src || {})) { const v = src[k]; out[k] = isObj(v) && isObj(out[k]) ? deepMerge(out[k], v) : clone(v); }
  return out;
}

/* ---------- 和伺服器溝通：非 GET 一定帶 X-App 標頭（伺服器靠它擋跨站寫入） ---------- */
async function api(url, body, method) {
  const r = await fetch(url, {method:method || (body === undefined ? 'GET' : 'POST'), credentials:'same-origin', cache:'no-store',
    headers:{'X-App':'1', ...(body === undefined ? {} : {'Content-Type':'application/json'})}, body:body === undefined ? undefined : JSON.stringify(body)});
  let j = null; try { j = await r.json(); } catch {}
  if (!r.ok) throw {status:r.status, code:(j && j.code) || 'error', message:(j && j.err) || '連不上伺服器，請稍後再試'};
  return j || {};
}
async function upload(file) {
  const r = await fetch('/api/assets', {method:'POST', credentials:'same-origin', headers:{'X-App':'1', 'Content-Type':file.type || 'application/octet-stream'}, body:file});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw {status:r.status, message:j.err || '上傳失敗'};
  return j;
}

/* ---------- 資料 ---------- */
const DB = {
  docs:new Map(),
  get:p => DB.docs.get(p) || null,
  /* 某個集合底下的全部文件：[{id, ...資料}] */
  list:col => [...DB.docs].filter(([p]) => p.startsWith(col + '/') && p.split('/').length === col.split('/').length + 1).map(([p, d]) => ({id:p.split('/').pop(), ...d})),
  apply(p, data) { if (data == null) DB.docs.delete(p); else DB.docs.set(p, data); scheduleRender(); },
  async load() { const j = await api('/api/snapshot'); DB.docs = new Map(j.docs); },
  async write(op, p, data) {
    const prev = DB.get(p);
    DB.apply(p, op === 'delete' ? null : op === 'update' ? deepMerge(prev, data) : data);   // 先改畫面
    try { const j = await api('/api/write', {op, path:p, data}); DB.apply(p, j.data); }
    catch (e) { DB.apply(p, prev); toast('沒有儲存：' + (e.message || '請稍後再試'), true); if (e.status === 401) location.reload(); throw e; }
  },
  set:(p, d) => DB.write('set', p, d),
  update:(p, d) => DB.write('update', p, d),
  del:p => DB.write('delete', p),
};
/* 即時更新：別人存檔時伺服器推過來 */
function listen() {
  const es = new EventSource('/api/events');
  es.onmessage = e => { try { const m = JSON.parse(e.data); if (m.path) DB.apply(m.path, m.data); } catch {} };
  es.addEventListener('resync', () => location.reload());
  es.addEventListener('bye', () => { es.close(); location.reload(); });
  /* 更新正式版時：擋住畫面，伺服器回來就自動重新整理 */
  es.addEventListener('maint', () => {
    if (!$('.maint')) document.body.insertAdjacentHTML('beforeend', '<div class="maint" role="status">網站更新中，請稍後…</div>');
    const wait = setInterval(() => api('/api/me').then(() => { clearInterval(wait); location.reload(); }).catch(() => {}), 2000);
  });
}

/* ---------- 畫面工具 ---------- */
let renderQueued = false;
function scheduleRender() { if (renderQueued) return; renderQueued = true; requestAnimationFrame(() => { renderQueued = false; if (typeof render === 'function') render(); }); }
let toastT = 0;
function toast(msg, bad) {
  let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.toggle('bad', !!bad); t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, bad ? 5000 : 2500);
}
/* 對話框：openModal(標題, 內容 HTML, 按鈕 HTML)。標題也是 HTML，裡面有使用者的字要 esc() */
let modalBack = null;
function openModal(title, body, foot = '') {
  modalBack = document.activeElement;
  const m = $('#modal');
  m.innerHTML = `<div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dlgT"><div class="dlg-h"><h2 id="dlgT">${title}</h2><button class="btn ghost sm" data-act="closeModal" aria-label="關閉">✕</button></div>
    <div class="dlg-b">${body}</div>${foot ? `<div class="dlg-f">${foot}</div>` : ''}</div>`;
  m.hidden = false;
  const f = m.querySelector('input, select, textarea, .btn.primary'); if (f) f.focus();
}
function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; if (modalBack && modalBack.isConnected) modalBack.focus(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });
$('#modal').addEventListener('mousedown', e => { if (e.target.id === 'modal') closeModal(); });
/* 按鈕：data-act="名稱" 對應 ACT.名稱(el, e)；各檔案用 Object.assign(ACT, {...}) 加自己的動作 */
const ACT = {closeModal};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const fn = ACT[el.dataset.act]; if (!fn) return;
  e.preventDefault();
  const r = fn(el, e);
  /* 回傳 Promise 時，按鈕等待中先停用 */
  if (r && r.then && el.tagName === 'BUTTON') { el.disabled = true; r.catch(() => {}).finally(() => { el.disabled = false; }); }
});
