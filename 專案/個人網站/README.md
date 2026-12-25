# 個人網站

> 資料夾 2026-12-03 由「作品集網站」改名為「個人網站」（Cloudflare Pages 的根目錄與監看路徑、GitHub Actions 一起改了）。

> 個人網站（作品集），第一版沿用履歷的簡約藍白灰風格。放在 Cloudflare Pages（2026-12-03 起；之前是 GitHub Pages），網址 https://congyou727.com（自訂網域；Cloudflare 註冊與 DNS）。push 到 main 就自動上線。

## 基本資料
- **日期**：2026-11
- **類型**：網站（靜態 HTML／CSS，不需要建置）
- **公開程度**：**公開**。只有 `site/` 的內容會被 Cloudflare Pages 發布，其他檔案留在私人作品庫。
- **用到的技能**：web-design-review（驗收）、resume-designer（風格來源）

## 資料夾結構（2026-12-02 整理）

```
個人網站/
├─ README.md
├─ package.json、package-lock.json、.htmlvalidate.json   檢查工具設定（只用來檢查，網站本身不需要建置）
├─ scripts/              自動檢查的程式（見「自動檢查」）；CI 設定在 repo 根目錄 .github/workflows/personal-site.yml
├─ functions/、lib/      Cloudflare 伺服器端程式：履歷下載計數、私人後台 API（見「履歷下載計數」「私人後台」）
├─ db/schema.sql         下載計數的資料表定義
├─ 工具/                 產生圖片的程式（在專案資料夾執行，例如 python 工具/make_images.py）
│  ├─ make_images.py      分享預覽圖 og.png、正方形 LOGO logo-square.png
│  ├─ make_social.py      社群圖片（輸出到 社群/）
│  └─ render_hero_dotti.*  首頁封面丁點的 3D 渲染（node 工具/render_hero_dotti.mjs <輸出資料夾>）
├─ site/                 網站本體（只有這個資料夾會公開）
│  ├─ index.html、404.html、style.css、i18n.js、robots.txt、sitemap.xml
│  ├─ _redirects、_headers、_routes.json  Cloudflare Pages 的轉址、回應標頭、哪些網址要經過伺服器程式
│  ├─ works/              作品內頁（舊網址 slides、news、skills、fuby 的轉址寫在 `_redirects`）
│  ├─ dotti-3d.html       丁點 3D 互動模型（舊網址 fuby-3d 轉址寫在 `_redirects`）
│  └─ assets/
│     ├─ brand/           logo.svg、logo-reverse.svg、logo-square.png、og.png
│     ├─ photo/           portrait.webp（robots.txt 禁止搜尋引擎抓這個資料夾）
│     ├─ works/           作品截圖
│     ├─ dotti/           丁點大頭貼與 16 張 LINE 貼圖
│     └─ resume.pdf、resume-en.pdf（網址已分享，留在原位）
└─ 社群/                 大頭貼、LinkedIn 封面（不上網站）
```

個人名片含手機，不放在這個公開倉庫。

## 版面
- 版面 A：上方一排淺藍底頁首（大頭照、姓名、介紹、按鈕）；下方左側 380px「關於」淺灰卡片，捲動時固定在左邊（卡片比畫面高時，卡片內可捲動）；右側作品條列。
- 作品條列：每個作品一列（類別與年份｜標題、說明｜縮圖），整列點進詳細頁。
- 頁首捲出畫面後，「關於」卡片頂端出現濃縮個人資料（小照片、姓名、職稱、下載履歷、Email），固定在卡片頂端；捲回上方就收起。用 IntersectionObserver 判斷，手機版不顯示。
- 1280px 以下「關於」縮成 320px、作品改一欄；960px 以下改成上下排：頁首 → 作品 → 關於。
- （試過三欄儀表板、單欄、版面 C「左欄個人＋關於」，目前用版面 A。）
- 作品（方案 B）：首頁是 2 × 2 封面圖卡，點進 `works/<作品>.html` 看詳細內容；詳細頁上方有「回到作品」。
- 首頁 v3（2026-12，個人網站）：置頂選單（關於／設計／AI 自動化／聯絡＋中英切換；設計和 AI 自動化就是作品的兩組，所以不另放「作品」）→ 主視覺大標「把想法做出來，也把方法分享出去。」→ 關於（自介＋3 張數據卡＋經歷清單）→ 作品（依專長分組：設計、AI 自動化；每組先列說明與能力標籤，再列該組作品）。主視覺不放姓名標誌，大標為 h1。作品內頁頂端用同一個選單。後續階段：精選三件、最新內容（content.json 產生）、重點推薦。
- 關於（方案 D）：左邊兩段自我介紹，右邊淺灰清單（經歷、學歷、證照、技能，各配 icon）。
- 沒有導覽列（作品與關於在首頁直接並排，Email 在頁首與頁尾）。翻譯按鈕在首頁頁首右上角；詳細頁在「← 回到作品」同一列右側。頁尾聯絡資訊有 icon。
- 導覽列與頁首也不受 1320px 限制：名字與照片靠左、選單靠右，左右邊距 48px；頁首上方留白 48px、下方 64px，照片 240 × 298px。
- 頁尾不受 1320px 限制，左右貼齊視窗邊距 48px：聯絡與聲明靠左、版權靠右，灰線拉滿整個寬度；聲明行距收緊。

