'use strict';
/* =========================================================
   網站伺服器（內部系統骨架，從參考專案抽出；來源版本見 SKELETON.md）
   - 網頁：public/（純 HTML／CSS／JS）
   - 資料：<dataDir>/app.db（SQLite，Node 內建 node:sqlite，不用 npm install）；上傳的檔案在 <dataDir>/blobs
   - 登入：信箱＋密碼，伺服器驗證；登入後用 HttpOnly cookie 記住
     新成員：管理者加入後 7 天內第一次登入時自己設定密碼；忘記密碼：寄驗證碼（mail.json），沒設定寄信時由管理者產生驗證碼
   - 即時同步：/api/events（SSE），任何人存檔都推給看得到的人
   - 權限：perm.js（誰能改什麼）、visible()（誰看得到什麼）
   - 修改紀錄：audit 表，管理者可以還原被刪除或被整份取代的資料
   - 備份：每 6 小時複製資料庫到 <dataDir>/backups（一天一個檔，保留 14 天）
   啟動：正式版 start.bat、測試版 start-test.bat（APP_ENV=production／test）
   ========================================================= */
const http = require('node:http');
const https = require('node:https');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {DatabaseSync} = require('node:sqlite');

/* ---------- 設定：測試版／正式版 ---------- */
const {ROOT, readJsonFile, loadConfig, tlsOptions} = require('./config.js');
let CFG;
try { CFG = loadConfig(process.env.APP_ENV); } catch (e) { console.error(e.message); process.exit(1); }
const SITE = Object.assign({name:'公司網站', short:'site'}, readJsonFile(path.join(ROOT, 'site.json')) || {});
/* 正式版只能從正式資料夾（deployDir）啟動 */
if (CFG.env === 'production' && CFG.deployDir) {
  const real = p => { try { return fs.realpathSync.native(path.resolve(p)).toLowerCase(); } catch { return path.resolve(p).toLowerCase(); } };
  if (real(CFG.deployDir) !== real(ROOT)) {
    console.error(`這裡（${ROOT}）不是正式資料夾，不能啟動正式版。\n請打開正式資料夾 ${CFG.deployDir}，雙擊裡面的 start.bat。\n（搬到新伺服器時，在 config.local.json 寫 "deployDir": "."）`);
    process.exit(1);
  }
}
/* 測試版絕對不能用到正式資料 */
if (CFG.env === 'test') {
  const prod = readJsonFile(path.join(ROOT, 'config.production.json')) || {};
  const prodData = new Set([path.resolve(ROOT, 'data'), path.resolve(path.resolve(ROOT, prod.deployDir || '.'), prod.dataDir || 'data')].map(p => p.toLowerCase()));
  if (prodData.has(CFG.dataDir.toLowerCase())) { console.error(`測試版不能使用正式資料的資料夾（${CFG.dataDir}），請改 config.test.json 的 dataDir`); process.exit(1); }
}
const PORT = CFG.port, HOST = CFG.host, DATA = CFG.dataDir;
const PUBLIC = path.join(ROOT, 'public'), BLOBS = path.join(DATA, 'blobs'), BACKUPS = path.join(DATA, 'backups');
const DAY = 86400000, SESSION_DAYS = 180, FAIL_MAX = 10, MAX_JSON = 20 * 1024 * 1024, MAX_FILE = 50 * 1024 * 1024;
for (const d of [DATA, BLOBS, BACKUPS]) fs.mkdirSync(d, {recursive:true});

/* ---------- 資料庫：一份文件一列（路徑像「集合/代號」），全部放記憶體，寫入時同步存檔 ---------- */
const db = new DatabaseSync(path.join(DATA, 'app.db'));
db.exec(`PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;
  CREATE TABLE IF NOT EXISTS docs (path TEXT PRIMARY KEY, data TEXT NOT NULL, at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS blobs (id TEXT PRIMARY KEY, type TEXT, size INTEGER, by TEXT, at INTEGER);
  CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, mid TEXT NOT NULL, email TEXT, gen INTEGER, exp INTEGER, at INTEGER);
  CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, mid TEXT, name TEXT, op TEXT, path TEXT, keys TEXT, patch TEXT, before TEXT);
  CREATE INDEX IF NOT EXISTS audit_at ON audit (at);`);
const Q = {
  put:db.prepare('INSERT INTO docs (path, data, at) VALUES (?, ?, ?) ON CONFLICT(path) DO UPDATE SET data = excluded.data, at = excluded.at'),
  del:db.prepare('DELETE FROM docs WHERE path = ?'),
  blobPut:db.prepare('INSERT INTO blobs (id, type, size, by, at) VALUES (?, ?, ?, ?, ?)'),
  blobGet:db.prepare('SELECT * FROM blobs WHERE id = ?'),
  blobDel:db.prepare('DELETE FROM blobs WHERE id = ?'),
  sesPut:db.prepare('INSERT INTO sessions (token, mid, email, gen, exp, at) VALUES (?, ?, ?, ?, ?, ?)'),
  sesGet:db.prepare('SELECT * FROM sessions WHERE token = ?'),
  sesDel:db.prepare('DELETE FROM sessions WHERE token = ?'),
  sesDelMid:db.prepare('DELETE FROM sessions WHERE mid = ?'),
  sesOld:db.prepare('DELETE FROM sessions WHERE exp < ?'),
  auditAdd:db.prepare('INSERT INTO audit (at, mid, name, op, path, keys, patch, before) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'),
  auditLast:db.prepare('SELECT * FROM audit WHERE mid = ? AND path = ? ORDER BY id DESC LIMIT 1'),
  auditBump:db.prepare('UPDATE audit SET at = ?, keys = ?, patch = ? WHERE id = ?'),
  auditList:db.prepare('SELECT id, at, mid, name, op, path, keys, (before IS NOT NULL) AS hasBefore FROM audit WHERE id < ? ORDER BY id DESC LIMIT ?'),
  auditGet:db.prepare('SELECT * FROM audit WHERE id = ?'),
  auditOld:db.prepare('DELETE FROM audit WHERE at < ?'),
};
const docs = new Map();
for (const row of db.prepare('SELECT path, data FROM docs').all()) { try { docs.set(row.path, JSON.parse(row.data)); } catch {} }

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const clone = o => o == null ? o : JSON.parse(JSON.stringify(o));
/* 這三個名稱會改到物件本身的行為，不能當欄位名稱 */
const BAD_KEY = new Set(['__proto__', 'constructor', 'prototype']);
function stripBadKeys(v) {
  if (Array.isArray(v)) { v.forEach(stripBadKeys); return v; }
  if (isObj(v)) for (const k of Object.keys(v)) { if (BAD_KEY.has(k)) delete v[k]; else stripBadKeys(v[k]); }
  return v;
}
function deepMerge(target, src) {
  const out = isObj(target) ? {...target} : {};
  for (const k of Object.keys(src || {})) {
    if (BAD_KEY.has(k)) continue;
    const v = src[k];
    out[k] = (isObj(v) && isObj(out[k])) ? deepMerge(out[k], v) : (isObj(v) ? deepMerge({}, v) : clone(v));
  }
  return out;
}
function writeDoc(p, data) {
  if (data == null) { docs.delete(p); Q.del.run(p); }
  else { docs.set(p, data); Q.put.run(p, JSON.stringify(data), Date.now()); }
  broadcast(p);
}

