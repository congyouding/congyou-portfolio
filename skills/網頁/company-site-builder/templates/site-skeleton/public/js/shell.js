'use strict';
/* =========================================================
   外框：頁首選單、網址、畫面重畫
   - 每一頁都有網址（#/名稱/參數），可以加書籤、按上一頁
   - 新增一頁：PAGES 加一個 {title, html()}；要出現在選單的，NAV 加一行
   ========================================================= */
const APP = {pub:null, me:null};
const me = () => APP.me;
const isAdmin = () => !!(APP.me && APP.me.admin);
/* 成員名單（config/members）：{id, name, email, dept, role, admin, active} */
const members = () => ((DB.get('config/members') || {}).list || []).filter(m => m && m.active !== false);
const memberName = id => (members().find(m => m.id === id) || {}).name || '';
/* 權限等級：和伺服器 perm.js 的 LEVEL 一致（改一邊要改另一邊） */
const ROLES = {staff:'一般成員', lead:'主管', manager:'經理'};
const LEVEL = {staff:1, lead:2, manager:3};
const myLevel = () => LEVEL[(members().find(m => m.id === (APP.me || {}).mid) || {}).role] || 1;

/* 選單：[文字, 網址, 只給管理者] */
const NAV = [
  ['首頁', '#/'],
  ['公告', '#/news'],
  ['成員與設定', '#/admin', true],
];
const PAGES = {};   // pages.js、admin.js 會把自己的頁面加進來

const route = () => { const [name = '', ...args] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent); return {name, args}; };
function render() {
  const main = $('#main');
  if (!APP.me) { main.innerHTML = loginHTML(APP.pub); $('#gnav').innerHTML = ''; $('#who').hidden = true; return; }
  const r = route(), page = PAGES[r.name] || PAGES[''];
  /* 正在打字的欄位：重畫後把焦點和游標放回去（別人存檔推過來時不會打斷） */
  const a = document.activeElement, keep = a && a.name && main.contains(a) ? {name:a.name, s:a.selectionStart, e:a.selectionEnd} : null;
  main.innerHTML = page.html(...r.args);
  if (keep) { const el = main.querySelector(`[name="${keep.name}"]`); if (el) { el.focus(); try { el.setSelectionRange(keep.s, keep.e); } catch {} } }
  document.title = `${page.title ? page.title + '｜' : ''}${APP.pub.name}${APP.pub.env === 'test' ? '【測試】' : ''}`;
  $('#gnav').innerHTML = NAV.filter(n => !n[2] || isAdmin()).map(([t, h]) => `<a href="${h}" class="${h === '#/' + r.name || (h === '#/' && !r.name) ? 'on' : ''}">${esc(t)}</a>`).join('');
  const w = $('#who'); w.hidden = false; w.textContent = APP.me.name;
}
addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
Object.assign(ACT, {
  userMenu:() => openModal(esc(APP.me.name), `<p class="muted">${isAdmin() ? '管理者' : ROLES[(members().find(m => m.id === APP.me.mid) || {}).role] || ''}</p>`,
    `<button class="btn" data-act="logout">登出</button>`),
  logout:async () => { await api('/api/logout', {}); location.hash = '#/'; location.reload(); },
});