## 個人風格（v2，2026-12-01 上線）
- 版面：精密工業（膠囊按鈕、深藍粗線、數字與英文用 Space Grotesk、深藍頁尾）；配色：製圖藍圖（深藍 `#0B2545`、藍 `#1F6FEB`、淡藍 `#E6EEFB`；2026-12-04 起全站只用個人風格 8 主色，見作品庫 `文件/個人風格對照表.md`）。
- LOGO（EF1）：「丁」字本身變化，不加外框。橫畫右端 45° 倒角（切下的那塊是藍色）、直畫與橫畫之間留組裝縫、鉤為圓角。
  - `site/assets/brand/logo.svg`：一般版（淺色底）；`site/assets/brand/logo-reverse.svg`：反白版（深藍底，倒角改淺藍 `#6FA5FF`）。
  - 網站名稱「丁.」（唸作「丁點」，2026-12）：LOGO 右下角加一顆藍色圓點，直徑與直畫同寬（6.5 單位），底緣對齊鉤底；反白版的點用淺藍 `#6FA5FF`。名片（`專案/名片/make_cards.py`）、社群圖、`og.png`、`logo-square.png`（`工具/make_images.py`、`工具/make_social.py`）都用含點的 `LOGO` 重新產生；背景的淡色大 LOGO 用 `LOGO_BASE`（不加點）。
- 首頁姓名用組合標誌：LOGO＋直線＋「丁琮祐／CONGYOU DING」，比例用 em 跟著姓名字級（電腦 40px、手機 30px）縮放；切英文時隱藏下方英文行。
- 頁首底邊：細灰線＋左端深藍短線（電腦 85px、手機 61px），對齊內容左緣。試過深藍整條粗線、製圖尺刻度（樣式還留著，`display: none`）、圓角卡片。
- 作品頁：第一列 LOGO（點了回首頁）與翻譯按鈕，兩者都是 40px；分隔線下方是「← 回到主頁」。頁尾 LOGO 與 Email 同一行。
- 3D 模型頁保留角色自己的字體，配色改成和網站一致（2026-12-02）：頁面底色 `#E6EEFB`、文字與按鈕深藍 `#0B2545`、「丁點」二字藍 `#1F6FEB`；模型本身照丁點 B 組配色（見 `專案/丁點/README.md`）；版權文字前加小 LOGO。
- 試過的方向：三種風格（製圖藍圖、精密工業、油滴手感），選「精密工業的版面＋製圖藍圖的配色」；LOGO 試過外框類（齒輪、尺寸線、標題欄等）被否決，改從字本身變化。

## 分享預覽圖與搜尋縮圖
- **網站分享預覽圖（公開）**：`site/assets/brand/og.png`（1200 × 630），照首頁封面排（2026-12-02 改，同日第二版）：淺藍灰底、白色超大「丁」從右上角出血、左上 LOGO＋CONGYOU、左邊主視覺大標與一行事實、右邊 3D 丁點（正面、左眼眨眼、兩手朝下、身體往右傾 10°，放大到只露出頭和手、下緣被深藍條切齊；不放本人照片、不放名片。圖檔 `工具/og-dotti.png`：用 `專案/丁點/工具/render_avatar.html` 以 yaw 0、pitch 4、roll 0、dist 240、ty 38、wink 渲染 1600 × 1600，rembg 去背後順時針轉 10°，裁到手的下緣）、網址在深藍條；每頁的 Open Graph／Twitter 標籤都指向它。大標、事實文字寫在 `工具/make_images.py` 的 `HEADLINE`、`FACTS`（網站改了要同步），圖讀 `工具/og-dotti.png`；換圖或改文字後 `python 工具/make_images.py` 重新產生。
- **Google 搜尋縮圖不放照片**：`site/robots.txt` 禁止搜尋引擎抓 `assets/photo/`；首頁結構化資料（JSON-LD）把縮圖指定為正方形 LOGO `site/assets/brand/logo-square.png`（1200 × 1200，也由 `make_images.py` 產生）。`site/sitemap.xml` 列出全部頁面。**網址一律不寫 .html**（例如 `https://congyou727.com/works/dotti`）：Cloudflare 會把 .html 網址轉到沒副檔名的版本，sitemap、canonical、og:url、站內連結寫 .html 會被 Google 判成「頁面會重新導向」或「重複網頁，Google 選了不同的標準網頁」（2026-12-21 修正）。Google 要等重新檢索才會換圖，可到 Search Console 對首頁「要求建立索引」加快。
- LINE、Facebook 會快取預覽：換圖後若還是舊的，到 Facebook「分享偵錯工具」重新抓取；LINE 通常要等一段時間。
- 個人名片含手機與 LINE，不公開。

