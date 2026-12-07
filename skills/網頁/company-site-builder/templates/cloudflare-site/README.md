# Cloudflare 網站範本（路線 B）

靜態網站，加上 Cloudflare 上的小後端：詢價表單、計數、私人後台、三道鎖登入。不用自己的伺服器，也不用付月費。
程式是從實際上線的個人網站抽出來的（2026-12-03），2026-12-07 用公司官網試跑後補上詢價表單模組、把 Access 驗證拆成 `lib/access.js`。完整步驟寫在 `../../references/07-路線B-Cloudflare.md`。

## 檔案

| 位置 | 做什麼 |
|---|---|
| `site/` | 要公開的網站（Pages 的「組建輸出目錄」）。前台用 `static-site` 範本（見下方「開新專案」），個人網站照 `personal-site-builder` |
| `front/contact.html` | 詢價表單版的聯絡頁，取代 static-site 的 `pages/contact.html` |
| `site/_routes.json` | 哪些網址要經過後端程式。其他網址直接給靜態檔，不算 Functions 用量 |
| `site/_headers` | 安全標頭、預覽網址不給搜尋引擎收錄、css／js 每次確認新版 |
| `site/admin/index.html` | 私人後台（控制台版面：左側選單、上方統計卡、下方兩欄） |
| `functions/admin/_middleware.js` | `/admin` 底下全部先過這裡：Access 驗證 → 帳號密碼 |
| `functions/api/inquiry.js` | 前台詢價表單送出（POST）。Origin 檢查、隱藏欄位擋機器人、同一 Email 60 秒一次、沒 DB 就拒收 |
| `functions/admin/api/*.js` | 後台的資料：`inquiries`（詢價清單、改狀態，D1）、`stats`（下載數，D1）、`visits`（訪問人數，Cloudflare Web Analytics）、`search`（Google Search Console） |
| `functions/assets/[file].js` | 下載計數：檔案照常送出，同時在 D1 加一（不存 IP、不用 cookie） |
| `lib/` | 上面這些的邏輯。`functions/` 只是一行轉接，方便測試。`lib/access.js` 是共用的門（Access 憑證驗證），每個後台 API 都先過它 |
| `db/schema.sql` | D1 資料表 |
| `scripts/test-*.mjs` | 自動測試（`npm test`，不用安裝任何套件） |
| `scripts/hash-password.mjs` | 產生後台密碼的雜湊值與工作階段金鑰 |

## 開新專案

1. 把 `static-site` 範本整個複製到專案資料夾，再把這個資料夾的內容疊上去（`site/` 會合併：前台 css／js 加上 `_headers`、`_routes.json`、`admin/`）。`site/index.html` 是舊的示範頁，會被 build 蓋掉。
2. 要詢價表單：`front/contact.html` 複製成 `pages/contact.html`；類別選項和 `lib/inquiry.js` 的 `CATEGORIES` 改成一樣。
3. `package.json` 已經包含兩邊；`node build.cjs` 產生前台，品牌色會一起寫進後台。
4. 改成這個專案的值：`lib/download-counter.js` 的 `TRACKED`、`site/_routes.json` 的檔案路徑、`site/admin/index.html` 的標題和外部工具連結。
5. 用不到的模組直接刪：後台 HTML 每個模組都有 `<!-- 模組：… -->` 註解，連同 `lib/`、`functions/`、`scripts/test-*.mjs` 裡對應的部分一起刪；`_routes.json` 也拿掉那條網址。
6. `npm test` 全過，`wrangler pages dev site` 本機試送一筆詢價，再照參考檔的步驟在 Cloudflare 建專案。

## 環境變數（Cloudflare Pages → 設定 → 變數與機密）

| 名稱 | 類型 | 用途 | 少了會怎樣 |
|---|---|---|---|
| `ACCESS_TEAM_DOMAIN` | 文字 | Zero Trust 團隊網域（`xxx.cloudflareaccess.com`） | 後台全關（503） |
| `ACCESS_AUD` | 文字 | Access 應用程式的 AUD 標籤 | 後台全關（503） |
| `ADMIN_USER` | 機密 | 後台帳號 | 後台全關（503） |
| `ADMIN_PASS_HASH` | 機密 | `npm run hash-password` 產生 | 後台全關（503） |
| `ADMIN_SESSION_SECRET` | 機密 | 同上一起產生 | 後台全關（503） |
| `ADMIN_EMAIL` | 文字（選用） | 只允許這個 Access 信箱 | 不限制（Access 原則已限制） |
| `CF_ACCOUNT_ID`、`WEB_ANALYTICS_SITE_TAG` | 文字 | 訪問人數 | 後台顯示「尚未設定」 |
| `ANALYTICS_API_TOKEN` | 機密 | 權限只給「帳戶分析：讀取」 | 同上 |
| `GSC_SERVICE_ACCOUNT` | 機密 | Google 服務帳戶 JSON 金鑰整段 | 搜尋表現顯示「尚未設定」 |
| `GSC_SITE` | 文字 | 例如 `sc-domain:example.com` | 同上 |

D1 綁定：名稱 `DB`，只綁正式環境（預覽網址不會寫進正式資料）。沒綁 DB 時詢價表單會顯示「目前無法收件，請改用 Email 聯絡」，不會假裝收到。

**改了變數一定要重新部署才生效**（部署 → 最新正式部署 → ⋯ → 重試部署）。先設變數，再合併會用到它的程式。
