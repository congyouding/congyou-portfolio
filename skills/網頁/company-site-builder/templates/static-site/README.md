# 靜態網站範本（對外官網、產品介紹、最新消息、活動頁）

不用伺服器、不用安裝套件。來源：技能試跑兩次（2026-12 假想公司），已用驗收腳本跑過 1440／1024／768／390、中英文、axe 無障礙、鍵盤操作。

| 檔案 | 放什麼 |
|---|---|
| `site.json` | 名稱、一句話介紹、成立年份（`since`，版權列用）、品牌三色、`base`、網域、LOGO、選單、法律頁、社群、`i18n`（中英切換）、`fab`（右下詢價＋回頂端） |
| `pages/*.html` | 每頁只寫內容。開頭註解 `<!-- title: 頁名 \| desc: 描述 -->`；站內連結寫 `{{base}}products.html` |
| `pages/product-sample.html` | 產品介紹範本：每個產品複製一份改名（`product-<英文>.html`），再到 `products.html` 加卡片 |
| `pages/news.html`、`news-sample.html` | 最新消息列表（可依分類篩選）與內頁範本：每則複製一份，再到列表加卡 |
| `pages/privacy.html`、`terms.html` | 只有段落架構，正式條文由公司或法務提供 |
| `site/css/site.css` | 樣式。品牌三色由 `build.cjs` 依 `site.json` 自動寫入 |
| `site/js/i18n.js` | 中英對照字典；公司自己的文案加在字典最下面 |
| `site/js/site.js` | 手機漢堡選單（Esc 關閉）、回頂端、新聞篩選、`contact.html?cat=` 自動選類別 |
| `build.cjs` | `node build.cjs`：套頁首、頁尾、搜尋引擎設定，輸出到 `site/`；`*-sample.html` 和 404 自動 noindex、不進 sitemap |
| `serve.cjs` | `node serve.cjs`：本機預覽 http://localhost:8093（`PORT=xxxx` 可改）。**不要直接開 file://**，樣式路徑是絕對路徑會讀不到 |

檔名用 `.cjs`：和 cloudflare-site 的 `package.json`（`"type":"module"`）放在一起也不會衝突。

## 開新專案
1. 整個資料夾複製到開發資料夾，`git init`
2. 改 `site.json`；`pages/` 的 `[佔位]` 換成使用者給的內容（沒給的保留、記進待補資料）。首頁大標照技能步驟 3「文字內容」先給 3 種語氣
3. 社群沒有網址就留空字串：頁尾會顯示虛線圖示，不會變成空連結；完全不用的那項直接刪掉
4. `node build.cjs`、`node serve.cjs`，四個寬度、中英文都看過，再跑 `web-design-review` 的 `scripts/audit.cjs`
5. 上線前：`*-sample.html` 改名或刪掉；`since` 填成立年份
6. 上線：`site/` 整個放到主機（見 `references/06-部署與維運.md`「靜態網站」）

## 要線上詢價表單
用 `cloudflare-site` 範本：前台就是這一套，`contact.html` 換成它的 `front/contact.html`。

## 注意
- 網站不在網域根目錄（例如 `example.com/abc/`）時，`site.json` 的 `base` 改成 `/abc/`
- 中文標題用 `word-break:keep-all`；標題不要用「｜」分隔（手機換行會掉到行首）
- class 名稱加區塊前綴（頁尾 `sf-`），避免和內容區撞名