## 驗收紀錄 v2（web-design-review，2026-12-01）
- 看過 1440、1024、768、390 四種寬度、五個頁面：沒有橫向捲動、圖片都載得到，鍵盤 Tab 焦點框看得到。
- 已修：頁首職稱在淺藍底上對比 4.28 → 改 `#1F5BC4`（5.78）；新聞示意卡的青色、橘色分類字對比 3.6 → 改深一階（5.2 以上）；頁尾 Email 連結觸控高度 16 → 40px；缺分享標籤 → 補上。
- 備註：三個作品縮圖是示意圖（不是實際截圖）；縮圖內 11px 小字為裝飾用。
- 沒測：實機手機觸控、慢速網路、螢幕閱讀器實際朗讀。

## 網站內容
| 區塊 | 內容 |
|---|---|
| 頁首 | 大頭照、姓名、職稱、自我介紹、下載履歷 PDF、Email |
| 作品 1 | 吉祥物 DOTTI 丁點（個人原創，原名 FUBY 福比，2026-12-02 改名；名字取自網站名「丁.」）：角色設定、我做了什麼、3D 互動模型（另開分頁）、16 張 LINE 貼圖；不提公司、不放含公司品牌的設計板 |
| 作品 2 | 簡報自動生成技能：8 小時縮到 1 小時、四步流程；不放公司範本 |
| 作品 3 | 每日科技新聞 LINE 推播：來源、篩選、推送方式，加上版面示意卡 |
| 作品 4 | 自建 Claude 技能庫：分類與用途表；公司專屬技能不公開內容 |
| 關於 | 經歷、學歷、技能與證照 |

**不公開的資料**：手機號碼（網站和可下載的履歷 PDF 都拿掉了，只留 Email）。

**著作權**：網站與丁點（原名福比）都屬丁琮祐個人創作。頁尾有「著作權聲明」（著作權歸屬、禁止未授權重製與商業使用、授權洽詢 Email、第三方商標屬各自權利人），`<meta name="copyright">` 也有標示；3D 模型頁左上角加了「© 2026 丁琮祐 版權所有」。

## 資料（`資料/`）
沒有另外的原始資料。素材從作品庫其他專案**複製**進 `site/assets/`（每個專案自成一體，不直接引用）：

| `site/` 裡的檔案 | 來源 |
|---|---|
| `assets/photo/portrait.webp` | 使用者 2026-12-02 給的形象照，用 rembg（birefnet-portrait 模型）去背，裁成頭頂到腰上的半身、順時針轉 5 度，680 × 800；首頁主視覺右邊，下緣貼齊主視覺底線 |
| `assets/dotti/hero.webp` | 首頁封面的丁點（2026-12-03）：3D 模型正臉、往畫面左轉 10 度、抬右腳、身體往左傾 10 度、左眼眨眼（`node 工具/render_hero_dotti.mjs <輸出資料夾>` 重新渲染，模型讀 `專案/丁點/丁點 DOTTI 3D.html`），渲染後放大到呆毛頂端和 `portrait.webp` 的頭頂同高，腳落在下緣以下不露出。**820 × 800**，比照片寬，兩隻手才不會被切到（CSS 讓它和照片一樣高、左右各多出 70/680） |
| `assets/resume.pdf` | `專案/履歷/丁琮祐 履歷 2026（公開版）.pdf`（沒有手機、加了網站 QR Code） |
| `assets/resume-en.pdf` | `專案/履歷/丁琮祐 履歷 2026（英文版）.pdf` |
| `assets/dotti/avatar.png` | `專案/丁點/DOTTI_大頭貼_通用_Threads等_1080.png`（B 組配色，2026-12-02 重新渲染；作品頁與首頁作品卡都用這張） |
| `assets/dotti/front.png` | 丁點正面半身大頭（2026-12-02）：用 `專案/丁點/工具/render_avatar.html` 載入 3D 模型，鏡頭正對（yaw 0、pitch 0、roll 0、距離 160、看點高度 48、左眼眨眼）渲染 1080 × 1080，縮成 600 × 600，底色 `#E6EEFB`；左右留白各約 69px，身體在下緣切掉。**只有首頁作品卡縮圖用**，水平置中；作品頁大圖仍用特寫 `avatar.png` |
| `assets/dotti/line/*.png` | `專案/丁點/LINE貼圖/line/` 的 16 張正式貼圖（B 組配色，2026-12-02 換） |
| `dotti-3d.html` | `專案/丁點/丁點 DOTTI 3D.html`（模型另外用 meshopt 壓縮過） |

