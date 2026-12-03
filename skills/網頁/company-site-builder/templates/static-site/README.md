# 靜態網站範本（對外官網、產品型錄、活動頁）

不用伺服器、不用安裝套件。來源：技能試跑（假想公司）時寫的，已在 390、768、1280、1440 寬度檢查過。

| 檔案 | 放什麼 |
|---|---|
| `site.json` | 網站名稱、一句話介紹、品牌色、網址的根（`base`）、網域、LOGO、選單、頁尾 |
| `pages/*.html` | 每一頁只寫內容。開頭註解寫 `<!-- title: 頁名 \| desc: 描述 -->`；站內連結寫 `{{base}}products.html` |
| `site/css/site.css` | 樣式；階段 2 選定後只改 `:root` 的顏色 |
| `site/assets/` | LOGO、照片、型錄 PDF、分享圖（1200×630） |
| `build.js` | `node build.js`：套上共用的頁首、頁尾、搜尋引擎和分享設定，輸出到 `site/`；有網域時另外產生 `sitemap.xml` |
| `serve.js` | `node serve.js`：本機預覽 http://localhost:8093 |

## 開新專案
1. 整個資料夾複製到開發資料夾，`git init`
2. 改 `site.json`，把 `pages/` 裡的 `[佔位]` 換成使用者給的內容（沒給的保留 `[佔位]`、記進待補資料）
3. `node build.js`，`node serve.js` 打開預覽，四個寬度都看過
4. 上線：把 `site/` 整個資料夾放到主機（見技能 `references/06-部署與維運.md` 的「靜態網站」）

## 注意
- 網站不是放在網域根目錄（例如 `example.com/hetian/`）時，`site.json` 的 `base` 改成 `/hetian/`
- 中文標題用 `word-break:keep-all`，只在標點斷行，不會把一個詞切開
- 聯絡、詢價先用 Email 連結；要表單時另外做收件程式（防灌單、寄信通知、隱私權說明）