/* ---------- 成員與密碼 ---------- */
const normEmail = s => String(s || '').trim().toLowerCase();
const validEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const randHex = n => crypto.randomBytes(n).toString('hex');
const sha256 = s => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
/* 部署和換回舊版用的金鑰：每次啟動換一個，寫在資料夾裡（網頁讀不到），只有這台電腦的 deploy／rollback 拿得到 */
const MAINT_TOKEN = randHex(24);
try { fs.writeFileSync(path.join(DATA, '.maint-token'), MAINT_TOKEN); } catch (e) { console.error('寫不進 .maint-token：' + e.message); }
/* 比對雜湊：不管哪裡不一樣，花的時間都相同 */
const sameHash = (a, b) => { const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || '')); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const pwHash = (pw, salt) => new Promise((res, rej) => crypto.pbkdf2(String(pw), String(salt), 150000, 32, 'sha256', (e, k) => e ? rej(e) : res(k.toString('hex'))));
/* 密碼規則（和網頁上的提示相同） */
function pwProblem(pw) {
  pw = String(pw || '');
  if (pw.length < 8) return '密碼至少要 8 個字';
  if (!/[A-Z]/.test(pw)) return '密碼要有大寫英文字母';
  if (!/[a-z]/.test(pw)) return '密碼要有小寫英文字母';
  if (!/[^A-Za-z0-9]/.test(pw)) return '密碼要有符號（例如 ! @ # $ %）';
  return '';
}
const INVITE_DAYS = 7, RESET_MIN = 30, RESET_TRIES = 5, RESET_GAP = 60000;
const memberList = () => { const d = docs.get('config/members'); return d && Array.isArray(d.list) ? d.list : []; };
const activeMembers = () => memberList().filter(m => m && m.active !== false);
const memberById = id => activeMembers().find(m => m.id === id) || null;
const memberByEmail = email => activeMembers().find(m => normEmail(m.email) === email) || null;
const perms = require('./perm')({getDoc:p => docs.get(p) || null, memberList});
const authOf = mid => docs.get('auth/' + mid) || null;
const recentFails = a => (a && Array.isArray(a.fails) ? a.fails : []).filter(t => Date.now() - t < DAY);
const needsSetup = () => memberList().length === 0;
function addFail(mid) { const a = authOf(mid) || {}; writeDoc('auth/' + mid, {...a, fails:[...recentFails(a), Date.now()].slice(-20), updatedAt:Date.now()}); }
const NO_RESET = {rc:null, rcSalt:null, rcExp:null, rcTries:0, rqAt:null};
const newResetCode = () => ({code:String(crypto.randomInt(0, 100000000)).padStart(8, '0'), rcSalt:randHex(12)});
/* newGen：忘記密碼重設時換一代，其他裝置的登入全部失效 */
async function setPassword(mid, pw, newGen) {
  const salt = randHex(16), old = authOf(mid) || {};
  const doc = {...old, ...NO_RESET, salt, pw:await pwHash(pw, salt), inviteExp:null, fails:[], gen:(old.gen || 0) + (newGen ? 1 : 0), pwAt:Date.now(), updatedAt:Date.now()};
  writeDoc('auth/' + mid, doc);
  if (newGen) { Q.sesDelMid.run(mid); kick(mid); }
  return doc;
}
/* 開放第一次登入：清掉舊密碼，INVITE_DAYS 天內登入時自己設定新密碼 */
function openInvite(mid) {
  const old = authOf(mid) || {};
  const doc = {...old, ...NO_RESET, inviteExp:Date.now() + INVITE_DAYS * DAY, fails:[], updatedAt:Date.now()};
  if (old.pw) { doc.pw = null; doc.salt = null; doc.gen = (old.gen || 0) + 1; Q.sesDelMid.run(mid); kick(mid); }
  writeDoc('auth/' + mid, doc);
  return doc.inviteExp;
}
const inviteUntil = mid => { const a = authOf(mid); return a ? a.inviteExp || 0 : 0; };
function acctState(mid) { const a = authOf(mid); if (a && a.pw) return 'pw'; return inviteUntil(mid) > Date.now() ? 'new' : 'expired'; }
/* 給管理者看的帳號狀態：不含雜湊、鹽、驗證碼 */
const authPublic = a => a ? {pw:a.pw ? 1 : null, inviteExp:a.inviteExp || null, fails:recentFails(a), gen:a.gen || 0, pwAt:a.pwAt || null, rcAt:a.rcAt || null, rcExp:a.rc ? a.rcExp || null : null, rqAt:a.rqAt || null} : null;
const maskEmail = e => { const [u, d] = String(e).split('@'); return (u.length <= 2 ? u[0] + '*' : u.slice(0, 2) + '*'.repeat(Math.min(6, u.length - 2))) + '@' + d; };
const fmtTime = t => new Date(t).toLocaleString('zh-TW', {hour12:false});