## 成品
| 檔案 | 說明 |
|---|---|
| `site/index.html`、`site/style.css` | 網站本體（首頁）。頁首背景有白色超大「丁」從右上角出血（`.hero-bg`，和名片同一個構圖；2026-12-01 加） |
| `site/works/*.html` | 四個作品的詳細頁：`dotti.html`、`slide-builder.html`、`tech-news.html`、`claude-skills.html`（後三頁是案例頁：截圖框 → 背景 → 架構流程卡 → 技術棧 → 效益數據，底部有上一個／下一個作品，2026-12-01 改版）。舊網址 `slides`、`news`、`skills`、`fuby`（福比改名丁點，2026-12-02）都由 `_redirects` 轉址，不再有轉址小頁面 |
| `site/works/dotti-video.html` | 作品「丁點影片製作」：分鏡與成片拉動比較（`case-video.js`，第一次進頁面動一次）、製作步驟與工具。原「工具組合包」（`works/toolkit`）已併入，舊網址轉址 |
| `site/works/dotti-planner.html` | 作品「丁點發布管控」：可拖曳的排程示範（`case-planner.js`，一律用示範資料） |
| `site/index.html` 的 `#lesson` | 「影片專區」（原「丁點設計課」）三張影片卡（樣式 `lesson.css`）。新的一集公開後：`div.ls-card` 改成 `a.ls-card`，換封面、標題、連結 |
| `site/kit.css`、`site/kit.js` | 流程條（`.flowbar`，桌機撐滿標題底線寬、等寬等高，手機橫滑）與編號時間軸（`.tl`，捲到時依序出現：文字只位移、圓圈縮放淡入，減少動態效果時不播）。四個作品頁「做法」與組合包頁共用（2026-12-08）。文字不要做淡入：無障礙檢查會在動畫途中抓到對比不足 |
| `site/assets/works/slide-builder-deck.jpg` | 簡報案例頁的截圖：從 `專案/AI課程/AI應用課程分享.pptx` 用 PowerPoint 匯出第 1、6、8、14 頁，拼成 2 × 2（1600 × 900）；已去除右上角 LOGO、頁尾版權列、封面標語與大圖形，以及封面報告人前的公司名稱 |
| `site/assets/works/claude-skills-sync.png` | 技能庫案例頁的截圖：依 `同步技能.ps1` 實際執行的輸出重繪成終端機畫面（1320 × 850，14 個技能，128 色 PNG），公司專屬 3 個技能名稱已遮蔽、路徑改成 `~` |
| `site/intro.js` | 首頁開場動畫（丁點，約 4 秒，2026-12-03）。**由 `專案/丁點/開場動畫/預覽.html` 產生，不要直接改**：動畫要改就在丁點那邊改，再從預覽頁取出動畫本體、換掉預覽用的控制列，重新產生這個檔（音效用 Web Audio 即時合成，圖片以 base64 內嵌）。規則寫在 `index.html` 的 `<head>`：每個分頁只播一次（sessionStorage）、網址帶 `#錨點` 或系統開了「減少動態效果」時不播、`?intro` 強制重播；右上角有靜音切換和「跳過」，按 Esc 或點畫面也能跳過；播完首頁內容依序浮上來 |
| 首頁封面人物切換 | 預設丁點（`assets/dotti/hero.webp`），點圖就換成本人照片，再點換回來；畫面上沒有按鈕和提示字，滑鼠移上去人物會輕輕晃一下（2026-12-04 改成 `skewX` ±1.5° 以底邊為軸擺動，底邊不動、不會超出淺藍底下緣）。轉場：舊圖往左下縮小淡出、新圖從右下放大淡入。鍵盤用看不見的按鈕（`.portrait-kbd`，Tab 到它時圖片外圍出現框線）。照片頁面載完後在背景先下載，第一次切換不會空白。丁點加了很淡的深藍陰影，和背景白色「丁」分得開 |
| `site/i18n.js` | 中英切換：按翻譯按鈕把中文換成英文對照表裡的譯文，再按一次換回；選的語言記在瀏覽器，換頁維持。**改了網頁中文字，要同步改這裡的對照表**（key 要和網頁文字完全一樣，否則那段不會翻） |
| `工具/make_images.py` | 產生網站分享預覽圖 `og.png` 與正方形 LOGO `logo-square.png`（公開，不含手機） |
| `site/404.html` | 找不到頁面：大號 404、淡色大 LOGO、「回到主頁」與「看作品」按鈕；Cloudflare Pages 會用在所有不存在的網址，所以連結都用 `/` 開頭的絕對路徑；中英切換照常（文字在 `i18n.js`）；`noindex` 不被收錄 |
| `工具/make_social.py`、`社群/` | 社群圖片（公開用，不含手機）：`大頭貼_淺色.png`、`大頭貼_深藍.png`（1080 × 1080，LOGO 置中、圓形裁切也不會切到）、`LinkedIn_封面.png`（1584 × 396，左下留給大頭照，文字從 520px 起）。`python 工具/make_social.py` 重新產生 |
| `site/_redirects` | 短網址：`congyou727.com/resume`（中文履歷）、`/resume-en`（英文履歷）、`/dotti`、`/fuby`（舊名，轉到丁點）、`/slides`、`/news`、`/skills`。要新增或修改就改這個檔，跑 `npm run check`，push 就上線；只放公開的東西，不放手機和 LINE ID |

