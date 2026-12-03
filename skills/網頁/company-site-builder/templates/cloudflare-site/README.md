# Cloudflare 網站範本（路線 B）

靜態網站，加上 Cloudflare 上的小後端：計數、私人後台、三道鎖登入。不用自己的伺服器，也不用付月費。
程式是從實際上線的個人網站（`專案/個人網站`）抽出來的（2026-12-03），網域和帳號換成了範例值。完整步驟寫在 `../../references/07-路線B-Cloudflare.md`。

## 檔案

| 位置 | 做什麼 |
|---|---|
| `site/` | 要公開的網站（Pages 的「組建輸出目錄」）。前台照 `static-site` 範本或 `personal-site-builder` 做 |
| `site/_routes.json` | 哪些網址要經過後端程式。其他網址直接給靜態檔，不算 Functions 用量 |
| `site/_headers` | 安全標頭、預覽網址不給搜尋引擎收錄、css／js 每次確認新版 |
| `site/admin/index.html` | 私人後台（控制台版面：左側選單、上方統計卡、下方兩欄） |
| `functions/admin/_middleware.js` | `/admin` 底下全部先過這裡：Access 驗證 → 帳號密碼 |
| `functions/admin/api/*.js` | 後台的資料：`stats`（下載數，D1）、`visits`（訪問人數，Cloudflare Web Analytics）、`search`（Google Search Console） |
| `functions/assets/[file].js` | 下載計數：檔案照常送出，同時在 D1 加一（不存 IP、不用 cookie） |
| `lib/` | 上面這些的邏輯。`functions/` 只是一行轉接，方便測試 |
| `db/schema.sql` | D1 資料表 |
| `scripts/test-*.mjs` | 自動測試（`npm test`，不用安裝任何套件） |
| `scripts/hash-password.mjs` | 產生後台密碼的雜湊值與工作階段金鑰 |

## 開新專案

1. 整個資料夾複製到專案裡，例如 `專案/<名稱>/`。
2. 改成這個專案的值：`lib/download-counter.js` 的 `TRACKED`（要計數的檔名）、`site/_routes.json` 的檔案路徑、`site/admin/index.html` 的標題、LOGO 路徑（`/assets/brand/…`）和外部工具連結。
3. 用不到的模組直接刪掉：例如不接 Google Search Console，就刪 `lib/admin-search.js`、`functions/admin/api/search.js`、後台的「搜尋表現」區塊和 `scripts/test-admin.mjs` 裡的對應測試。
4. `npm test` 全過，再照參考檔的步驟在 Cloudflare 建專案。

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

D1 綁定：名稱 `DB`，只綁正式環境（預覽網址不會寫進正式資料）。

**改了變數一定要重新部署才生效**（部署 → 最新正式部署 → ⋯ → 重試部署）。先設變數，再合併會用到它的程式。