/* ---------- 寄信（SMTP，不用套件）：設定檔 mail.json（測試版 mail.test.json，沒有就不寄），改完不用重開 ---------- */
function mailCfg() { try { const c = JSON.parse(fs.readFileSync(CFG.mailFile, 'utf8')); return c && c.host && c.enabled !== false ? c : null; } catch { return null; } }
const b64 = s => Buffer.from(String(s), 'utf8').toString('base64');
const encWord = s => /^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${b64(s)}?=`;
function addrOf(s) { const m = /<([^>]+)>/.exec(String(s || '')); return (m ? m[1] : String(s || '')).trim(); }
function fromHeader(s) { const m = /^\s*(.*?)\s*<([^>]+)>\s*$/.exec(String(s || '')); return m && m[1] ? `${encWord(m[1].replace(/^"|"$/g, ''))} <${m[2]}>` : `<${addrOf(s)}>`; }
function smtpSend(cfg, to, subject, text) {
  const net = require('node:net'), tls = require('node:tls');
  const port = +cfg.port || (cfg.secure ? 465 : 587), tlsOpt = {servername:cfg.host, rejectUnauthorized:cfg.rejectUnauthorized !== false};
  const from = cfg.from || cfg.user, domain = (addrOf(from).split('@')[1] || 'localhost').toLowerCase();
  const helo = cfg.helo || `${require('node:os').hostname().toLowerCase().replace(/[^a-z0-9-]/g, '') || 'server'}.${domain}`;
  const body = b64(text.replace(/\r?\n/g, '\r\n')).replace(/.{76}/g, '$&\r\n');
  const msg = [`From: ${fromHeader(from)}`, `To: <${to}>`, `Subject: ${encWord(subject)}`, `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`,
    `Message-ID: <${Date.now().toString(36)}.${randHex(8)}@${domain}>`, 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', body].join('\r\n');
  return new Promise((resolve, reject) => {
    let sock = cfg.secure ? tls.connect({host:cfg.host, port, ...tlsOpt}) : net.connect({host:cfg.host, port});
    let buf = '', waiter = null, finished = false;
    const timer = setTimeout(() => finish(new Error('郵件伺服器回應太久（超過 2 分鐘），請稍後再試')), 120000);
    function finish(e, ok) { if (finished) return; finished = true; clearTimeout(timer); try { sock.destroy(); } catch {} e ? reject(e) : resolve(ok); }
    function check() {
      if (!waiter) return;
      const lines = buf.split('\r\n');
      for (let i = 0; i < lines.length - 1; i++) if (/^\d{3}(?: |$)/.test(lines[i])) { const resp = lines.slice(0, i + 1).join('\n'); buf = lines.slice(i + 1).join('\r\n'); const w = waiter; waiter = null; return w(resp); }
    }
    const onData = d => { buf += d.toString('utf8'); check(); };
    const bind = s => { s.on('data', onData); s.on('error', e => finish(new Error('郵件伺服器連線錯誤：' + e.message))); };
    const cmd = async (line, ok) => {
      if (line != null) sock.write(line + '\r\n');
      const resp = await new Promise(r => { waiter = r; check(); });
      if (!ok.includes(+resp.slice(0, 3))) throw new Error('郵件伺服器拒絕：' + resp.split('\n').pop());
      return resp;
    };
    bind(sock);
    (async () => {
      await cmd(null, [220]);
      let ehlo = await cmd('EHLO ' + helo, [250]);
      if (!cfg.secure && /STARTTLS/i.test(ehlo) && cfg.starttls !== false) {
        await cmd('STARTTLS', [220]);
        sock.removeListener('data', onData);
        sock = tls.connect({socket:sock, ...tlsOpt});
        await new Promise((r, j) => { sock.once('secureConnect', r); sock.once('error', j); });
        bind(sock);
        ehlo = await cmd('EHLO ' + helo, [250]);
      }
      if (cfg.user && cfg.pass) {
        if (/AUTH[^\n]*PLAIN/i.test(ehlo)) await cmd('AUTH PLAIN ' + Buffer.from(`\0${cfg.user}\0${cfg.pass}`, 'utf8').toString('base64'), [235]);
        else { await cmd('AUTH LOGIN', [334]); await cmd(b64(cfg.user), [334]); await cmd(b64(cfg.pass), [235]); }
      }
      await cmd(`MAIL FROM:<${addrOf(from)}>`, [250]);
      await cmd(`RCPT TO:<${to}>`, [250, 251]);
      await cmd('DATA', [354]);
      const done = (await cmd(msg + '\r\n.', [250])).split('\n').pop();
      console.log(`[寄信] ${fmtTime(Date.now())} → ${to}：${done}`);
      try { await cmd('QUIT', [221]); } catch {}
      finish(null, done);
    })().catch(finish);
  });
}
async function sendMail(to, subject, text) {
  const cfg = mailCfg();
  if (!cfg) throw Object.assign(new Error('伺服器還沒設定寄信（mail.json）'), {nomail:true});
  return smtpSend(cfg, to, subject, text);
}

/* ---------- 登入狀態 ---------- */
/* 同一台電腦的 cookie 不分 port：測試版用不同名字，別的 port 的測試站再加上 port，才不會互相登出 */
const COOKIE = `${SITE.short}_sid` + (CFG.env === 'test' ? '_test_' + PORT : '');
const COOKIE_RE = new RegExp(`(?:^|;\\s*)${COOKIE}=([a-f0-9]{64})`);
const cookieOf = req => { const m = COOKIE_RE.exec(req.headers.cookie || ''); return m ? m[1] : ''; };
function userOf(req) {
  const tok = cookieOf(req); if (!tok) return null;
  const s = Q.sesGet.get(tok); if (!s) return null;
  if (s.exp < Date.now()) { Q.sesDel.run(tok); return null; }
  const m = memberById(s.mid), a = authOf(s.mid);
  if (!m || normEmail(m.email) !== s.email || !a || (a.gen || 0) !== s.gen) return null;
  return {tok, mid:m.id, email:s.email, gen:s.gen, admin:!!m.admin, name:m.name};
}
function startSession(res, req, m, gen) {
  const tok = randHex(32), exp = Date.now() + SESSION_DAYS * DAY;
  Q.sesPut.run(tok, m.id, normEmail(m.email), gen || 0, exp, Date.now());
  const secure = req.socket.encrypted || (CFG.trustProxy && req.headers['x-forwarded-proto'] === 'https') ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${COOKIE}=${tok}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${secure}`);
  return {mid:m.id, name:m.name};
}
/* 登入頻率限制：同一個 IP 10 分鐘內最多 30 次 */
const tries = new Map();
function ipOf(req) {
  if (CFG.trustProxy) { const f = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim(); if (f) return f; }
  return req.socket.remoteAddress || '';
}
function tooMany(req) {
  const ip = ipOf(req), now = Date.now(), list = (tries.get(ip) || []).filter(t => now - t < 600000);
  list.push(now); tries.set(ip, list);
  return list.length > 30;
}
setInterval(() => { const now = Date.now(); for (const [ip, list] of tries) if (!list.some(t => now - t < 600000)) tries.delete(ip); }, 600000).unref();