## 如何重新產生或執行
- 本機預覽：在 repo 根目錄執行 `python -m http.server 8765 --directory 專案/個人網站/site`，再開 http://localhost:8765 。
- 發布：不用手動。開 PR、檢查通過、合併到 main 後 Cloudflare 自動上線（約 1 分鐘）。發布前先跑「自動檢查」（下一節）。
- 履歷更新時：在 `專案/履歷` 執行 `build_resume.py` 產生公開版，再覆蓋 `site/assets/resume.pdf` 與 `resume-en.pdf`。（產生時會自動壓縮 PDF）
- 丁點 3D 頁（`dotti-3d.html`）：模型用 gltf-transform 的 meshopt 壓縮（`npx @gltf-transform/cli@4.1.1 meshopt 原檔.glb 輸出.glb --level medium`，4.2 MB → 0.74 MB），仍以 base64 內嵌在網頁裡（Cloudflare 會壓縮，實際下載約 0.59 MB；拆成獨立 .glb 反而不會被 gzip）。載入時用 three.js 的 `MeshoptDecoder` 解壓。網站這份和 `專案/丁點/丁點 DOTTI 3D.html`（原始未壓縮版）不同，丁點那邊改模型後要重新壓縮再放過來。

## 搬到 Cloudflare Pages（2026-12-03）

發布平台從 GitHub Pages 換成 Cloudflare Pages：push 到 main 就自動上線，短網址改成真正的伺服器轉址，之後也能加履歷下載計數。網域 DNS 本來就在 Cloudflare。

**Cloudflare Pages 專案設定**（Workers & Pages → Create → Pages → Connect to Git）：

| 欄位 | 值 |
|---|---|
| 專案名稱 | `congyou-site`（https://congyou-site.pages.dev ；2026-12-04 起。舊專案 `congyou` 接的是 Congyou repo，已停用自動部署） |
| Repository | `congyouding/personal-site`（私人 repo；Cloudflare 只公開 `site/` 的內容） |
| Production branch | `main` |
| Framework preset | None |
| Build command | 留空 |
| Root directory（Advanced） | 留空（repo 根目錄就是這個專案） |
| Build output directory | `site` |
| Build watch paths（設定頁 → Builds） | 不用設（整個 repo 都是這個網站） |
| 繫結 | D1 `DB` → `portfolio-stats`（只綁正式環境） |

- `site/_redirects`：短網址、搬家頁面與 www 的轉址。目的地不寫 `.html`，因為 Cloudflare 會自動把 `xxx.html` 轉成 `xxx`。`npm run check:links` 會確認每個目的地都存在。
- `site/_headers`：加 `X-Frame-Options`、`Permissions-Policy`；`*.pages.dev` 測試網址加 `noindex`，只讓正式網域被收錄。
- 2026-12-03 已把 congyou727.com 切到 Cloudflare Pages（在 Pages 專案「自訂網域」加入，Cloudflare 自動把 8 筆 A／AAAA 換成一筆指向 `congyou.pages.dev` 的 CNAME）。**要退回 GitHub Pages**：刪掉那筆 CNAME，加回 A `185.199.108.153`、`.109.153`、`.110.153`、`.111.153` 和 AAAA `2606:50c0:8000::153`～`8003::153`（都用「僅 DNS」）。（公開 repo `congyouding.github.io` 已刪除，要退回得重建它並重新發布。）
- `www.congyou727.com` 要在 Pages 專案「自訂網域」加入，Cloudflare 會把 www 的 CNAME 改指 Pages；`_redirects` 不能依網域比對，所以 www→網域根是在網域 congyou727.com 的「規則 → 重新導向轉接規則」設的（規則名「從 WWW 重新導向轉接到根」：`https://www.congyou727.com/*` → `https://congyou727.com/${1}`，301，保留查詢字串）。這條規則不在 repo 裡，退回或重建時要自己再設。
- 快取：網域 congyou727.com 的「Caching → 設定 → 瀏覽器快取 TTL」要設「採用現有標頭」（2026-12-03 從 4 小時改過來）。設成固定時間會蓋掉 `_headers` 的 `Cache-Control: no-cache`，改版後訪客要等好幾小時才看得到。這個設定也不在 repo 裡。
- 改了 `style.css`、`i18n.js`、`menu.js`：把所有 HTML 引用它們的 `?v=日期` 一起改成當天日期，已經存了舊檔的瀏覽器才會馬上換新。

