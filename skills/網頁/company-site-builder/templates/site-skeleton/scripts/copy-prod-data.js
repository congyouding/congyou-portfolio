'use strict';
/* =========================================================
   把正式資料複製一份給測試版用（正式資料只讀取，不會被修改）
   - 來源：config.production.json 的 deployDir ＋ dataDir（正式伺服器的資料）
   - 目的：config.test.json 的 dataDir（預設 data-test），原本的測試資料會被整個換掉
   - 複製後清掉登入紀錄和「誰正在看」，大家要在測試版重新登入（帳號密碼和正式版相同）
   用法：關掉測試版後，雙擊 copy-prod-data-to-test.bat（或 node scripts/copy-prod-data.js）
   ========================================================= */
const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');
const {DatabaseSync} = require('node:sqlite');

const ROOT = path.resolve(__dirname, '..');
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return {}; throw new Error(`${f} 格式錯誤：${e.message}`); } };
const prodCfg = readJson(path.join(ROOT, 'config.production.json'));
const testCfg = readJson(path.join(ROOT, 'config.test.json'));
const prodDir = path.resolve(prodCfg.deployDir || ROOT, prodCfg.dataDir || 'data');
const testDir = path.resolve(ROOT, testCfg.dataDir || 'data-test');
const testPort = +(testCfg.port || 8090);

const die = msg => { console.error('\n✕ ' + msg + '\n'); process.exit(1); };
const portBusy = port => new Promise(res => { const s = net.connect(port, '127.0.0.1'); s.once('connect', () => { s.destroy(); res(true); }); s.once('error', () => res(false)); });

(async () => {
  console.log(`正式資料：${prodDir}`);
  console.log(`測試資料：${testDir}`);
  if (prodDir.toLowerCase() === testDir.toLowerCase()) die('測試資料和正式資料是同一個資料夾，停止。請檢查 config.test.json 的 dataDir。');
  const prodDb = path.join(prodDir, 'app.db');
  if (!fs.existsSync(prodDb)) die(`找不到正式資料庫 ${prodDb}`);
  if (await portBusy(testPort)) die(`測試版還開著（port ${testPort}），請先關掉測試版的視窗再複製。`);

  fs.mkdirSync(testDir, {recursive:true});
  const testDb = path.join(testDir, 'app.db'), tmp = testDb + '.copying';
  for (const f of [tmp, testDb, testDb + '-wal', testDb + '-shm']) fs.rmSync(f, {force:true});

  /* 唯讀開啟正式資料庫，用 VACUUM INTO 複製（正式版開著也可以安全複製） */
  const src = new DatabaseSync(prodDb, {readOnly:true});
  src.exec(`VACUUM INTO '${tmp.replace(/'/g, "''")}'`);
  src.close();
  fs.renameSync(tmp, testDb);

  /* 測試版不沿用正式版的登入狀態和線上狀態 */
  const t = new DatabaseSync(testDb);
  const ses = t.prepare('DELETE FROM sessions').run().changes;
  const pres = t.prepare("DELETE FROM docs WHERE path LIKE 'presence/%'").run().changes;
  const docs = t.prepare('SELECT count(*) n FROM docs').get().n;
  t.close();

  /* 上傳的照片和檔案 */
  const blobSrc = path.join(prodDir, 'blobs'), blobDst = path.join(testDir, 'blobs');
  fs.rmSync(blobDst, {recursive:true, force:true});
  let files = 0;
  if (fs.existsSync(blobSrc)) { fs.cpSync(blobSrc, blobDst, {recursive:true}); files = fs.readdirSync(blobDst).length; }
  else fs.mkdirSync(blobDst, {recursive:true});

  console.log(`\n✓ 已複製：${docs} 份資料、${files} 個上傳檔案（清掉 ${ses} 筆登入紀錄、${pres} 筆線上狀態）`);
  console.log('  正式資料沒有被修改。現在可以啟動測試版（start-test.bat）。\n');
})().catch(e => die(e.message));
