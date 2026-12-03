'use strict';
/* =========================================================
   頁面：首頁、公告（範例模組）
   公告示範一個完整的模組怎麼寫：
   - 資料：news/<代號> = {title, body, by, at}
   - 權限：伺服器 perm.js 的 RULES.news（主管以上可以發、只能改自己的）；網頁端的 canPostNews 只是藏按鈕
   - 空的時候、沒有權限時都有畫面
   新模組照這個樣子寫，寫完更新使用者手冊
   ========================================================= */
const pageHead = (title, actions = '') => `<div class="page-h"><h1>${esc(title)}</h1><div class="btn-row">${actions}</div></div>`;

/* ---------- 首頁：一進來就看到「輪到你的事」 ---------- */
PAGES[''] = {title:'', html() {
  const news = DB.list('news').sort((a, b) => b.at - a.at);
  return `${pageHead(`${APP.me.name}，你好`)}
    <div class="cards">
      <a class="card" href="#/news"><h3>公告</h3><b>${news.length}</b> <span class="muted">則</span></a>
      <div class="card"><h3>[佔位] 待辦</h3><span class="muted">階段 4 做好功能後放「輪到你的事」</span></div>
      <div class="card"><h3>[佔位] 待簽核</h3><span class="muted">同上</span></div>
    </div>
    <section class="panel" style="margin-top:var(--s6)"><h2>最新公告</h2>
      ${news.length ? news.slice(0, 3).map(newsItem).join('') : '<p class="empty">目前沒有公告。</p>'}</section>`;
}};

/* ---------- 公告 ---------- */
/* 和伺服器 perm.js 的 RULES.news 一致（改一邊要改另一邊） */
const canPostNews = () => isAdmin() || myLevel() >= LEVEL.lead;
const canEditNews = n => isAdmin() || (canPostNews() && n.by === APP.me.mid);
function newsItem(n) {
  return `<article class="news-item"><h3>${esc(n.title)}</h3>
    <div class="news-meta"><span>${esc(memberName(n.by) || '已離開的成員')}</span><time>${fmtTs(n.at)}</time>
      ${canEditNews(n) ? `<button class="btn ghost sm" data-act="newsEdit" data-id="${esc(n.id)}">修改</button><button class="btn ghost sm" data-act="newsDel" data-id="${esc(n.id)}">刪除</button>` : ''}</div>
    ${n.body ? `<p>${esc(n.body)}</p>` : ''}</article>`;
}
PAGES.news = {title:'公告', html() {
  const news = DB.list('news').sort((a, b) => b.at - a.at);
  return `${pageHead('公告', canPostNews() ? '<button class="btn primary" data-act="newsEdit">發布公告</button>' : '')}
    <section class="panel">${news.length ? news.map(newsItem).join('') : '<p class="empty">目前沒有公告。</p>'}</section>`;
}};
Object.assign(ACT, {
  newsEdit:el => {
    const id = el.dataset.id || '', n = id ? DB.get('news/' + id) || {} : {};
    openModal(id ? '修改公告' : '發布公告',
      `<label class="fld"><span>標題</span><input name="title" value="${esc(n.title || '')}" maxlength="100"></label>
       <label class="fld"><span>內容</span><textarea name="body">${esc(n.body || '')}</textarea></label>`,
      `<button class="btn ghost" data-act="closeModal">取消</button><button class="btn primary" data-act="newsSave" data-id="${esc(id)}">${id ? '儲存' : '發布'}</button>`);
  },
  newsSave:async el => {
    const title = $('#modal [name="title"]').value.trim(), body = $('#modal [name="body"]').value.trim(), id = el.dataset.id;
    if (!title) { toast('請輸入標題', true); return; }
    if (id) await DB.update('news/' + id, {title, body});
    else await DB.set('news/' + rid(), {title, body, by:APP.me.mid, at:Date.now()});
    closeModal(); toast(id ? '已儲存' : '已發布');
  },
  newsDel:el => openModal('刪除公告', '<p>刪除後，管理者可以在「修改紀錄」還原。</p>',
    `<button class="btn ghost" data-act="closeModal">取消</button><button class="btn danger" data-act="newsDelYes" data-id="${esc(el.dataset.id)}">刪除</button>`),
  newsDelYes:async el => { await DB.del('news/' + el.dataset.id); closeModal(); toast('已刪除'); },
});