/* ---------- 即時同步（SSE） ---------- */
const clients = new Set();
function sseSend(c, event, obj) { try { c.res.write((event ? `event: ${event}\n` : '') + `data: ${JSON.stringify(obj)}\n\n`); } catch {} }
/* 誰看得到什麼：回傳 null＝不傳給這個人。新的資料種類有「只給某些人看」時加在這裡 */
function visible(p, data, who) {
  if (p.startsWith('auth/')) return who.admin ? {path:p, data:authPublic(data)} : null;
  /* 成員名單：一般成員只收到自己的信箱 */
  if (p === 'config/members' && data && !who.admin) return {path:p, data:{...data, list:(Array.isArray(data.list) ? data.list : []).map(m => m && m.id !== who.mid ? {...m, email:''} : m)}};
  const v = perms.canSee(who, p, data);
  return v ? {path:p, data:data == null ? null : data} : null;
}
function broadcast(p) {
  const data = docs.get(p);
  for (const c of clients) { const v = visible(p, data, c); if (v) sseSend(c, '', v); }
  if (p === 'config/members') recheckClients();
}
/* 成員被停用、刪除、改成非管理者：已連線的畫面也要跟著更新權限 */
function recheckClients() {
  for (const c of clients) {
    const m = memberById(c.mid);
    if (!m || normEmail(m.email) !== c.email) { sseSend(c, 'bye', {}); c.res.end(); clients.delete(c); continue; }
    if (!!m.admin !== c.admin) { c.admin = !!m.admin; sseSend(c, 'resync', {}); }
  }
}
function kick(mid) { for (const c of clients) if (c.mid === mid) { sseSend(c, 'bye', {}); c.res.end(); clients.delete(c); } }
setInterval(() => { for (const c of clients) { try { c.res.write(': ping\n\n'); } catch {} } }, 25000).unref();

/* ---------- 寫入權限 ---------- */
const PATH_RE = /^[A-Za-z0-9_-]{1,64}(\/[A-Za-z0-9_.-]{1,128})+$/;
function canWrite(u, p, b = {}) {
  if (!PATH_RE.test(p) || p.split('/').length % 2) return '路徑不正確';
  if (p.startsWith('auth/')) return '不能直接修改登入資料';
  if (p === 'config/members') {
    if (!u.admin) return '只有管理者可以修改';
    if (b.op === 'delete') return '成員名單不能刪除';
    const next = b.op === 'set' ? b.data : deepMerge(docs.get(p), isObj(b.data) ? b.data : {});
    const list = (next && Array.isArray(next.list) ? next.list : []).filter(m => m && m.active !== false);
    if (!list.some(m => m.admin && validEmail(normEmail(m.email)))) return '至少要留一位有信箱、啟用中的管理者';
    const mails = list.map(m => normEmail(m.email)).filter(Boolean);
    if (new Set(mails).size !== mails.length) return '有兩位成員用同一個信箱，請修改後再儲存';
    return '';
  }
  if (p.startsWith('config/')) return u.admin ? '' : '只有管理者可以修改';
  return perms.check(u, p, b.op, b.data);
}

/* ---------- 修改紀錄：同一人連續改同一份 2 分鐘內併成一筆；刪除和整份取代時存原本的內容，可以還原 ---------- */
const AUDIT_DAYS = 730;
function audit(u, p, op, data, before) {
  try {
    const now = Date.now(), keys = op === 'delete' ? '' : Object.keys(data || {}).filter(k => k !== 'updatedAt').join(',');
    const patch = op === 'delete' ? null : JSON.stringify(data).slice(0, 20000);
    const last = op === 'update' ? Q.auditLast.get(u.mid, p) : null;
    if (last && last.op === 'update' && now - last.at < 120000) {
      Q.auditBump.run(now, [...new Set([...(last.keys || '').split(','), ...keys.split(',')].filter(Boolean))].join(','), patch, last.id);
    } else Q.auditAdd.run(now, u.mid, u.name || '', op === 'set' && !before ? 'create' : op, p, keys, patch, ['delete', 'set', 'restore'].includes(op) && before ? JSON.stringify(before) : null);
  } catch (e) { console.error('寫入修改紀錄失敗：', e.message); }
}