| 階段 | 內容 | 誰做 | 狀態 |
|---|---|---|---|
| 1 | 自動檢查＋GitHub Actions | Claude | 完成（PR #1、#2） |
| 2 | 建立 Pages 專案（名稱 `congyou`，https://congyou.pages.dev ），確認頁面、轉址、標頭正常 | Claude（用 Chrome 操作） | 完成 |
| 3 | `_redirects`、`_headers` | Claude | 完成 |
| 3b | 履歷下載計數（Pages Function＋D1，不存 IP、不用 cookie） | Claude | 完成（正式環境生效，見下方） |
| 3c | 頁尾隱私說明（著作權聲明下方一行，中英） | Claude | 完成 |
| 4 | 網域 congyou727.com 改指到 Pages、開 Web Analytics（自動注入） | Claude（用 Chrome 操作） | 完成（2026-12-03） |
| 5 | www 改指 Pages，並設 www→網域根 301（Cloudflare 重新導向轉接規則）；清掉 `deploy.ps1`、`make_links.py`、轉址小頁面、`CNAME`；刪公開 repo | Claude＋使用者（刪公開 repo 要使用者自己做） | 完成（2026-12-03，公開 repo 已刪除） |

### 履歷下載計數（2026-12-03）

- 有人打開 `/assets/resume.pdf` 或 `/assets/resume-en.pdf`（包含短網址 `/resume`、`/resume-en` 轉過去的）就記一次。
- 只存「日期（台灣時間）、檔名、次數」，**不存 IP、不用 cookie、不存瀏覽器資訊**。搜尋引擎爬蟲、LINE／Facebook 的連結預覽、PDF 閱讀器分段下載的後續片段不算。
- 程式：`functions/assets/[file].js`（入口）→ `lib/download-counter.js`（邏輯）；`site/_routes.json` 讓程式只在這兩個 PDF 上執行，其他檔案不經過程式。測試：`npm run test:functions`（已包含在 `npm run check`）。
- 資料庫：Cloudflare D1 `portfolio-stats`，綁定名稱 `DB`，**只綁正式環境**（預覽部署不計數）。表格定義在 `db/schema.sql`。
- 看數字：Cloudflare 後台 → 儲存空間和資料庫 → D1 → `portfolio-stats` → 主控台，貼上：

```sql
SELECT file, SUM(count) AS total FROM downloads GROUP BY file;
```

  或直接請 Claude 查。

### 私人後台 `/admin`（2026-12-03）

- 網址：`https://congyou727.com/admin`（切換網域前先用 `https://congyou.pages.dev/admin`）。版面是控制台式：深色頁首（LOGO 靠左，「回網站」「登出」靠右）→ 左側白色圓角選單卡（「網站數據」三頁＋「外部工具」連結，目前項目淡藍底）→ 右側撐滿，上方 4 張統計卡、下方兩欄（左 2/3 圖表與明細、右 1/3 排行清單），寬度 1100px 以下變單欄、860px 以下選單變橫排。點左側切換頁面（網址 `#h-visits`、`#h-search`、`#h-dl`）。三頁：**網站訪問人數**（今天與近 30 天瀏覽量、造訪次數、折線圖、14 天明細；右欄熱門頁面、訪客來源、國家／地區、裝置）、**搜尋表現**、**履歷下載**。顏色用網站的藍白灰。
- **三道鎖**（第三道見下方「自己的帳號密碼」）：① Cloudflare Access 擋在網址前面，只有指定的信箱能登入；② 程式（`lib/admin-stats.js` 的 `guard`）自己再驗一次 Access 的登入憑證。Access 沒設好時一律拒絕（回 503），資料不會外洩。頁面本身是靜態的、不含任何數字，也設了 `noindex`。測試：`scripts/test-admin.mjs`。
- 目前設定（2026-12-03）：Zero Trust 免費方案，團隊網域 `super-thunder-2a33.cloudflareaccess.com`；Access 應用程式 `portfolio-admin`，保護 `congyou-site.pages.dev`、`congyou.pages.dev`（舊專案）與 `congyou727.com` 的 `admin`、`admin/*`；原則 `only-owner`（Allow，電子郵件 = 站長信箱，用一次性驗證碼登入）。
- Pages 專案的環境變數（設定 → 變數與機密）：`ACCESS_TEAM_DOMAIN`（上面的團隊網域）、`ACCESS_AUD`（Access 應用程式的 AUD 標籤，在應用程式的「其他設定」裡）。這兩個不是機密，但沒設就不會顯示資料。**改了變數要重新部署才生效**（部署 → 該次部署 → 管理部署 → 重試部署）。
- **訪問人數**（`functions/admin/api/visits.js` → `lib/admin-visits.js`）：由後台伺服器端用 Cloudflare GraphQL Analytics API 讀 Web Analytics 的 `rumPageloadEventsAdaptiveGroups`（瀏覽量 = 頁面打開次數；造訪次數 = 一次逛站算一次）。本站不用 cookie，所以算不出「幾個不同的人」。熱門頁面、來源、國家、裝置用另一個查詢（失敗時只有右欄消失，每日數字照常）。需要再設三個環境變數，沒設時後台顯示「尚未設定」，不影響履歷下載數字：
  - `CF_ACCOUNT_ID`：Cloudflare 帳戶 ID（網址 `dash.cloudflare.com/` 後面那串，`f66f4608f26045526ad5c1132e087398`）。
  - `WEB_ANALYTICS_SITE_TAG`：Web Analytics 站點標籤 `4de6ea4ca9354f2d801ea9e706fa9bba`（就是每個頁面追蹤碼裡的 token，公開資訊）。
  - `ANALYTICS_API_TOKEN`：**機密**，要在「我的個人資料 → API 權杖 → 建立權杖 → 自訂權杖」建，權限只給「帳戶 → 帳戶分析 → 讀取」，資源限定這個帳戶；建完把值貼到 Pages 環境變數並選「加密」，不要寫進 repo 或聊天。
  - 這段程式的 GraphQL 查詢沒有用真的權杖試跑過（只有單元測試）；設好變數後如果後台顯示「讀不到訪問人數（…）」，括號裡是 Cloudflare 回的錯誤原因。
