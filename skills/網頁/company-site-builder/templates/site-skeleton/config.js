'use strict';
/* =========================================================
   設定檔讀取（server.js 用）
   - config.<環境>.json：跟著程式走（進 Git、更新時會被覆蓋）
   - config.local.json：只給「這一台伺服器」的正式版設定（不進 Git、更新不會動到），
     有寫的欄位蓋過 config.production.json；搬到新伺服器只要改這一個檔
   - 環境變數最後再覆蓋：PORT、HOST、DATA_DIR、MAIL_FILE、
     TLS_CERT、TLS_KEY、TLS_CA、TLS_PFX、TLS_PASSPHRASE
   相對路徑一律以 server.js 所在的資料夾為準
   ========================================================= */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
function readJsonFile(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return null; throw new Error(`設定檔 ${file} 格式錯誤：${e.message}`); }
}
function loadConfig(envName) {
  const env = String(envName || 'production').toLowerCase();
  if (!['test', 'production'].includes(env)) throw new Error(`APP_ENV 只能是 test 或 production，現在是「${env}」`);
  const test = env === 'test', file = path.join(ROOT, `config.${env}.json`), localFile = path.join(ROOT, 'config.local.json');
  const base = readJsonFile(file) || {};
  const local = test ? null : readJsonFile(localFile);
  /* tls 整組換掉：從 cert／key 改成 pfx 時，不會留著舊的憑證路徑 */
  const c = local ? {...base, ...local, tls:'tls' in local ? local.tls : base.tls} : base;
  const t = c.tls || {}, E = process.env;
  const abs = p => (p ? path.resolve(ROOT, String(p)) : '');
  return {
    env, file, localFile:local ? localFile : '', label:test ? '測試版' : '正式版',
    port:+(E.PORT || c.port || (test ? 8090 : 8080)),
    host:E.HOST || c.host || (test ? '127.0.0.1' : '0.0.0.0'),
    dataDir:abs(E.DATA_DIR || c.dataDir || (test ? 'data-test' : 'data')),
    mailFile:abs(E.MAIL_FILE || c.mailFile || (test ? 'mail.test.json' : 'mail.json')),
    deployDir:c.deployDir ? abs(c.deployDir) : '',
    /* 憑證兩種給法：PEM（cert＋key，可加 ca＝中繼憑證）或 PFX／P12（pfx＋passphraseFile） */
    tlsCert:abs(E.TLS_CERT || t.cert),
    tlsKey:abs(E.TLS_KEY || t.key),
    tlsCa:abs(E.TLS_CA || t.ca),
    tlsPfx:abs(E.TLS_PFX || t.pfx),
    tlsPassFile:abs(t.passphraseFile),
    /* 前面有公司的反向代理（IIS、nginx…）負責 https 時設 true：登入次數限制、修改紀錄改用 X-Forwarded-For 的 IP */
    features:{...(c.features || {})},
    trustProxy:c.trustProxy === true,
    /* 用 https 時，另外開一個 http 埠，把打錯成 http:// 的人轉到 https（例如 80）；0＝不開 */
    httpRedirectPort:+(c.httpRedirectPort || 0),
  };
}
/* 讀憑證檔：文字（Base64／PEM）和二進位（DER，Windows 憑證伺服器預設給的 .cer）都可以 */
function readCertPem(file) {
  const buf = fs.readFileSync(file), txt = buf.toString('utf8');
  if (/-----BEGIN PKCS7-----/.test(txt) || (!txt.includes('-----BEGIN') && /\.p7[bc]$/i.test(file))) throw new Error(`${path.basename(file)} 是 .p7b 憑證鏈格式，請改要「Base64 .cer」，或把裡面的憑證另外匯出`);
  if (txt.includes('-----BEGIN CERTIFICATE-----')) return txt;
  try { return new (require('node:crypto').X509Certificate)(buf).toString(); }
  catch { throw new Error(`${path.basename(file)} 不是憑證檔（看不懂的格式）`); }
}
/* 讀憑證檔，回傳給 https.createServer 的設定；沒設定憑證回傳 null */
function tlsOptions(cfg) {
  if (cfg.tlsPfx) {
    const pass = process.env.TLS_PASSPHRASE || (cfg.tlsPassFile ? fs.readFileSync(cfg.tlsPassFile, 'utf8').trim() : undefined);
    return {pfx:fs.readFileSync(cfg.tlsPfx), passphrase:pass};
  }
  if (!cfg.tlsCert && !cfg.tlsKey) return null;
  /* 中繼憑證接在伺服器憑證後面一起送出，瀏覽器才接得起整條信任鏈 */
  let cert = readCertPem(cfg.tlsCert);
  if (cfg.tlsCa) cert = cert.trimEnd() + '\n' + readCertPem(cfg.tlsCa);
  return {cert, key:fs.readFileSync(cfg.tlsKey)};
}
module.exports = {ROOT, readJsonFile, loadConfig, tlsOptions};
