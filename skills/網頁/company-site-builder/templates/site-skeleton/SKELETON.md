# 內部系統骨架

從參考專案抽出的通用骨架，**來源版本：`7db7f81 2026-11-20`**（使用者說「更新技能範本」時，從參考專案最新版重新抽一次，並更新這一行）。

## 有什麼
| 機制 | 檔案 |
|---|---|
| 測試版／正式版分開、正式版只能從正式資料夾啟動、測試版不能用正式資料 | `server.js` 開頭、`config.js`、`config.*.json` |
| 登入、第一次登入自己設定密碼、忘記密碼（寄信或管理者產生驗證碼）、登入頻率限制 | `server.js`、`public/js/login.js` |
| 資料：一份文件一列（集合/代號）、即時同步（SSE） | `server.js`、`public/js/core.js` |
| 權限：寫入檢查、誰看得到什麼 | `perm.js`（範例：公告） |
| 修改紀錄與還原 | `server.js` 的 audit、`public/js/admin.js` |
| 上傳檔案（只有圖片和 PDF 直接打開） | `server.js` 的 `/api/assets`、`/_blob` |
| 安全標頭、跨站寫入檢查、欄位名稱檢查 | `server.js` |
| 每 6 小時備份 | `server.js` 的 backup |
| 部署、換回舊版、正式資料複製到測試版 | `deploy.bat`、`rollback.bat`、`copy-prod-data-to-test.bat`、`scripts/` |
| 整頁縮放（只做桌機時） | `public/js/zoom.js` |
| 安裝成 App、有新版時提示重新整理 | `public/sw.js`、`public/manifest.json`、`main.js` |
| 更新時畫面顯示「網站更新中」 | `/api/maint`、`core.js` 的 listen |

## 沒有（需要時看參考專案）
https 憑證與同事安裝包（`make-cert`）、搬家包與檢查工具、開機自動啟動、系統公告、意見回饋、通知、多語系、新手導覽、表單簽核、匯出 PowerPoint／Excel。

## 開新專案
1. 整個 `site-skeleton` 複製到開發資料夾，`git init`
2. 改 `site.json`（網站名稱、代號：代號用英文小寫，會用在 cookie 名稱）、`public/manifest.json`、`public/index.html` 的 `<title>`
3. 改 `config.production.json` 的 `deployDir`（正式資料夾）
4. 改 `public/css/app.css` 的 `:root` 顏色（階段 2 定好的設計系統）
5. 改 `perm.js` 的 `LEVEL` 和 `public/js/shell.js` 的 `ROLES`、`LEVEL`（照公司的權限等級，兩邊一致）
6. 雙擊 `start-test.bat`，打開 http://localhost:8090，建立第一位管理者
7. 用 `templates/CLAUDE.md.tmpl` 建專案的 `CLAUDE.md`、用 `templates/docs` 建文件

需要 Node.js 22.13 以上（用內建的 `node:sqlite`），不用 `npm install`。
