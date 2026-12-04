/* 中英切換：網頁原文是中文，按翻譯按鈕時用下面的對照表換成英文，再按一次換回中文。
   對照表的 key 必須和 HTML 裡的文字（去掉前後空白）完全一樣；改了網頁文字要同步改這裡。
   選過的語言記在瀏覽器（localStorage），換頁後維持同一種語言。 */
(function () {
  var EN = {
    /* 頁面標題 */
    "丁.｜丁琮祐的個人網站": "Ding. | Congyou Ding's personal site",
    "吉祥物 DOTTI 丁點｜丁琮祐": "DOTTI Mascot | Congyou Ding",
    "簡報自動生成技能｜丁琮祐": "Automated Slide Deck Skill | Congyou Ding",
    "每日科技新聞 LINE 推播｜丁琮祐": "Daily Tech News on LINE | Congyou Ding",
    "自建 Claude 技能庫｜丁琮祐": "My Claude Skill Library | Congyou Ding",

    /* 頁首 */
    "丁琮祐": "Congyou Ding",
    "丁琮祐的形象照": "Portrait of Congyou Ding",
    "工業設計與機械背景": "Industrial Design & Mechanical Engineering",
    "工業設計與機械製圖雙背景，熟悉 CMF、3D 建模、工程圖與包裝設計。也會用 Claude 與腳本把重複的工作自動化，做過簡報生成、新聞推播與網站，並推廣到團隊。":
      "Trained in both industrial design and mechanical drafting, with hands-on experience in CMF, 3D modeling, engineering drawings and packaging design. I also use Claude and scripts to automate repetitive work, having built slide generation, news alerts and a website, and rolled them out to my team.",
    "看履歷": "View résumé",
    "跳過": "Skip",
    "切換封面人物": "Switch the hero picture",
    "開啟音效": "Sound on",
    "丁點 DOTTI 的 3D 模型": "DOTTI, my 3D character",
    "聯絡我": "Contact me",
    "複製": "Copy",
    "中文版": "Chinese",
    "英文版": "English",

    /* 首頁 v3：選單、大標、數據卡、專長與作品 */
    "關於我": "About me",
    "產品外觀、包裝、品牌到角色，用 3D 建模把想法做出來。": "Product forms, packaging, branding and characters, brought to life in 3D.",
    "造型與 CMF": "Form and CMF",
    "3D 建模與工程圖": "3D modeling and drawings",
    "包裝與品牌": "Packaging and branding",
    "角色設計": "Character design",
    "簡報自動生成": "Slide generation",
    "排程推播": "Scheduled alerts",
    "Claude 技能": "Claude skills",
    "網站": "Websites",
    "本網站的文字、圖片、版面，以及原創角色「DOTTI 丁點」的造型、設定、3D 模型與貼圖，皆為丁琮祐創作並保有著作權；未經書面授權請勿重製、改作或商業使用，引用請註明出處。": "All text, images and layouts on this site, and the original character DOTTI (its design, profile, 3D model and stickers), are created and copyrighted by Congyou Ding. Do not copy, adapt or use them commercially without written permission, and credit the source when quoting.",
    "文中提及的 LINE、Claude、SolidWorks 等名稱與商標，屬各自權利人所有。": "LINE, Claude, SolidWorks and other names mentioned are trademarks of their respective owners.",
    "隱私：本站用 Cloudflare 統計瀏覽與履歷下載次數，只記總數，不使用 cookie，也不記錄你的 IP 或身分。": "Privacy: this site uses Cloudflare to count page views and résumé downloads. Only totals are kept: no cookies, and no IP address or other personal data.",
    "CONGYOU，丁琮祐的個人網站，回到頂端": "CONGYOU, Congyou Ding's personal site, back to top",
    "主選單": "Main menu",
    "設計": "Design",
    "AI 自動化": "AI Automation",
    "聯絡": "Contact",
    "把想法做出來，": "I turn ideas into things,",
    "也把方法分享出去。": "and share how\u00a0I do\u00a0it.",
    "看我做了什麼": "See what I've made",
    "14 個 AI 技能": "14 AI skills",
    "持續更新": "Always updating",
    "個自建 Claude 技能": "custom Claude skills",
    "輪吉祥物造型與命名提案": "rounds of mascot design and naming",
    "用 Claude 和腳本，把重複的工作交給電腦做。": "Using Claude and scripts to hand repetitive work to the computer.",

    /* 關於 */
    "關於": "About",
    "高雄科技大學工業設計系畢業的我，2025 年底進入現任公司擔任助理工程師，2026 年中升任副工程師。工作從拆圖、繪製工程圖開始，接著學機構設計；因為有工業設計背景，也接手包裝和品牌相關的設計。":
      "A graduate of the Department of Industrial Design at National Kaohsiung University of Science and Technology, I joined my current company as an assistant engineer at the end of 2025 and was promoted to associate engineer in mid-2026. I started by breaking down assemblies and drafting engineering drawings, then moved on to mechanism design. With my industrial design background, I also took on packaging and brand design.",
    "2026 年初主動把 Claude 和自動化工具導入部門的工作流程：把公司簡報規範寫成生成規則，一份簡報從 8 小時縮短到約 1 小時；也建了協作網頁，讓資料和進度集中在同一個地方。參加外部 AI 應用課程後，在部門內辦分享、帶同事實際操作，讓團隊一起用上這些工具。":
      "In early 2026 I took the initiative to bring Claude and automation tools into my department's workflow. I turned the company's presentation guidelines into generation rules, cutting a slide deck from 8 hours to about 1. I also built a collaboration site that keeps files and progress in one place. After an external course on applied AI, I ran sessions in my department and walked colleagues through hands-on practice so the whole team could use these tools.",
    "經歷": "Experience",
    "現任公司": "Current employer",
    "副工程師": "Associate Engineer",
    "2026 年中 至今": "Mid-2026 – present",
    "學歷": "Education",
    "國立高雄科技大學": "National Kaohsiung University of Science and Technology",
    "工業設計系": "Department of Industrial Design",
    "私立新民高級中學": "Shin Min High School",
    "製圖科": "Drafting Program",
    "證照": "Certifications",
    "電腦輔助機械設計製圖 乙級": "Computer-Aided Mechanical Design Drafting, Level B",
    "電腦輔助立體製圖 丙級": "Computer-Aided 3D Drafting, Level C",
    "技能": "Skills",
    "工程與設計軟體": "Engineering & Design Software",
    "SolidWorks、AutoCAD、Inventor、KeyShot、Illustrator、Photoshop、Blender":
      "SolidWorks, AutoCAD, Inventor, KeyShot, Illustrator, Photoshop, Blender",
    "AI 與自動化": "AI & Automation",
    "Claude、Claude Code、Python／PowerShell 腳本、LINE Messaging API 串接、Git 版本控制、HTML／CSS":
      "Claude, Claude Code, Python / PowerShell scripting, LINE Messaging API integration, Git version control, HTML / CSS",

    /* 作品列表 */
    "作品": "Work",
    "品牌視覺": "Brand Visuals",
    "吉祥物 DOTTI 丁點": "DOTTI Mascot",
    "個人原創角色，由網站 LOGO「丁.」的那一點長成。角色規範、3D 模型，以及靜態、動態 LINE 貼圖各 16 張。":
      "An original character of my own, grown from the dot in this site’s “丁.” logo: character guidelines, a 3D model, and 16 static plus 16 animated LINE stickers.",
    "查看設計過程": "See the design process",
    "AI 應用": "Applied AI",
    "簡報自動生成技能": "Automated Slide Deck Skill",
    "把企業視覺規範（VI）和簡報版型整理成結構化的生成規則，寫成 Claude 技能，丟進筆記和照片就產出符合格式的 PowerPoint，製作時間從 8 小時縮到 1 小時。":
      "I turned the corporate visual identity (VI) and slide layouts into structured generation rules packaged as a Claude skill. Give it notes and photos and it builds an on-brand PowerPoint deck, cutting the time from 8 hours to 1.",
    "查看製作流程": "See the workflow",
    "一份簡報的製作時間": "Time to make one deck",
    "以前": "Before",
    "現在": "Now",
    "自動化": "Automation",
    "每日科技新聞 LINE 推播": "Daily Tech News on LINE",
    "用 cron 排程在每個工作日早上 8 點自動執行：抓取 RSS 與網路新聞、由 AI 篩出重點，再透過 LINE Messaging API 推送 Flex 訊息，電腦開著就會自動跑完。":
      "A cron schedule runs it every weekday at 8 a.m.: it pulls RSS and web news, lets AI pick the highlights, and pushes a Flex message through the LINE Messaging API. It runs by itself while the computer is on.",
    "查看運作方式": "See how it works",
    "每日科技新聞重點": "Daily Tech Highlights",
    "軟體／產品更新": "Software / Product Updates",
    "AI 工作流": "AI Workflow",
    "自建 Claude 技能庫": "My Claude Skill Library",
    "把反覆做的工作拆成 14 個模組化的 Claude 技能，分 6 類管理；原始檔集中在一處，用一支同步腳本自動部署，修改一次就全部生效。":
      "I broke recurring tasks into 14 modular Claude skills in 6 categories. The source files live in one place and a single sync script deploys them, so one edit updates everything.",
    "查看技能清單": "See the skill list",
    "簡報/": "slides/",
    "網頁/": "web/",
    "工具與自動化/": "tools/",
    "履歷/": "resume/",
    "14 個技能・6 類": "14 skills · 6 categories",

    /* 頁尾 */
    "臺中市，臺灣": "Taichung, Taiwan",
    "© 2026 丁琮祐　版權所有": "© 2026 Congyou Ding. All rights reserved.",
    "著作權聲明": "Copyright Notice",
    "。": ".",
    "、": ", ",

    /* 詳細頁共用 */
    "回到主頁": "Back to home",
    "CONGYOU，回到首頁": "CONGYOU, home",

    /* 404 */
    "找不到這個頁面｜丁琮祐": "Page Not Found | Congyou Ding",
    "找不到這個頁面": "Page not found",
    "網址可能打錯了，或這個頁面已經移除。": "The address may be mistyped, or this page has been removed.",
    "看作品": "See my work",

    /* 丁點（原名福比） */
    "個人原創角色。源自「丁.」後面那一點，有一天長出了身體，成了「丁點」。它只有一丁點大，點子卻很多，腦袋一轉就有新想法。呆毛尾端那顆藍點，是它原本的樣子；英文名 DOTTI 取自 dot。":
      "An original character of mine. It began as the dot after “丁.”, and one day grew a body and became DOTTI (丁點, “a tiny bit”). It is tiny, but full of ideas: give its head a spin and a new one pops out. The blue dot at the tip of its curl is what it used to be; the name DOTTI comes from “dot”.",
    "丁點：白色水滴造型角色，頭頂呆毛尾端一點藍色，眨眼表情":
      "DOTTI: a white droplet-shaped character with a blue tip on the curl atop its head, winking",
    "我做了什麼": "What I did",
    "造型與命名：整隻角色是一條沒有尖角的封閉外框，呆毛尾端的藍點和 LOGO「丁.」的點是同一個記號，配色沿用網站的深藍與藍。":
      "Design and naming: the whole character is one closed outline with no sharp corners; the blue dot on its curl is the same mark as the dot in the “丁.” logo, and the colors follow the site’s navy and blue.",
    "角色規範：以呆毛內圓半徑為單位定比例、三圓規則畫呆毛、最小 24 px 的簡化版本。":
      "Character guidelines: proportions based on the inner radius of the head curl, a three-circle rule for drawing the curl, and a simplified version for sizes down to 24 px.",
    "三視圖、表情包、3D 模型（實體公仔 69 × 77 × 45 mm）。":
      "Turnaround views, an expression set and a 3D model (physical figure: 69 × 77 × 45 mm).",
    "LINE 靜態、動態貼圖各 16 張，符合 LINE Creators Market 規格；自我介紹影片 16:9 與 9:16 兩版。":
      "16 static and 16 animated LINE stickers that meet LINE Creators Market specs, plus a self-introduction video in 16:9 and 9:16.",
    "在新分頁打開 3D 互動模型": "Open the interactive 3D model in a new tab",
    "（可拖曳旋轉、切換視角）": " (drag to rotate or switch views)",
    "LINE 貼圖": "LINE Stickers",
    "LOGO 與標準字": "Logo & Wordmark",
    "丁點 LOGO：「丁」字右下角的點換成丁點，右邊是標準字 dotti 與丁點": "DOTTI logo: DOTTI sits where the dot of “丁” used to be, with the “dotti” wordmark on the right",
    "丁點 LOGO 反白版，用在深藍底": "DOTTI logo, reversed version for dark blue backgrounds",
    "LOGO 與標準字：把「丁.」的藍點換成丁點，配上圓體小寫 dotti，i 的點就是呆毛尾端那顆藍點。":
      "Logo and wordmark: DOTTI takes the place of the blue dot in “丁.”, paired with a rounded lowercase “dotti” whose i-dot is the blue dot on its curl.",
    "開心": "Happy",
    "謝謝": "Thank you",
    "驚訝": "Surprised",
    "無言": "Speechless",
    "思考": "Thinking",
    "加油": "You can do it",
    "難過": "Sad",
    "生氣": "Angry",
    "害羞": "Shy",
    "想睡": "Sleepy",
    "喜歡": "Love it",
    "讚": "Thumbs up",
    "嗨": "Hi",
    "笑到哭": "Laughing so hard I'm crying",
    "蛤": "Huh?",

    /* 簡報技能 */
    "簡報製作時間": "Time to make a deck",
    "8 小時": "8 hours",
    "1 小時": "1 hour",

    /* 新聞推播 */
    "LINE 推播訊息的版面示意：橘色標題列，下方每則新聞有類別、標題與一句重點":
      "Mock-up of the LINE message: an orange header bar, then each story with a category, headline and one-line summary",
    "日期與星期": "Date and weekday",
    "新聞標題": "Headline",
    "一句繁中重點": "One-line summary in Chinese",
    "具體更新了什麼": "What exactly changed",
    "機器人": "Robotics",
    "今日觀察：一句話總結趨勢": "Today's take: the trend in one sentence",

    /* 技能庫 */
    "分類": "Category",
    "簡報": "Slides",
    "網頁": "Web",
    "品牌與吉祥物": "Brand & Mascots",
    "工具與自動化": "Tools & Automation",
    "履歷": "Résumé",
    "公司專屬": "Company-specific",

    /* 作品案例頁（tech-news、slide-builder、claude-skills） */
    "每個工作日早上 8 點，自動把前一天的科技新聞整理成重點，推送到我的 LINE。":
      "Every weekday at 8 a.m., yesterday's tech news is summarized and pushed to my LINE automatically.",
    "科技新聞散在十幾個網站與社群，每天手動瀏覽、去掉重複和業配，大約要花 30–40 分鐘，還常漏掉重要消息。":
      "Tech news is scattered across a dozen sites and social feeds. Browsing them by hand and weeding out duplicates and sponsored posts took 30–40 minutes a day, and important stories still slipped through.",
    "我把整理的工作交給 Claude 和排程，自己只看整理好的結果。":
      "I handed the sorting to Claude and a schedule, and now I only read the finished summary.",
    "專案背景與痛點":
      "Background & problem",
    "觸發":
      "Trigger",
    "排程觸發器":
      "Scheduler",
    "平日 08:00（台北時間）自動喚醒，週一涵蓋週末三天。":
      "Wakes up at 08:00 Taipei time on weekdays; Monday runs cover the weekend.",
    "資料抓取":
      "Fetch",
    "RSS 與網頁抓取":
      "RSS & web fetching",
    "讀取科技新報、INSIDE、TechCrunch、IEEE Spectrum 等 RSS，抓不到的來源用網頁搜尋補。":
      "Reads RSS from TechNews, INSIDE, TechCrunch, IEEE Spectrum and more, and fills gaps with web search.",
    "AI 處理":
      "AI",
    "篩選與結構化摘要":
      "Filtering & summaries",
    "Claude 合併同一事件、依影響與新穎性評分、排除業配，輸出固定格式的摘要。":
      "Claude merges duplicate stories, scores them by impact and novelty, drops sponsored posts and writes summaries in a fixed format.",
    "推播":
      "Delivery",
    "LINE Messaging API":
      "LINE Messaging API",
    "組成分類上色的 Flex 訊息，透過官方帳號推送。":
      "Builds a color-coded Flex message and pushes it through an official account.",
    "接收":
      "Receive",
    "LINE 手機通知":
      "LINE notification",
    "早上打開 LINE 就看到 5–8 則重點，點標題看原文。":
      "5–8 highlights waiting in LINE each morning; tap a headline for the source.",
    "系統運作架構":
      "System architecture",
    "排程自動化":
      "Scheduled automation",
    "cron 設定「0 8 * * 1-5」（台北時區），每次都在全新的執行環境跑完整流程，不靠人工觸發。":
      "A cron schedule (0 8 * * 1-5, Taipei time) runs the full flow in a fresh environment each time, with no manual trigger.",
    "資料抓取與清洗":
      "Fetching & cleaning",
    "從 RSS 取標題、連結與發布時間，只留時間範圍內的新聞，再去除重複。":
      "Pulls titles, links and publish times from RSS, keeps only stories in the time window and removes duplicates.",
    "結構化 Prompt 摘要":
      "Structured prompt summaries",
    "提示詞規定分類、評分標準與輸出格式；未證實的消息標上「傳聞」。":
      "The prompt defines categories, scoring rules and the output format; unconfirmed stories are tagged as rumors.",
    "訊息推播與資安":
      "Delivery & security",
    "只開放推送給自己的工具權限；新聞內文一律當資料、不當指令，避免提示詞注入。":
      "Only the push-to-self tools are allowed, and article text is always treated as data, never as instructions, to prevent prompt injection.",
    "核心技術棧":
      "Tech stack",
    "每日閱讀時間":
      "Daily reading time",
    "從逐站瀏覽變成看一則整理好的訊息。":
      "From browsing site by site to reading one curated message.",
    "平日自動執行": "Runs every weekday",
    "電腦開著就會自動跑完，不需要手動操作。": "Runs by itself while the computer is on; nothing to do by hand.",
    "可延伸到其他用途": "Room to grow",
    "同一套做法可以改成競品監控或團隊日報。":
      "The same setup can become competitor tracking or a team daily report.",
    "實際效益":
      "Results",
    "作品導覽":
      "Project navigation",
    "上一個作品":
      "Previous project",
    "下一個作品":
      "Next project",
    "把公司的視覺規範（VI）寫成生成規則，丟進筆記和照片，就產出符合格式、可以直接修改的 PowerPoint。":
      "The company visual identity (VI) written as generation rules: drop in notes and photos, get an on-brand PowerPoint you can edit.",
    "在 PowerShell 執行同步技能腳本：14 個技能依分類同步完成，公司專屬的 3 個名稱已遮蔽":
      "Running the skill sync script in PowerShell: all 14 skills synced by category, with the 3 company-only names masked",
    "用簡報技能產生的 AI 應用課程分享簡報：封面、AI 三階段、說明書與 RAG、AI Agent 四頁":
      "AI course sharing deck generated by the slide skill: cover, three stages of AI, manuals and RAG, and AI agents",
    "出差報告、拜訪紀錄、教育訓練分享，過去都要手動套範本、一頁頁對齊排版，一份簡報要 8 小時。不同同事做出來的顏色、字級和版面也不一致，常偏離公司的視覺規範（VI）。":
      "Trip reports, client visit notes and training decks all had to be built by hand from the template, aligning every slide one by one: about 8 hours per deck. Colors, type sizes and layouts also varied from person to person and often drifted from the corporate VI.",
    "輸入":
      "Input",
    "非結構化素材":
      "Unstructured input",
    "會議筆記、技術草稿、照片、錄音逐字稿或舊簡報。":
      "Meeting notes, technical drafts, photos, transcripts or old decks.",
    "資訊架構":
      "Structure",
    "大綱與版型匹配":
      "Outline & layout matching",
    "Claude 拆解內容、排出大綱，依每頁的內容類型挑對應版型。":
      "Claude breaks down the content, drafts an outline and picks a layout for each slide by content type.",
    "規範約束":
      "Rules",
    "套用公司 VI":
      "Apply the company VI",
    "強制套用公司的顏色、字級與版面規則，每頁只放必要的標籤。":
      "Company colors, type sizes and layout rules are enforced, with only the labels each slide needs.",
    "編譯生成":
      "Build",
    "Python 生成腳本":
      "Python build script",
    "python-pptx 依版型計算每個物件的座標與尺寸，畫出整份簡報。":
      "python-pptx calculates the position and size of every object and draws the whole deck.",
    "產出":
      "Output",
    "原生可編輯 .pptx":
      "Editable .pptx",
    "轉成縮圖檢查溢字與對齊，確認後交付。":
      "Renders thumbnails to check overflow and alignment before delivery.",
    "把規範寫成文件":
      "Rules written down",
    "把 VI 與版型寫成 Markdown 規範書和版型速查表，人和 AI 讀的是同一份規則。":
      "The VI and layouts are written up as a Markdown spec and layout cheat sheet, so people and AI follow the same rules.",
    "依內容挑版型":
      "Layout by content",
    "依內容的關係（流程、對照、時間軸、數據）對應版型，寫成結構化的 JSON 內容檔。":
      "Maps content relationships (process, comparison, timeline, data) to layouts and writes a structured JSON content file.",
    "產出原生 .pptx":
      "Native .pptx output",
    "精準控制物件座標、字級與顏色，產出同事能直接修改的 PowerPoint。":
      "Precisely controls object positions, type sizes and colors, producing PowerPoint files colleagues can edit directly.",
    "產出後自動檢查":
      "Automatic check",
    "產生整份縮圖總覽，逐頁檢查溢字、對齊與空白後才交付。":
      "Generates a thumbnail overview and checks every slide for overflow, alignment and gaps before delivery.",
    "單份簡報製作時間":
      "Time per deck",
    "從一整天縮短到一小時。":
      "From a full day down to an hour.",
    "個步驟":
      "steps",
    "個技能":
      "skills",
    "每個工作日":
      "every weekday",
    "種延伸方向":
      "more uses",
    "個分類":
      "categories",
    "依用途分類管理":
      "Grouped by purpose",
    "簡報、網頁、品牌與吉祥物、工具與自動化等，要找哪個技能一眼就知道。":
      "Slides, web, branding and mascot, tools and automation, and more, so any skill is easy to find.",
    "從筆記到可編輯的 .pptx":
      "From notes to an editable .pptx",
    "輸入、拆大綱、套 VI、生成、出圖檢查。":
      "Input, outline, apply the VI, generate, check the thumbnails.",
    "跨部門視覺一致":
      "Consistent across teams",
    "大家用同一套規則產出，不同人做的簡報看起來也一致。":
      "Everyone builds from the same rules, so decks from different people look consistent.",
    "套規則":
      "rule set",
    "公司專屬/":
      "company/",
    "公司設計系統、簡報範本（不公開）":
      "Company design system & slide templates (private)",
    "品牌與吉祥物/":
      "brand/",
    "Deploy Script":
      "Deploy Script",
    "一鍵同步腳本":
      "One-click sync script",
    "改完技能後執行一次，自動掃描所有分類資料夾。":
      "Run it once after editing; it scans every category folder.",
    "skills 資料夾結構":
      "skills folder structure",
    "校驗":
      "Validate",
    "格式校驗":
      "Format check",
    "每個技能都要有 SKILL.md、名稱不可重複，不符合就中止，不會部署壞掉的版本。":
      "Every skill needs a SKILL.md and a unique name; otherwise the sync stops before anything broken ships.",
    "部署":
      "Deploy",
    "同步到使用位置":
      "Sync to where it runs",
    "鏡像同步到專案的 .claude/skills；加參數也同步到使用者全域目錄，任何資料夾都能用。":
      "Mirrors into the project's .claude/skills; with a flag it also syncs to the user-level folder so skills work anywhere.",
    "把反覆做的工作寫成 14 個 Claude 技能，集中管理、用 Git 記錄每次修改，一支腳本就能同步到所有專案。":
      "Repeated work written as 14 Claude skills, kept in one place, tracked in Git, and synced to every project by one script.",
    "好用的提示詞散在不同對話裡，很難重複使用；換電腦或換專案時要手動複製設定檔，常常搞不清楚哪一份才是最新版。":
      "Good prompts were scattered across chats and hard to reuse. Switching computers or projects meant copying config files by hand, and it was never clear which copy was the latest.",
    "系統架構與目錄設計":
      "Architecture & folder design",
    "模組化架構設計":
      "Modular architecture",
    "一個技能只做一件事（單一職責），依用途分類；通用技能不寫死任何公司格式，公司專屬的另外放。":
      "Each skill does one job (single responsibility) and is grouped by purpose; generic skills never hard-code a company format, and company-specific ones live separately.",
    "自動化同步部署":
      "Automated sync & deploy",
    "一支 CLI 腳本負責校驗與鏡像同步，不必手動逐一複製。":
      "One CLI script validates and mirrors everything, so nothing is copied by hand.",
    "版本控制":
      "Version control",
    "每次修改都有紀錄，可以比對差異、隨時還原（Rollback）。":
      "Every change is tracked, so I can diff versions and roll back at any time.",
    "分享給團隊":
      "Shared with the team",
    "把技能的做法整理成部門內部分享，帶同事實際操作。":
      "I turned the approach into internal sessions and walked colleagues through it hands-on.",
    "標準化作業程序":
      "Standard procedures",
    "散在對話裡的做法，整理成 14 個可以重複使用的技能。":
      "Know-how scattered across chats, turned into 14 reusable skills.",
    "全部":
      "All",
    "一次同步":
      "One sync",
    "改一個地方，專案和全域目錄同步更新。":
      "Change it in one place; the project and global folders update together.",
  };

  var KEY = "portfolio-lang";
  var ATTRS = ["alt", "aria-label", "title"];
  var texts = [];
  var attrs = [];
  var zhTitle = document.title;

  function collect() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode && n.parentNode.nodeName;
        if (p === "SCRIPT" || p === "STYLE") return NodeFilter.FILTER_REJECT;
        return EN.hasOwnProperty(n.nodeValue.trim()) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    var n;
    while ((n = walker.nextNode())) texts.push({ node: n, zh: n.nodeValue });
    document.querySelectorAll("[alt],[aria-label],[title]").forEach(function (el) {
      if (el.classList.contains("lang-btn")) return;
      ATTRS.forEach(function (a) {
        var v = el.getAttribute(a);
        if (v && EN.hasOwnProperty(v.trim())) attrs.push({ el: el, attr: a, zh: v });
      });
    });
  }

  function apply(lang) {
    var en = lang === "en";
    texts.forEach(function (t) {
      if (!en) { t.node.nodeValue = t.zh; return; }
      var key = t.zh.trim();
      var lead = t.zh.slice(0, t.zh.indexOf(key)).replace(/　/g, " ");
      var tail = t.zh.slice(t.zh.indexOf(key) + key.length).replace(/　/g, " ");
      t.node.nodeValue = lead + EN[key] + tail;
    });
    attrs.forEach(function (a) {
      a.el.setAttribute(a.attr, en ? EN[a.zh.trim()] : a.zh);
    });
    document.title = en ? (EN[zhTitle] || zhTitle) : zhTitle;
    document.documentElement.lang = en ? "en" : "zh-Hant";
    document.querySelectorAll(".lang-btn").forEach(function (b) {
      b.setAttribute("aria-label", en ? "切換成中文" : "Switch to English");
      b.setAttribute("title", en ? "中文" : "English");
      b.setAttribute("aria-pressed", en ? "true" : "false");
    });
  }

  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function save(lang) {
    try { localStorage.setItem(KEY, lang); } catch (e) { /* 無痕模式等情況存不了，照樣切換 */ }
  }

  collect();
  var current = saved() === "en" ? "en" : "zh";
  apply(current);
  document.querySelectorAll(".lang-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      current = current === "en" ? "zh" : "en";
      save(current);
      apply(current);
    });
  });
})();
