'use strict';
/* 資料庫快照：唯讀開啟來源資料庫，用 VACUUM INTO 複製到目的檔（來源資料庫正在使用中也安全）
   用法：node scripts/db-snapshot.js <來源 app.db> <目的檔> */
const fs = require('node:fs');
const {DatabaseSync} = require('node:sqlite');
const [src, dst] = process.argv.slice(2);
if (!src || !dst) { console.error('用法：node scripts/db-snapshot.js <來源> <目的>'); process.exit(1); }
fs.rmSync(dst, {force:true});
const db = new DatabaseSync(src, {readOnly:true});
db.exec(`VACUUM INTO '${dst.replace(/'/g, "''")}'`);
db.close();