- **PostHog 網站統計**（2026-12-09 加，`site/analytics.js`）：流量、來源、點擊與熱點圖。設定是**無 cookie 模式**（`cookieless_mode: "always"`、`person_profiles: "never"`），不存 cookie 或 localStorage、不認人、不錄影；只在 `congyou727.com` 啟動，本機和 `*.pages.dev` 不送資料。所有公開頁（後台除外）在 `</head>` 前載入它。PostHog 專案 802318（US Cloud）已開「Enable cookieless tracking」和熱點圖；這兩個關掉資料會被丟掉。無 cookie 模式沒有國家資料（看 Cloudflare）。token `phc_` 開頭是公開的。
- **點擊與行為**（2026-12-09 加，`functions/admin/api/behavior.js` → `lib/admin-behavior.js`）：後台第 2 頁，用 PostHog 的 HogQL 查詢 API（`/api/projects/<id>/query/`）讀近 30 天：點擊（`$autocapture`）、每次造訪看幾頁、平均捲動深度（`$pageleave` 的 `$prev_pageview_max_scroll_percentage`）、連續狂點（`$rageclick`）、被點最多的按鈕和連結、第一頁與最後一頁、各頁捲動深度。只放 PostHog 才有的資料，流量總數看「網站訪問人數」。熱點圖本身到 PostHog 看（左側「外部工具」有連結）。需要兩個環境變數，沒設時後台顯示「尚未設定」：
  - `POSTHOG_PERSONAL_API_KEY`：**機密**，PostHog → Settings → Personal API keys 建立，專案只選 Default project、權限只給 Query: Read。
  - `POSTHOG_PROJECT_ID`：`802318`。`POSTHOG_HOST` 可不設（預設 `https://us.posthog.com`）。
  - 只有單元測試；設好後如果後台顯示「讀不到 PostHog 資料（…）」，括號裡是 PostHog 回的原因。
- **排除站長自己的瀏覽**（2026-12-09）：`site/analytics.js` 看到 localStorage `congyou-notrack=1` 就不載入 PostHog。打開過 `/admin` 的裝置會自動設；其他裝置（例如手機）在任一頁網址加 `?notrack` 一次就記住，加 `?track` 取消。這個標記只存在站長自己的瀏覽器，訪客端仍然不存任何東西。Cloudflare Web Analytics 不受影響（自己的瀏覽仍會算進「網站訪問人數」）。
- **搜尋表現**（`functions/admin/api/search.js` → `lib/admin-search.js`）：後台伺服器用 Google 服務帳戶讀 Search Console（近 28 天的點擊、曝光、點擊率、平均排名、熱門字詞與頁面）。Google 的資料晚 2 到 3 天，圖表只畫到有資料的最後一天。需要兩個環境變數，沒設時後台顯示「尚未設定」：
  - `GSC_SERVICE_ACCOUNT`：**機密**，服務帳戶的 JSON 金鑰整段內容。服務帳戶 `portfolio-admin@thermal-cathode-513101-a2.iam.gserviceaccount.com`，在 Google Cloud 專案 `thermal-cathode-513101-a2`（個人 Gmail、沒有組織）建立；另一個專案掛在自動建立的組織 `p92072718-org` 底下，組織政策禁止建立金鑰，所以不能用。
  - `GSC_SITE`：`sc-domain:congyou727.com`。
  - 服務帳戶要在 Search Console → 設定 → 使用者與權限加為「受限」使用者（只能讀）。
  - 金鑰外洩或要換時：Google Cloud → IAM 與管理 → 服務帳戶 → 金鑰，刪掉舊的、建新的，再更新 Pages 的變數並重試部署。
  - 同樣只有單元測試（用測試金鑰驗證簽出的憑證格式、查詢參數、錯誤處理），設好後如果後台顯示「讀不到搜尋資料（…）」，括號裡是 Google 回的原因。