/* ---------- 回應、靜態檔案 ---------- */
function send(res, status, obj) { res.writeHead(status, {'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store'}); res.end(JSON.stringify(obj)); }
const fail = (res, status, code, err) => send(res, status, {code, err});
function readBody(req, max) {
  const big = () => Object.assign(new Error('too large'), {status:413});
  if (+req.headers['content-length'] > max) { req.resume(); return Promise.reject(big()); }
  return new Promise((resolve, reject) => {
    const chunks = []; let n = 0;
    req.on('data', c => { n += c.length; if (n <= max) chunks.push(c); });
    req.on('end', () => n > max ? reject(big()) : resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}
async function readJson(req) { const b = await readBody(req, MAX_JSON); try { return JSON.parse(b.toString('utf8') || '{}'); } catch { throw Object.assign(new Error('bad json'), {status:400}); } }
const TYPES = {'.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json',
  '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.gif':'image/gif', '.svg':'image/svg+xml', '.webp':'image/webp', '.ico':'image/x-icon', '.pdf':'application/pdf'};
function serveStatic(req, res, urlPath) {
  let rel; try { rel = decodeURIComponent(urlPath); } catch { res.writeHead(400); return res.end(); }
  if (rel === '/' || rel === '') rel = '/index.html';
  const file = path.resolve(PUBLIC, '.' + rel);
  if (!file.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end(); }
  fs.stat(file, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404, {'Content-Type':'text/plain; charset=utf-8'}); return res.end('找不到這個頁面'); }
    /* 網頁、樣式、程式每次都問伺服器有沒有新版；vendor 裡的套件檔名有版本號，可以快取 */
    const base = path.basename(file), vendor = file.includes(path.sep + 'vendor' + path.sep);
    const fresh = /\.(html|css|js)$/.test(file) && !vendor || base === 'manifest.json';
    res.writeHead(200, {'Content-Type':base === 'manifest.json' ? 'application/manifest+json' : TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Content-Length':st.size, 'Cache-Control':fresh ? 'no-cache' : 'public, max-age=3600'});
    fs.createReadStream(file).pipe(res);
  });
}

/* ---------- API ---------- */
const meInfo = u => ({server:SITE.short, name:SITE.name, env:CFG.env, me:u ? {mid:u.mid, name:u.name, admin:u.admin} : null, setup:needsSetup(), mail:!!mailCfg(), inviteDays:INVITE_DAYS});
const needUser = (res, u) => (u ? false : (fail(res, 401, 'unauth', '請重新登入'), true));
const needAdmin = (res, u, what) => (needUser(res, u) ? true : u.admin ? false : (fail(res, 403, 'permission_denied', `只有管理者可以${what}`), true));
const fromLocal = req => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress || '');
const NOMEMBER = '這個帳號還不是成員，請管理者在「成員與設定」加入你的信箱。';

const routes = {
  'GET /api/me': (req, res, u) => send(res, 200, meInfo(u)),

  /* 登入頁輸入信箱後先查帳號狀態：新帳號直接切到「設定密碼」 */
  'POST /api/check': async (req, res) => {
    if (tooMany(req)) return fail(res, 429, 'rate', '嘗試太多次，請 10 分鐘後再試。');
    const email = normEmail((await readJson(req)).email);
    if (!validEmail(email)) return fail(res, 400, 'email', '請輸入正確的信箱');
    const m = memberByEmail(email); if (!m) return fail(res, 404, 'nomember', NOMEMBER);
    send(res, 200, {state:acctState(m.id), name:m.name, until:inviteUntil(m.id) || null});
  },
  'POST /api/login': async (req, res) => {
    if (tooMany(req)) return fail(res, 429, 'rate', '嘗試太多次，請 10 分鐘後再試。');
    const b = await readJson(req), email = normEmail(b.email), pw = String(b.pw || '');
    const m = memberByEmail(email); if (!m) return fail(res, 404, 'nomember', NOMEMBER);
    const st = acctState(m.id), a = authOf(m.id);
    if (st === 'new') return send(res, 200, {step:'set', name:m.name});
    if (st === 'expired') return fail(res, 410, 'expired', `帳號開放期限（建立後 ${INVITE_DAYS} 天內第一次登入）已過，請管理者重新開放。`);
    if (!pw) return fail(res, 400, 'nopw', '請輸入密碼');
    if (recentFails(a).length >= FAIL_MAX) return fail(res, 423, 'locked', '輸錯太多次，已暫停登入。請按「忘記密碼」重設，或請管理者協助。');
    if (!sameHash(await pwHash(pw, a.salt), a.pw)) { addFail(m.id); return fail(res, 401, 'badpw', '密碼不對，請再試一次。'); }
    if (recentFails(a).length) writeDoc('auth/' + m.id, {...a, fails:[]});
    send(res, 200, {ok:true, ...startSession(res, req, m, a.gen)});
  },
  /* 新帳號第一次登入：在開放期限內自己設定密碼 */
  'POST /api/setpw': async (req, res) => {
    if (tooMany(req)) return fail(res, 429, 'rate', '嘗試太多次，請 10 分鐘後再試。');
    const b = await readJson(req), m = memberByEmail(normEmail(b.email));
    if (!m) return fail(res, 404, 'nomember', NOMEMBER);
    const st = acctState(m.id);
    if (st === 'pw') return fail(res, 409, 'haspw', '這個帳號已經設定過密碼，請直接登入。');
    if (st === 'expired') return fail(res, 410, 'expired', '帳號開放期限已過，請管理者重新開放。');
    const bad = pwProblem(b.pw); if (bad) return fail(res, 400, 'weak', bad);
    const doc = await setPassword(m.id, b.pw);
    send(res, 200, {ok:true, ...startSession(res, req, m, doc.gen)});
  },
  /* 忘記密碼：有寄信設定就寄驗證碼給本人；沒有或寄不出去，就等管理者確認是本人後產生驗證碼 */
  'POST /api/forgot': async (req, res) => {
    if (tooMany(req)) return fail(res, 429, 'rate', '嘗試太多次，請 10 分鐘後再試。');
    const m = memberByEmail(normEmail((await readJson(req)).email)); if (!m) return fail(res, 404, 'nomember', NOMEMBER);
    if (acctState(m.id) !== 'pw') return send(res, 200, {step:'set', name:m.name});
    const a = authOf(m.id), last = Math.max(a.rcAt || 0, a.rqAt || 0);
    if (Date.now() - last < RESET_GAP) return fail(res, 429, 'wait', '剛剛已經送出，請 1 分鐘後再試。');
    if (mailCfg()) {
      const {code, rcSalt} = newResetCode();
      try {
        await sendMail(m.email, `${SITE.name} 重設密碼驗證碼`, `${m.name} 您好：\n\n您的重設密碼驗證碼是：\n\n    ${code}\n\n請在 ${RESET_MIN} 分鐘內回到登入頁輸入。如果不是您本人申請，請忽略這封信並告知管理者。\n\n（系統自動寄出，請勿回覆）`);
        writeDoc('auth/' + m.id, {...a, rc:sha256(rcSalt + code), rcSalt, rcExp:Date.now() + RESET_MIN * 60000, rcTries:0, rcAt:Date.now(), rqAt:null, updatedAt:Date.now()});
        return send(res, 200, {ok:true, mode:'mail', to:maskEmail(m.email), min:RESET_MIN});
      } catch (e) { console.error('寄信失敗，改由管理者轉交驗證碼：', e.message); }
    }
    writeDoc('auth/' + m.id, {...a, rqAt:Date.now(), updatedAt:Date.now()});
    console.log(`[忘記密碼] ${fmtTime(Date.now())} ${m.name} 申請重設，等管理者處理`);
    send(res, 200, {ok:true, mode:'admin', min:RESET_MIN});
  },
  'POST /api/reset': async (req, res) => {
    if (tooMany(req)) return fail(res, 429, 'rate', '嘗試太多次，請 10 分鐘後再試。');
    const b = await readJson(req), m = memberByEmail(normEmail(b.email)); if (!m) return fail(res, 404, 'nomember', NOMEMBER);
    const a = authOf(m.id), code = String(b.code || '').replace(/\D/g, '');
    if (!a || !a.rc || !(a.rcExp > Date.now())) return fail(res, 410, 'nocode', '驗證碼已過期或已使用，請重新申請。');
    if ((a.rcTries || 0) >= RESET_TRIES) return fail(res, 423, 'locked', '驗證碼輸錯太多次，請重新申請。');
    const bad = pwProblem(b.pw); if (bad) return fail(res, 400, 'weak', bad);
    if (code.length !== 8 || !sameHash(sha256(a.rcSalt + code), a.rc)) {
      const t = (a.rcTries || 0) + 1;
      writeDoc('auth/' + m.id, {...a, rcTries:t, ...(t >= RESET_TRIES ? {rc:null, rcExp:null} : {})});
      return fail(res, 401, 'badcode', t >= RESET_TRIES ? '驗證碼輸錯太多次，請重新申請。' : `驗證碼不對，還可以再試 ${RESET_TRIES - t} 次。`);
    }
    const doc = await setPassword(m.id, b.pw, true);
    send(res, 200, {ok:true, ...startSession(res, req, m, doc.gen)});
  },
  /* 第一次使用：建立第一位管理者（只有還沒有任何成員時可以用） */
  'POST /api/setup': async (req, res) => {
    if (!needsSetup()) return fail(res, 409, 'done', '已經建立過管理者，請直接登入。');
    const b = await readJson(req), name = String(b.name || '').trim().slice(0, 60), email = normEmail(b.email);
    const bad = !name ? '請輸入姓名' : !validEmail(email) ? '請輸入正確的信箱' : pwProblem(b.pw); if (bad) return fail(res, 400, 'bad', bad);
    const m = {id:'m' + Date.now().toString(36) + randHex(3), name, email, dept:'', role:'staff', admin:true, active:true};
    writeDoc('config/members', {list:[m], updatedAt:Date.now()});
    const doc = await setPassword(m.id, b.pw);
    send(res, 200, {ok:true, ...startSession(res, req, m, doc.gen)});
  },
  'POST /api/logout': (req, res) => {
    const tok = cookieOf(req); if (tok) Q.sesDel.run(tok);
    res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
    send(res, 200, {ok:true});
  },

  /* 管理者：重新開放第一次登入（重設密碼）、產生驗證碼、刪除成員、寄測試信、修改紀錄、還原 */
  'POST /api/admin/invite': async (req, res, u) => {
    if (needAdmin(res, u, '重設密碼')) return;
    const m = memberById(String((await readJson(req)).mid || '')); if (!m) return fail(res, 404, 'nomember', '找不到這位成員');
    if (m.id === u.mid) return fail(res, 400, 'self', '不能重設自己的密碼，請用「忘記密碼」');
    audit(u, 'auth/' + m.id, 'update', {reopenedFor:m.name}, null);
    send(res, 200, {until:openInvite(m.id)});
  },
  'POST /api/admin/rcode': async (req, res, u) => {
    if (needAdmin(res, u, '產生驗證碼')) return;
    const m = memberById(String((await readJson(req)).mid || '')); if (!m) return fail(res, 404, 'nomember', '找不到這位成員');
    if (m.id === u.mid) return fail(res, 400, 'self', '不能幫自己產生驗證碼，請另一位管理者協助');
    if (acctState(m.id) !== 'pw') return fail(res, 409, 'new', `${m.name} 還沒設定過密碼，請他直接用信箱登入。`);
    const {code, rcSalt} = newResetCode(), a = authOf(m.id);
    writeDoc('auth/' + m.id, {...a, rc:sha256(rcSalt + code), rcSalt, rcExp:Date.now() + RESET_MIN * 60000, rcTries:0, rcAt:Date.now(), rqAt:null, updatedAt:Date.now()});
    audit(u, 'auth/' + m.id, 'update', {resetCodeFor:m.name}, null);
    send(res, 200, {code, min:RESET_MIN, name:m.name});
  },
  'POST /api/admin/delmember': async (req, res, u) => {
    if (needAdmin(res, u, '刪除成員')) return;
    const id = String((await readJson(req)).mid || ''), list = memberList(), m = list.find(x => x && x.id === id);
    if (!m) return fail(res, 404, 'nomember', '找不到這位成員');
    if (m.id === u.mid) return fail(res, 400, 'self', '不能刪除自己，請另一位管理者協助');
    const rest = list.filter(x => x !== m);
    if (!rest.some(x => x && x.admin && x.active !== false && validEmail(normEmail(x.email)))) return fail(res, 409, 'lastadmin', '至少要留一位有信箱、啟用中的管理者');
    writeDoc('config/members', {...docs.get('config/members'), list:rest, updatedAt:Date.now()});
    audit(u, 'config/members', 'update', {removedMember:m.name}, null);
    if (docs.has('auth/' + m.id)) writeDoc('auth/' + m.id, null);
    Q.sesDelMid.run(m.id); kick(m.id);
    send(res, 200, {ok:true, name:m.name});
  },
  'POST /api/admin/mailtest': async (req, res, u) => {
    if (needAdmin(res, u, '寄測試信')) return;
    if (!mailCfg()) return fail(res, 503, 'nomail', '還沒設定 mail.json');
    try { send(res, 200, {ok:true, to:u.email, reply:await sendMail(u.email, `${SITE.name} 測試信`, `${u.name} 您好：\n\n收到這封信表示寄信設定正確。\n\n（${fmtTime(Date.now())}）`)}); }
    catch (e) { fail(res, 502, 'mailfail', e.message); }
  },
  'GET /api/admin/audit': (req, res, u) => {
    if (needAdmin(res, u, '查看修改紀錄')) return;
    const before = +new URL(req.url, 'http://x').searchParams.get('before') || Number.MAX_SAFE_INTEGER;
    send(res, 200, {rows:Q.auditList.all(before, 200).map(r => ({...r, hasBefore:!!r.hasBefore, exists:docs.has(r.path)}))});
  },
  'POST /api/admin/restore': async (req, res, u) => {
    if (needAdmin(res, u, '還原')) return;
    const row = Q.auditGet.get(+(await readJson(req)).id || 0);
    if (!row || !row.before) return fail(res, 404, 'missing', '這筆紀錄沒有可以還原的內容');
    if (row.path.startsWith('auth/')) return fail(res, 403, 'permission_denied', '這種資料不能還原');
    if (row.op === 'delete' && docs.has(row.path)) return fail(res, 409, 'exists', '這份資料已經存在，不需要還原');
    let data; try { data = JSON.parse(row.before); } catch { return fail(res, 500, 'bad', '紀錄內容損壞，不能還原'); }
    const prior = docs.get(row.path) || null;
    writeDoc(row.path, data); audit(u, row.path, 'restore', {restoredFrom:row.id}, prior);
    send(res, 200, {ok:true, path:row.path});
  },

  /* 資料：一開始拿全部看得到的，之後由 /api/events 推更新 */
  'GET /api/snapshot': (req, res, u) => {
    if (needUser(res, u)) return;
    const out = []; for (const [p, d] of docs) { const v = visible(p, d, u); if (v) out.push([v.path, v.data]); }
    send(res, 200, {docs:out});
  },
  'GET /api/events': (req, res, u) => {
    if (needUser(res, u)) return;
    res.writeHead(200, {'Content-Type':'text/event-stream; charset=utf-8', 'Cache-Control':'no-store', 'Connection':'keep-alive', 'X-Accel-Buffering':'no'});
    res.write('retry: 3000\n\n');
    const c = {res, mid:u.mid, email:u.email, admin:u.admin};
    clients.add(c); sseSend(c, 'hello', {at:Date.now()});
    req.on('close', () => clients.delete(c));
  },
  /* 寫入：set（整份取代）、update（合併，文件要存在）、delete */
  'POST /api/write': async (req, res, u) => {
    if (needUser(res, u)) return;
    const b = await readJson(req), p = String(b.path || ''), op = b.op;
    stripBadKeys(b.data);
    const no = canWrite(u, p, b); if (no) return fail(res, 403, 'permission_denied', no);
    const prior = docs.has(p) ? docs.get(p) : null;
    const before = p === 'config/members' ? new Map(memberList().map(m => [m.id, normEmail(m.email)])) : null;
    if (op === 'set') { if (!isObj(b.data)) return fail(res, 400, 'bad', '資料格式不正確'); writeDoc(p, b.data); }
    else if (op === 'update') {
      if (!docs.has(p)) return fail(res, 404, 'missing', '這份資料不存在');
      if (!isObj(b.data)) return fail(res, 400, 'bad', '資料格式不正確');
      writeDoc(p, deepMerge(docs.get(p), b.data));
    } else if (op === 'delete') writeDoc(p, null);
    else return fail(res, 400, 'bad', '不支援的動作');
    audit(u, p, op, b.data, prior);
    /* 新加入（或改了信箱）的成員：開放 7 天內第一次登入 */
    if (before) for (const m of activeMembers()) {
      if (!m.email || acctState(m.id) === 'pw') continue;
      if (!before.has(m.id) || before.get(m.id) !== normEmail(m.email)) openInvite(m.id);
    }
    send(res, 200, {ok:true, data:docs.get(p) ?? null});
  },
  'POST /api/assets': async (req, res, u) => {
    if (needUser(res, u)) return;
    const buf = await readBody(req, MAX_FILE);
    const id = Date.now().toString(36) + randHex(10), type = (/^[a-z0-9.+-]+\/[a-z0-9.+-]+/i.exec(String(req.headers['content-type'] || '')) || ['application/octet-stream'])[0].toLowerCase().slice(0, 100);
    await fs.promises.writeFile(path.join(BLOBS, id), buf);
    Q.blobPut.run(id, type, buf.length, u.mid, Date.now());
    send(res, 200, {id, url:'/_blob/' + id, sizeBytes:buf.length, contentType:type});
  },

  /* 更新前通知：deploy／rollback 關掉伺服器前呼叫，開著的畫面跳「網站更新中」。只接受本機＋資料夾裡的 .maint-token */
  'POST /api/maint': (req, res) => {
    if (!fromLocal(req) || !sameHash(req.headers['x-maint-token'], MAINT_TOKEN)) return fail(res, 403, 'permission_denied', '只能由伺服器本機呼叫');
    for (const c of clients) sseSend(c, 'maint', {at:Date.now()});
    send(res, 200, {ok:true, clients:clients.size});
  },
};

/* 上傳的檔案：只有圖片和 PDF 在瀏覽器裡直接打開，其他一律下載（不然上傳的 HTML／SVG 會用別人的登入身分執行） */
const BLOB_INLINE = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp', 'application/pdf']);
async function handle(req, res) {
  const url = new URL(req.url, 'http://x'), p = url.pathname;
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  if (p.startsWith('/api/')) {
    /* 只接受自己網頁送出的寫入（瀏覽器跨站送不出自訂標頭） */
    if (req.method !== 'GET' && req.headers['x-app'] !== '1') return fail(res, 403, 'csrf', '請從網站操作');
    const u = userOf(req);
    const del = /^\/api\/assets\/([a-z0-9]{10,40})$/.exec(p);
    if (del && req.method === 'DELETE') {
      if (needUser(res, u)) return;
      const row = Q.blobGet.get(del[1]);
      if (row && row.by !== u.mid && !u.admin) return send(res, 200, {deleted:false});   // 別人上傳的不刪
      if (row) { Q.blobDel.run(del[1]); fs.promises.unlink(path.join(BLOBS, del[1])).catch(() => {}); }
      return send(res, 200, {deleted:!!row});
    }
    const fn = routes[req.method + ' ' + p];
    if (!fn) return fail(res, 404, 'notfound', '沒有這個功能');
    return fn(req, res, u);
  }
  const blob = /^\/_blob\/([a-z0-9]{10,40})$/.exec(p);
  if (blob) {
    if (!userOf(req)) { res.writeHead(401); return res.end(); }
    const row = Q.blobGet.get(blob[1]); if (!row) { res.writeHead(404); return res.end(); }
    const inline = BLOB_INLINE.has(row.type);
    res.writeHead(200, {'Content-Type':inline ? row.type : 'application/octet-stream', 'Content-Length':row.size, 'Cache-Control':'private, max-age=31536000, immutable',
      'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; object-src 'self'; frame-ancestors 'self'", ...(inline ? {} : {'Content-Disposition':'attachment'})});
    return fs.createReadStream(path.join(BLOBS, row.id)).on('error', () => res.end()).pipe(res);
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  serveStatic(req, res, p);
}

/* ---------- 備份：每 6 小時（當天一個檔，先寫暫存檔再換掉），保留 14 天；關伺服器時也備份 ---------- */
function backup() {
  try {
    const d = new Date(), stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const file = path.join(BACKUPS, `app-${stamp}.db`), tmp = file + '.tmp';
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    db.exec(`VACUUM INTO '${tmp.replace(/'/g, "''")}'`);
    fs.renameSync(tmp, file);
    fs.readdirSync(BACKUPS).filter(f => /^app-\d{8}\.db$/.test(f)).sort().slice(0, -14).forEach(f => fs.unlinkSync(path.join(BACKUPS, f)));
    Q.sesOld.run(Date.now());
    Q.auditOld.run(Date.now() - AUDIT_DAYS * DAY);
  } catch (e) { console.error('備份失敗：', e.message); }
}
backup(); setInterval(backup, 6 * 3600000).unref();
for (const sig of ['SIGINT', 'SIGTERM', 'SIGBREAK']) process.on(sig, () => { backup(); try { db.close(); } catch {} process.exit(0); });

/* ---------- 啟動：設定了憑證就用 https，否則 http ---------- */
const onRequest = (req, res) => handle(req, res).catch(e => {
  if (!res.headersSent) fail(res, e.status || 500, 'error', e.status === 413 ? '檔案太大' : '伺服器發生錯誤');
  if (!e.status) console.error(e);
});
let tlsOpts = null, server;
try { tlsOpts = tlsOptions(CFG); server = tlsOpts ? https.createServer(tlsOpts, onRequest) : http.createServer(onRequest); }
catch (e) { console.error(`https 憑證讀不到或對不起來：${e.message}`); process.exit(1); }
server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `埠號 ${PORT} 已經有程式在用（可能伺服器已經開著）` : `伺服器無法啟動：${e.message}`); process.exit(1); });
server.listen(PORT, HOST, () => {
  const scheme = tlsOpts ? 'https' : 'http';
  const nets = HOST === '127.0.0.1' || HOST === 'localhost' ? [] : Object.values(require('node:os').networkInterfaces()).flat().filter(n => n && n.family === 'IPv4' && !n.internal).map(n => n.address);
  console.log(`${SITE.name} ${CFG.label}已啟動（資料在 ${DATA}）`);
  console.log(`  這台電腦： ${scheme}://localhost:${PORT}`);
  nets.forEach(ip => console.log(`  內網：     ${scheme}://${ip}:${PORT}`));
  if (CFG.env === 'test') console.log('  （測試版只開放這台電腦連線，資料和正式版分開）');
});
