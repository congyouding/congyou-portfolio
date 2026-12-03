'use strict';
/* =========================================================
   登入
   - 還沒有任何成員：建立第一位管理者
   - 輸入信箱 → 已設定密碼：輸入密碼；新帳號（管理者加入後 7 天內）：自己設定密碼
   - 忘記密碼：有寄信設定就寄驗證碼；沒有就請管理者確認是本人後產生驗證碼
   ========================================================= */
const PW_HINT = '至少 8 個字，要有大寫、小寫英文和符號';
const LG = {step:'email', email:'', name:'', err:'', note:''};
function loginHTML(pub) {
  const f = (k, label, type = 'text', extra = '') => `<label class="fld"><span>${label}</span><input name="${k}" type="${type}" ${extra}></label>`;
  const err = LG.err ? `<p class="err" role="alert">${esc(LG.err)}</p>` : '';
  const note = LG.note ? `<p class="hint">${esc(LG.note)}</p>` : '';
  let body;
  if (pub.setup) body = `<h1>建立第一位管理者</h1>${err}
    ${f('name', '姓名', 'text', 'autocomplete="name" required')}${f('email', '信箱', 'email', 'autocomplete="email" required')}
    ${f('pw', '密碼', 'password', 'autocomplete="new-password" required')}<p class="hint">${PW_HINT}</p>
    <button class="btn primary" data-act="lgSetup">建立並登入</button>`;
  else if (LG.step === 'email') body = `<h1>登入</h1>${err}${f('email', '信箱', 'email', `autocomplete="email" value="${esc(LG.email)}" required`)}
    <button class="btn primary" data-act="lgNext">下一步</button>`;
  else if (LG.step === 'pw') body = `<h1>${esc(LG.name)}，你好</h1>${err}${f('pw', '密碼', 'password', 'autocomplete="current-password" required')}
    <button class="btn primary" data-act="lgLogin">登入</button>
    <div class="btn-row"><button class="linkbtn" data-act="lgBack">換一個信箱</button><button class="linkbtn" data-act="lgForgot">忘記密碼</button></div>`;
  else if (LG.step === 'set') body = `<h1>設定密碼</h1><p class="hint">${esc(LG.name)}，第一次登入請設定你的密碼。</p>${err}
    ${f('pw', '新密碼', 'password', 'autocomplete="new-password" required')}${f('pw2', '再輸入一次', 'password', 'autocomplete="new-password" required')}<p class="hint">${PW_HINT}</p>
    <button class="btn primary" data-act="lgSetPw">設定並登入</button><button class="linkbtn" data-act="lgBack">換一個信箱</button>`;
  else if (LG.step === 'reset') body = `<h1>重設密碼</h1>${note}${err}
    ${f('code', '8 位數驗證碼', 'text', 'inputmode="numeric" autocomplete="one-time-code" required')}
    ${f('pw', '新密碼', 'password', 'autocomplete="new-password" required')}${f('pw2', '再輸入一次', 'password', 'autocomplete="new-password" required')}<p class="hint">${PW_HINT}</p>
    <button class="btn primary" data-act="lgReset">重設並登入</button><button class="linkbtn" data-act="lgBack">回到登入</button>`;
  else body = `<h1>無法登入</h1>${err}<button class="btn" data-act="lgBack">回到登入</button>`;
  return `<form class="login panel" onsubmit="return false">${body}</form>`;
}
const lgVal = k => { const el = $(`.login [name="${k}"]`); return el ? el.value : ''; };
async function lgTry(fn) {
  LG.err = '';
  try { await fn(); } catch (e) { LG.err = e.message || '發生錯誤，請再試一次'; if (e.code === 'expired') LG.step = 'blocked'; }
  render();
}
const lgDone = () => location.reload();
Object.assign(ACT, {
  lgSetup:() => lgTry(async () => { await api('/api/setup', {name:lgVal('name'), email:lgVal('email'), pw:lgVal('pw')}); lgDone(); }),
  lgNext:() => lgTry(async () => {
    LG.email = lgVal('email').trim();
    const j = await api('/api/check', {email:LG.email});
    LG.name = j.name;
    LG.step = j.state === 'pw' ? 'pw' : j.state === 'new' ? 'set' : 'blocked';
    if (j.state === 'expired') LG.err = '帳號開放期限已過，請管理者重新開放。';
  }),
  lgLogin:() => lgTry(async () => { const j = await api('/api/login', {email:LG.email, pw:lgVal('pw')}); if (j.step === 'set') { LG.step = 'set'; return; } lgDone(); }),
  lgSetPw:() => lgTry(async () => {
    if (lgVal('pw') !== lgVal('pw2')) throw {message:'兩次輸入的密碼不一樣'};
    await api('/api/setpw', {email:LG.email, pw:lgVal('pw')}); lgDone();
  }),
  lgForgot:() => lgTry(async () => {
    const j = await api('/api/forgot', {email:LG.email});
    if (j.step === 'set') { LG.step = 'set'; return; }
    LG.step = 'reset';
    LG.note = j.mode === 'mail' ? `驗證碼已寄到 ${j.to}，請在 ${j.min} 分鐘內輸入。` : `已通知管理者。管理者確認是你本人後，會把驗證碼交給你（${j.min} 分鐘內有效）。`;
  }),
  lgReset:() => lgTry(async () => {
    if (lgVal('pw') !== lgVal('pw2')) throw {message:'兩次輸入的密碼不一樣'};
    await api('/api/reset', {email:LG.email, code:lgVal('code'), pw:lgVal('pw')}); lgDone();
  }),
  lgBack:() => { Object.assign(LG, {step:'email', err:'', note:''}); render(); },
});
/* 在登入表單按 Enter＝按主要按鈕 */
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest && e.target.closest('.login')) { const b = $('.login .btn.primary'); if (b) { e.preventDefault(); b.click(); } } });