- **第三道鎖：自己的帳號密碼**（2026-12-03 加，`functions/admin/_middleware.js` → `lib/admin-login.js`）：`/admin` 底下所有東西（頁面和 API）先過 Access，再要求帳號密碼。登入後的憑證是「工作階段 cookie」，關掉瀏覽器就失效；另外最多 12 小時一定要重登（有些瀏覽器的「還原上次分頁」會把工作階段 cookie 留著）。同一個 Access 信箱錯 5 次鎖 15 分鐘（記在 D1 的 `admin_login_fails` 表，只記信箱、次數、解鎖時間，不記 IP）。頁首有「登出」。
  - 三個環境變數都要選**機密**；少一個，整個後台就關閉（回 503）：`ADMIN_USER`（帳號，自己決定）、`ADMIN_PASS_HASH`、`ADMIN_SESSION_SECRET`。
  - 產生方法：在這個資料夾執行 `node scripts/hash-password.mjs`，輸入兩次密碼（至少 12 個字元；打字時看得到，輸入法要切成英文，做完輸入 `cls` 清畫面），它會印出 `ADMIN_PASS_HASH` 和新的 `ADMIN_SESSION_SECRET`。密碼本身不會存在任何地方，忘記了就重跑一次、換掉 `ADMIN_PASS_HASH`。
  - 換 `ADMIN_SESSION_SECRET` 會讓所有已登入的瀏覽器立刻登出。改了變數一樣要重試部署才生效。

## 自動檢查（2026-12-03 加入）

每次改到這個專案、開 PR 或推到 `main`，GitHub Actions 會自動執行（`.github/workflows/personal-site.yml`）。本機也能跑，第一次先在本資料夾安裝：

```powershell
npm ci
```

```powershell
npx playwright install chromium
```

之後改完網頁就執行：

```powershell
npm run check
```

```powershell
npm run check:a11y
```

| 檢查 | 程式 | 抓什麼 |
|---|---|---|
| HTML 語法 | `scripts/check-html.mjs`（html-validate） | 標籤結構、必要屬性。不管 DOCTYPE 大小寫和 inline style |
| 中英字典 | `scripts/check-i18n.mjs` | 頁面上有中文卻沒有英文對照（規則和 `i18n.js` 一樣：整段文字或 alt／aria-label／title 要完全對上 key）；字典裡沒用到的 key 只警告 |
| 內部連結 | `scripts/check-links.mjs` | 站內連結、圖片、短網址指向的檔案不存在，或 `#錨點` 找不到；`_redirects` 的目的地不存在或格式錯。外部網址不檢查 |
| sitemap | `scripts/check-sitemap.mjs` | sitemap 列了不存在的頁面，或公開頁面沒列（跳轉頁、noindex 頁不該列）；網址寫了 .html；頁面的 canonical、og:url 和 sitemap 不一致 |
| 敏感資料 | `scripts/check-sensitive.mjs` | 手機號碼、金鑰、私鑰。**信箱和 LINE ID 是刻意公開的，不會擋** |
| 無障礙 | `scripts/check-a11y.mjs`（axe＋Playwright） | WCAG 2.1 AA；每頁中英各測一次，首頁「聯絡我」「看履歷」選單展開後也測。嚴重問題算失敗，其他只警告 |

**已知問題**：目前沒有，所有頁面都受檢查把關。真的有暫時修不了的問題時，登記在 `check-html.mjs` 的 `KNOWN_ISSUES`、`check-sitemap.mjs` 的 `NOT_LISTED`、`check-a11y.mjs` 的 `SKIP` 或 `KNOWN`，並在這裡列出，修好後拿掉。

- 2026-12-03 修好的：左上角網站名稱的 `aria-label` 加上 CONGYOU；`dotti-3d.html` 補上 `<head>`、`lang`、`charset="utf-8"`、按鈕 `type`，並加 `noindex`（全螢幕 3D 檢視頁，不需要被搜尋引擎收錄）。`專案/丁點/丁點 DOTTI 3D.html` 也做了同樣的結構修正（不加 noindex）。

## 驗收紀錄（web-design-review，2026-11-30）
- 看過 1440（桌機）、768、375 寬度；沒有橫向捲動，圖片都載得到，PDF 與 3D 頁連結正常。
- 已修：移除沒有資訊的作品編號 01–04；LINE 示意卡標題列白字對比不足，改深橘 `#C2410C`；按鈕加按下回饋（減少動態時關閉）；3D 頁改開新分頁。
- 沒測：實機手機觸控、慢速網路。

## 英文版
- 英文名字用 Congyou Ding；新民高中譯為 Shin Min High School；證照乙級／丙級譯為 Level B／Level C。
- 「下載履歷 PDF」按下去會展開選單，可選中文版或英文版（英文模式顯示 Chinese／English）。
- 3D 模型頁（`dotti-3d.html`）沒有翻譯。

## 待補資料
- 丁點以個人名義創作，著作權屬作者個人；網站只介紹角色本身。
- 第二版：發展自己的風格（個人主色、字體、LOGO）。

## 心得與待改進
- 
