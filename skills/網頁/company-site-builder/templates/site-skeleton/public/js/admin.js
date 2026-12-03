'use strict';
/* =========================================================
   成員與設定（只有管理者）：成員、帳號狀態、重設密碼、忘記密碼的驗證碼、修改紀錄與還原
   成員名單存在 config/members = {list:[{id, name, email, dept, role, admin, active}]}
   帳號狀態（auth/<成員代號>）伺服器只傳摘要給管理者：pw（設定過密碼）、inviteExp、rqAt（申請忘記密碼）
   ========================================================= */
const ADM = {tab:'members', audit:null};
function acctPill(m) {
  const a = DB.get('auth/' + m.id) || {};
  if (a.rqAt) return '<span class="pill warn">申請重設密碼</span>';
  if (a.pw) return '<span class="pill ok">已啟用</span>';
  if (a.inviteExp > Date.now()) return `<span class="pill mute">待第一次登入（${fmtTs(a.inviteExp).slice(5, 10)} 前）</span>`;
  return '<span class="pill bad">開放期限已過</span>';
}
PAGES.admin = {title:'成員與設定', html() {
  if (!isAdmin()) return `${pageHead('成員與設定')}<p class="empty">只有管理者可以看這一頁。</p>`;
  const tabs = `<button class="btn sm ${ADM.tab === 'members' ? 'primary' : ''}" data-act="admTab" data-t="members">成員</button><button class="btn sm ${ADM.tab === 'audit' ? 'primary' : ''}" data-act="admTab" data-t="audit">修改紀錄</button>`;
  if (ADM.tab === 'audit') return `${pageHead('成員與設定', tabs)}${auditHTML()}`;
  const list = (DB.get('config/members') || {}).list || [];
  return `${pageHead('成員與設定', tabs)}
    <section class="panel"><div class="btn-row" style="margin-bottom:var(--s3)"><button class="btn" data-act="memEdit">新增成員</button>${APP.pub.mail ? '<button class="btn ghost sm" data-act="mailTest">寄測試信給自己</button>' : '<span class="muted">還沒設定寄信（mail.json）：忘記密碼改由管理者產生驗證碼</span>'}</div>
    <table class="tbl"><thead><tr><th>姓名</th><th>信箱</th><th>部門</th><th>權限</th><th>帳號</th><th></th></tr></thead><tbody>
    ${list.map(m => `<tr><td>${esc(m.name)}${m.active === false ? ' <span class="pill mute">停用</span>' : ''}</td><td>${esc(m.email)}</td><td>${esc(m.dept || '')}</td>
      <td>${m.admin ? '管理者' : esc(ROLES[m.role] || '一般成員')}</td><td>${m.active === false ? '' : acctPill(m)}</td>
      <td><div class="btn-row"><button class="btn ghost sm" data-act="memEdit" data-id="${esc(m.id)}">修改</button>
        ${m.id !== APP.me.mid && m.active !== false ? `<button class="btn ghost sm" data-act="memInvite" data-id="${esc(m.id)}">重設密碼</button>${(DB.get('auth/' + m.id) || {}).pw ? `<button class="btn ghost sm" data-act="memCode" data-id="${esc(m.id)}">產生驗證碼</button>` : ''}` : ''}</div></td></tr>`).join('')}
    </tbody></table></section>`;
}};
function auditHTML() {
  if (!ADM.audit) { api('/api/admin/audit').then(j => { ADM.audit = j.rows; render(); }).catch(e => toast(e.message, true)); return '<p class="empty">讀取中…</p>'; }
  const OP = {create:'新增', set:'取代', update:'修改', delete:'刪除', restore:'還原'};
  return `<section class="panel"><table class="tbl"><thead><tr><th>時間</th><th>誰</th><th>動作</th><th>資料</th><th>欄位</th><th></th></tr></thead><tbody>
    ${ADM.audit.map(r => `<tr><td class="num">${fmtTs(r.at)}</td><td>${esc(r.name)}</td><td>${OP[r.op] || esc(r.op)}</td><td>${esc(r.path)}</td><td>${esc(r.keys || '')}</td>
      <td>${r.hasBefore && !(r.op === 'delete' && r.exists) ? `<button class="btn ghost sm" data-act="admRestore" data-id="${r.id}">還原</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">還沒有紀錄</td></tr>'}
    </tbody></table></section>`;
}
Object.assign(ACT, {
  admTab:el => { ADM.tab = el.dataset.t; ADM.audit = null; render(); },
  memEdit:el => {
    const id = el.dataset.id || '', m = ((DB.get('config/members') || {}).list || []).find(x => x.id === id) || {active:true, role:'staff'};
    openModal(id ? '修改成員' : '新增成員', `<div class="fgrid">
      <label class="fld"><span>姓名</span><input name="name" value="${esc(m.name || '')}"></label>
      <label class="fld"><span>信箱</span><input name="email" type="email" value="${esc(m.email || '')}"></label>
      <label class="fld"><span>部門</span><input name="dept" value="${esc(m.dept || '')}"></label>
      <label class="fld"><span>權限</span><select name="role">${Object.entries(ROLES).map(([k, t]) => `<option value="${k}" ${m.role === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <label class="chk"><input type="checkbox" name="admin" ${m.admin ? 'checked' : ''}>管理者</label>
      <label class="chk"><input type="checkbox" name="active" ${m.active !== false ? 'checked' : ''}>啟用</label>
      ${id ? '' : '<p class="muted">儲存後，對方 7 天內用這個信箱登入時自己設定密碼。</p>'}`,
      `<button class="btn ghost" data-act="closeModal">取消</button><button class="btn primary" data-act="memSave" data-id="${esc(id)}">儲存</button>`);
  },
  memSave:async el => {
    const v = k => $(`#modal [name="${k}"]`), id = el.dataset.id || 'm' + rid();
    const m = {id, name:v('name').value.trim(), email:v('email').value.trim().toLowerCase(), dept:v('dept').value.trim(), role:v('role').value, admin:v('admin').checked, active:v('active').checked};
    if (!m.name || !m.email) { toast('請填姓名和信箱', true); return; }
    const list = ((DB.get('config/members') || {}).list || []).filter(x => x.id !== id);
    const old = ((DB.get('config/members') || {}).list || []).findIndex(x => x.id === id);
    if (old >= 0) list.splice(old, 0, m); else list.push(m);
    await DB.set('config/members', {list, updatedAt:Date.now()});
    closeModal(); toast('已儲存');
  },
  memInvite:el => openModal('重設密碼', `<p>舊密碼會作廢、所有裝置登出。對方 7 天內用信箱登入時自己設定新密碼。</p>`,
    `<button class="btn ghost" data-act="closeModal">取消</button><button class="btn danger" data-act="memInviteYes" data-id="${esc(el.dataset.id)}">重設</button>`),
  memInviteYes:async el => { await api('/api/admin/invite', {mid:el.dataset.id}).catch(e => { toast(e.message, true); throw e; }); closeModal(); toast('已重設，請通知對方登入'); },
  /* 忘記密碼、沒有寄信設定時：確認是本人後，產生驗證碼當面或電話交給對方 */
  memCode:async el => {
    const j = await api('/api/admin/rcode', {mid:el.dataset.id}).catch(e => { toast(e.message, true); throw e; });
    openModal(`${esc(j.name)} 的驗證碼`, `<p>請確認是本人後再交給對方，${j.min} 分鐘內有效：</p><p style="font-size:32px;font-weight:700;letter-spacing:.2em;text-align:center">${esc(j.code)}</p>`,
      '<button class="btn primary" data-act="closeModal">好</button>');
  },
  mailTest:async () => { const j = await api('/api/admin/mailtest', {}).catch(e => { toast(e.message, true); throw e; }); toast('已寄到 ' + j.to); },
  admRestore:async el => { await api('/api/admin/restore', {id:+el.dataset.id}).catch(e => { toast(e.message, true); throw e; }); ADM.audit = null; toast('已還原'); render(); },
});
