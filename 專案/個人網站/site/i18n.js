/* 中英切換：網頁原文是中文，按翻譯按鈕時用下面的對照表換成英文，再按一次換回中文。
   對照表的 key 必須和 HTML 裡的文字（去掉前後空白）完全一樣；改了網頁文字要同步改這裡。
   選過的語言記在瀏覽器（localStorage），換頁後維持同一種語言。 */
(function () {
  var EN = {
    /* 2026-12-22 設計課、丁點影片製作、丁點發布管控、頁尾分組（設計課與示範的動態文字寫在 lesson.js、case-*.js） */
    "找我": "Contact me",
    "看丁點": "Follow DOTTI",
    "影音製作": "Video making",
    "丁點影片，從分鏡到成片怎麼做": "Making a DOTTI video, from storyboard to final cut",
    "六個步驟各用什麼工具，還有一個倒水鏡頭改了哪裡。": "The tool behind each of the six steps, and what changed in one pouring shot.",
    "影片專區": "Videos",
    "看更多": "See more",
    "最新一集": "Latest",
    "敬請期待": "Coming soon",
    "第 3 集": "Episode 3",
    "設計師怎麼解決問題？": "How do designers solve problems?",
    "拿一支會滴水的壺嘴，示範解決問題的四步。": "Four steps to solve a problem, tried out on a dripping kettle spout.",
    "為什麼有些東西一看就會用？": "Why are some things easy to use at first sight?",
    "從一扇常被推錯的門，看懂好設計怎麼溝通。": "How good design communicates, seen through a door people keep pushing the wrong way.",
    "影音": "Video",
    "丁點影片製作": "Making DOTTI videos",
    "丁點影片製作｜丁琮祐": "Making DOTTI Videos | Congyou Ding",
    "從腳本、配音到 3D 動畫，六個步驟做出一支影片。": "Script, voice and 3D animation: one video in six steps.",
    "查看製作過程": "See how it's made",
    "系統": "System",
    "丁點發布管控": "DOTTI publishing planner",
    "丁點發布管控｜丁琮祐": "DOTTI Publishing Planner | Congyou Ding",
    "一頁看完今天要做什麼、影片排在哪天、做到哪一步。": "One page for today's tasks, video dates and progress.",
    "把丁點的排程和進度，放進同一頁": "Putting DOTTI's schedule and progress on one page",
    "影片排在哪天、做到哪一步、今天要做什麼，都在同一頁。改一支影片的日期，同主題的另一支會跟著改。": "Video dates, progress and today's tasks all sit on one page. Change the date of one video and the other one on the same topic moves too.",
    "怎麼把自己的工作流程變成一個小系統，還有怎麼決定哪些東西不要放。": "How to turn your own workflow into a small system, and how to decide what to leave out.",
    "排程": "Schedule",
    "示範資料，可以操作": "Sample data, try it",
    "提前一週": "Earlier",
    "延後一週": "Later",
    "復原": "Undo",
    "丁點的影片要發到 YouTube、Instagram 和 Threads，短片和長片又在不同天。只記日期不夠，還要知道每支做到哪一步。": "DOTTI's videos go to YouTube, Instagram and Threads, and short and long videos come out on different days. Dates alone weren't enough; I also needed to know how far along each one was.",
    "與其把行事曆、待辦和影片清單分開記，不如讓它們看同一份資料。改一個地方，其他頁面就跟著更新。": "Instead of keeping a calendar, a to-do list and a video list apart, I let them read the same data. Change it in one place and every page updates.",
    "系統分成 5 頁，每頁只回答一個問題：": "The system has 5 pages, and each one answers a single question:",
    "今天": "Today",
    "待辦": "To-dos",
    "日期": "Dates",
    "製作": "Production",
    "進度": "Progress",
    "其他事": "Other work",
    "報告": "Reports",
    "回顧": "Review",
    "七天一條線": "Seven days in a row",
    "點哪一天，就看那天的待辦和要發的影片。": "Pick a day to see its to-dos and the videos going out.",
    "拖動改日期": "Drag to change dates",
    "同一個主題的短片和長片綁在一起，一起移動。": "The short and long videos on one topic are linked and move together.",
    "八個階段": "Eight stages",
    "從企劃到定版，照上架日倒推每一步的期限。": "From planning to final version, each deadline is counted back from the release date.",
    "其他專案": "Other projects",
    "影片以外的待辦也放進來，不用再開另一份清單。": "To-dos beyond video live here too, so there's no second list to keep.",
    "整理發布紀錄和每週回顧。": "Collects what was posted and a weekly review.",
    "功能越加越多，畫面變滿": "More features, more clutter",
    "只收合，不刪資料。製作頁只看本週，其他需要時再打開。": "Fold things away without deleting data. The production page shows only this week; the rest opens when needed.",
    "改了短片，忘了改長片": "Moved the short video, forgot the long one",
    "用主題把兩支綁在一起，拖一支，另一支跟著動。": "Link the two by topic, so dragging one moves the other.",
    "先寫下每天會問的問題": "Write down the questions you ask every day",
    "一個問題做成一頁，問不到的就先不做。": "Make one page per question, and skip what nobody asks.",
    "一份資料，多種看法": "One set of data, many views",
    "日期、進度和待辦讀同一份資料，才不會對不起來。": "When dates, progress and to-dos read the same data, they never disagree.",
    "行事曆、待辦、影片進度，": "Calendar, to-dos and video progress went from ",
    "分開記": "separate lists",
    "同一頁": "one page",
    "。改一個日期，": ". Change one date and ",
    "相關的影片一起動": "the related videos move with it",
    "一個鏡頭": "One shot",
    "從寫腳本到輸出成片，每一步交給一個工具，也寫下換掉的工具和原因。": "From script to final cut, each step gets one tool. I also note the tools I dropped and why.",
    "一支影片要經過哪六步、各用什麼工具，還有分鏡畫好以後會再改哪些地方。": "The six steps behind a video, the tool for each one, and what still changes after the storyboard is done.",
    "一個鏡頭，從分鏡到成片": "One shot, from storyboard to final cut",
    "「欸！真的不滴了！」這句台詞只有幾秒，畫面要讓人一眼看到水沒有繞回壺身。": "The line “Hey, it really stopped dripping!” lasts only a few seconds, so you have to see at a glance that the water no longer runs back down the kettle.",
    "手和藍色袖口很大，比壺嘴還搶眼。": "The big hand and blue cuff draw more attention than the spout.",
    "分鏡": "Storyboard",
    "手縮小，袖口改成深色，視線回到壺嘴。": "A smaller hand and a dark cuff bring the eye back to the spout.",
    "成片": "Final cut",
    "3D 鏡頭先算好，字幕和版面再用網頁疊上去。": "3D shots are rendered first, then captions and layout go on top as a web page.",
    "做 3D 鏡頭：水壺、水流和丁點的動作。": "Makes the 3D shots: the kettle, the water and DOTTI's movements.",
    "上面的倒水鏡頭就是用 Blender 算圖，再用網頁疊上字幕。": "The pouring shot above was rendered in Blender, with captions added as a web page.",
    "試過沒採用": "Tried, not used",
    "一樣是「網頁寫畫面、逐格算成 MP4」。早期的原子筆短片試過，現在的丁點影片用自己寫的截圖流程。": "Same idea of building frames as a web page and rendering them to MP4. I tried it on the early pen short; DOTTI's videos now use my own capture script.",
    "手太搶眼": "The hand stole the show",
    "手縮小，藍色袖口改成深色。": "Made the hand smaller and the blue cuff dark.",
    "水的顏色太淡": "The water was too pale",
    "水改成更深的藍，在深色背景上也看得清楚。": "Changed the water to a deeper blue that stands out on the dark background.",
    "分鏡：手拿水壺倒水": "Storyboard: a hand pouring from a kettle",
    "左右拉動，比較分鏡和成片": "Drag left or right to compare the storyboard and final cut",


    /* 2026-12-22 BPM 內部系統作品頁 */
    "簽核與 ERP 內部系統｜丁琮祐": "Approvals & ERP Internal System | Congyou Ding",
    "簽核與 ERP 內部系統": "Approvals & ERP internal system",
    "內部系統": "Internal system",
    "簽核、人資、進銷存和專案，接在同一套網頁裡。": "Approvals, HR, inventory and projects, connected in one web app.",
    "看導覽影片": "Watch the tour",
    "特色": "Highlights",
    "完整導覽": "Full tour",
    "一套網頁，接起簽核、人資、進銷存和專案": "One web app for approvals, HR, inventory and projects",
    "給中小企業自己架設的內部系統範本，假單、訂單、薪資、報修都在同一個地方走完。": "A self-hosted internal system template for small businesses. Leave, orders, payroll and repair requests all run in one place.",
    "一套內部系統怎麼讓資料只存一次、台灣薪資法規要注意哪些地方，以及怎麼和 AI 工具一起把系統做出來、測到能上線。": "How an internal system can store data just once, what to watch for in Taiwan's payroll rules, and how to build and test it with AI tools until it is ready to launch.",
    "60 秒系統導覽影片：一張訂單、一張假單從頭走到尾": "60-second system tour: one order and one leave request from start to finish",
    "60 秒看重點，播放影片": "60-second tour, play video",
    "60 秒看重點": "60-second tour",
    "60 秒精華版。畫面裡的公司與人名都是示範資料。": "60-second cut, in Chinese. The company and people shown are sample data.",
    "在小公司，請一天假要填紙本、等主管簽名，人資再打進薪資系統；接一張訂單，業務開一次報價、倉管改一次 Excel 庫存、會計再打一次應收。": "In a small company, a day off means a paper form, a manager's signature, then HR typing it into payroll. For one order, sales writes a quote, the warehouse edits an Excel sheet, and accounting enters the receivable again. ",
    "同一件事被抄三次": "The same thing gets copied three times",
    "，月底還常常對不起來。": ", and the numbers often still don't match at month-end.",
    "與其買好幾套各自獨立的軟體，不如做一套": "Instead of buying several separate programs, I built one web app where ",
    "資料只存一次": "data is stored only once",
    "的網頁。假單核准後薪資自動扣，訂單出貨後庫存自動減，人不用再當資料的搬運工。": ". Approved leave adjusts payroll and shipped orders reduce stock, so nobody has to carry data around by hand.",
    "簽核": "Approvals",
    "簽核中心": "Approval center",
    "人資": "HR",
    "人資薪資": "HR & payroll",
    "進銷存與客戶": "Inventory & CRM",
    "專案": "Projects",
    "專案工單": "Projects & tickets",
    "測試": "Testing",
    "模擬公司試用": "Mock-company trials",
    "假單、加班、報銷、自訂表單，流程可以自己拉，主管用手機就能核准。": "Leave, overtime, expenses and custom forms, with workflows you can design yourself. Managers approve on their phones.",
    "打卡、特休、勞健保、二代健保、扣繳憑單，核准的假單直接進薪資。": "Clock-in, annual leave, labor and health insurance, supplementary premiums and tax statements. Approved leave goes straight into payroll.",
    "商機、報價、訂單、出貨、庫存、應收接成一條線，出貨就扣庫存、產生應收。": "Leads, quotes, orders, shipping, stock and receivables in one line. Shipping reduces stock and creates the receivable.",
    "追專案進度，客戶不用帳號就能線上報修，工單自動進來。": "Track project progress. Customers can report issues without an account, and tickets come in automatically.",
    "和 AI 工具一起開發，再用 5 家虛構公司輪流試用，逐項補齊上線會遇到的問題。": "Built with AI tools, then tried out with five fictional companies to find and fix problems a real launch would hit.",
    "一句話查數字": "Ask for a number in one sentence",
    "右下角的 AI 助理直接問「這個月營收多少」，答案附比較、前 5 名，還能匯出 Excel": "Ask the AI assistant \"What is this month's revenue?\" The answer comes with comparisons and a top five, and exports to Excel.",
    "台灣法規內建": "Taiwan rules built in",
    "勞健保級距、二代健保補充保費、扣繳憑單、銀行薪轉檔都照台灣規定算": "Covers insurance brackets, supplementary premiums, tax statements and bank payroll files used in Taiwan.",
    "跨系統自動接": "Everything is connected",
    "假單核准就進薪資，訂單出貨就扣庫存、產生應收，不用重打": "Approved leave reaches payroll, and shipped orders update stock and receivables. No retyping.",
    "手機就能用": "Works on your phone",
    "手機核准、打卡、報修，加到桌面像 App，LINE 收通知": "Approve, clock in and report issues by phone. Add it to the home screen like an app and get LINE notifications.",
    "資料在自己手上": "Your data stays with you",
    "架在公司自己的電腦，自動備份、一鍵還原，每個人只看得到該看的": "Runs on the company's own computer with automatic backup, one-click restore and access control.",
    "薪資規則又多又細": "Payroll rules are many and detailed",
    "勞健保級距、二代健保、扣繳都照公告寫成規則，再用模擬公司的薪資單反覆試算，改版後重算一次比對有沒有跑掉。": "I turned the published rules into code, tested them on mock-company payslips, and recalculate after each release to catch any drift.",
    "每家公司的簽核流程都不一樣": "Every company approves things differently",
    "做成可以自己拉的流程設計器，關卡、代理人都能改，不用改程式。": "I made a workflow designer where steps and deputies can be changed without touching code.",
    "功能變多，選單越來越亂": "More features, messier menus",
    "收成「簽核中心、ERP、專案工單」三個入口，一鍵切換。": "Grouped everything into three areas (Approvals, ERP, Projects) with a one-click switch.",
    "AI 回答的數字可能算錯": "AI can get numbers wrong",
    "AI 只負責聽懂問題，數字一律由系統照報表計算，答案旁邊還能按「不對」回報。": "AI only interprets the question. The system calculates every number from its reports, and users can flag a wrong answer.",
    "先畫資料怎麼流": "Draw how data flows",
    "從一張單據開始，畫出它會經過哪些人、改到哪些資料。": "Start from one form and map who handles it and what data it changes.",
    "一次做一個模組": "Build one module at a time",
    "每做完一塊就實測，確定沒問題再接下一塊。": "Test each piece for real before adding the next.",
    "用假公司跑一個月": "Run a fictional company for a month",
    "編一家虛構公司，把請假、出貨、發薪完整走一遍。": "Invent a company and run its leave, shipping and payroll from start to finish.",
    "錄一支導覽影片": "Record a tour video",
    "錄的過程會逼你把流程走順，也最容易讓別人看懂。": "Recording forces you to smooth out the flow, and it is the easiest way to show others.",
    "3 分鐘完整版": "Full 3-minute version",
    "在 YouTube 觀看": "Watch on YouTube (in Chinese)",
    "假單、訂單從申請到入帳，": "Leave and orders, from request to payment, ",
    "在同一套網頁走完": "run in one web app",
    "，資料": ", with data ",
    "只存一次": "stored only once",
    "。可以架在公司自己的電腦上，": ". It can run on the company's own computer, so ",
    "資料留在自己手上": "your data stays with you",

    /* 2026-12-08 工具組合包頁、作品頁流程條 */
    "寫之前先看 Kurzgesagt、iFixit 這類影片怎麼開場、怎麼剪，再照「短片不放開場重點、長片丁點先講 10 秒」的規則寫。": "Before writing, I study how videos like Kurzgesagt and iFixit open and cut, then follow my rules: no opening summary in shorts, and DOTTI speaks first for 10 seconds in long videos.",
    "工具組合包": "Toolkit",
    "比例規則": "Proportion rules",
    "三視圖與 3D": "Views & 3D",
    "貼圖與影片": "Stickers & video",
    "可拖曳旋轉、切換視角": "Drag to rotate or switch views",
    "腳本": "Script",
    "AI 工具": "AI tools",
    "配音": "Voice",
    "畫面": "Visuals",
    "逐格輸出": "Frame render",
    "字幕": "Captions",
    "合成": "Final mix",
    "先決定要講什麼、每段幾秒、丁點什麼時候出來。": "Decide what to say, how long each part runs, and when DOTTI appears.",
    "AI 工具＋線上文件": "AI tools + online docs",
    "我在用": "In use",
    "寫腳本和分鏡，逐句排好畫面與配音。": "Writes the script and storyboard, matching visuals and voice line by line.",
    "我怎麼用": "How I use it",
    "丁點的聲音每集都要一樣。": "DOTTI has to sound the same in every episode.",
    "付費 API・有免費額度": "Paid API, free tier",
    "把逐句台詞念成丁點的聲音。": "Reads each line in DOTTI's voice.",
    "挑了 3 種接近舊版配音的聲線比對音高，選定一組後固定不換，語氣寫成「明亮、調皮、像在分享發現」。": "I compared the pitch of 3 voices close to the old one, locked one in for good, and described the tone as “bright, playful, like sharing a discovery.”",
    "網頁 3D：場景、燈光、鏡頭，丁點的 3D 模型也直接放進來。": "3D on the web: scene, lights and camera, with DOTTI's 3D model dropped right in.",
    "「丁點拆原子筆」短片的零件爆炸圖，就是 three.js 場景加上網頁字幕。": "The exploded view in the “DOTTI takes apart a pen” short is a three.js scene with web captions.",
    "把網頁畫面一格一格算成影片。": "Turns the web page into video, one frame at a time.",
    "開瀏覽器逐格截圖，不用開剪輯軟體。": "Opens a browser and captures every frame, with no editing software.",
    "配音對上字幕，順便抓唸錯的字。": "Lines up captions with the voice and catches misread words.",
    "從配音抓出每個字的時間，自動對字幕；再跟稿子比，唸錯就重做。": "Gets the timing of every word from the voice track to place captions, then checks it against the script and redoes any misread line.",
    "合音軌、調響度、出封面。": "Mixes audio, sets loudness and exports the cover.",
    "LGPL／GPL": "LGPL / GPL",
    "把逐格畫面接成影片，合上配音和配樂，最後出 IG 和 YouTube 兩種尺寸。": "Joins the frames into a video, adds voice and music, and exports sizes for both IG and YouTube.",
    "換掉的工具": "Tools I dropped",
    "免費、上手快，但中文長句常常念到一半失敗，商用授權也要另外確認。換成 Gemini TTS。": "Free and quick to start, but long Chinese sentences often failed halfway, and commercial use needed a separate license check. Replaced with Gemini TTS.",
    "外部配音平台": "External voice platform",
    "每句都要手動產生再下載，聲線設定也沒留紀錄。改成用 API 直接產，參數記下來每集共用。": "Every line had to be generated and downloaded by hand, and the voice settings weren't saved. Now I generate through the API and reuse the same settings every episode.",
    /* 頁面標題 */
    "丁.｜丁琮祐的個人網站": "Ding. | Congyou Ding's personal site",
    "吉祥物 DOTTI 丁點｜丁琮祐": "DOTTI Mascot | Congyou Ding",
    "簡報自動生成技能｜丁琮祐": "Automated Slide Deck Skill | Congyou Ding",
    "每日科技新聞 LINE 推播｜丁琮祐": "Daily Tech News on LINE | Congyou Ding",
    "自建 AI 工具技能庫｜丁琮祐": "My AI Tool Skill Library | Congyou Ding",

    /* 頁首 */
    "丁琮祐": "Congyou Ding",
    "丁琮祐的形象照": "Portrait of Congyou Ding",
    "工業設計與機械背景": "Industrial Design & Mechanical Engineering",
    "看履歷": "View résumé",
    "跳過": "Skip",
    "切換封面人物": "Switch the hero picture",
    "開啟音效": "Sound on",
    "丁點 DOTTI 的 3D 模型": "DOTTI, my 3D character",
    "複製": "Copy",
    "中文版": "Chinese",
    "英文版": "English",

    /* 首頁 v3：選單、大標、數據卡、專長與作品 */
    "關於我": "About me",
    "包裝與品牌": "Packaging and branding",
    "簡報自動生成": "Slide generation",
    "AI 工具技能": "AI tool skills",
    "本網站的文字、圖片、版面，以及原創角色「DOTTI 丁點」的造型、設定、3D 模型與貼圖，皆為丁琮祐創作並保有著作權；未經書面授權請勿重製、改作或商業使用，引用請註明出處。": "All text, images and layouts on this site, and the original character DOTTI (its design, profile, 3D model and stickers), are created and copyrighted by Congyou Ding. Do not copy, adapt or use them commercially without written permission, and credit the source when quoting.",
    "文中提及的 LINE、SolidWorks 等名稱與商標，屬各自權利人所有。": "LINE, SolidWorks and other names mentioned are trademarks of their respective owners.",
    "隱私：本站用 Cloudflare 和 PostHog 統計瀏覽、點擊與履歷下載次數，不使用 cookie，也不記錄你的 IP 或身分。": "Privacy: this site uses Cloudflare and PostHog to count page views, clicks and résumé downloads. No cookies, and no IP address or other personal data.",
    "CONGYOU，丁琮祐的個人網站，回到頂端": "CONGYOU, Congyou Ding's personal site, back to top",
    "主選單": "Main menu",
    "設計": "Design",
    "AI 自動化": "AI Automation",
    "聯絡": "Contact",
    "把想法做出來，": "I turn ideas into things,",
    "也把方法分享出去。": "and share how\u00a0I do\u00a0it.",
    "看我做了什麼": "See what I've made",
    "持續更新": "Always updating",

    /* 關於 */
    "關於": "About",
    "副工程師": "Associate Engineer",
    "工業設計系": "Department of Industrial Design",
    "技能": "Skills",
    "AI 與自動化": "AI & Automation",

    /* 作品列表 */
    "作品": "Work",
    "品牌視覺": "Brand Visuals",
    "吉祥物 DOTTI 丁點": "DOTTI Mascot",
    "查看設計過程": "See the design process",
    "AI 應用": "Applied AI",
    "簡報自動生成技能": "Automated Slide Deck Skill",
    "查看製作流程": "See the workflow",
    "一份簡報的製作時間": "Time to make one deck",
    "以前": "Before",
    "現在": "Now",
    "自動化": "Automation",
    "每日科技新聞 LINE 推播": "Daily Tech News on LINE",
    "查看運作方式": "See how it works",
    "每日科技新聞重點": "Daily Tech Highlights",
    "軟體／產品更新": "Software / Product Updates",
    "AI 工作流": "AI Workflow",
    "自建 AI 工具技能庫": "My AI Tool Skill Library",
    "查看技能清單": "See the skill list",
    "流程/": "workflows/",
    "簡報/": "slides/",
    "網頁/": "web/",
    "工具與自動化/": "tools/",
    "履歷/": "resume/",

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
    "丁點：白色水滴造型角色，頭頂呆毛尾端一點藍色，眨眼表情":
      "DOTTI: a white droplet-shaped character with a blue tip on the curl atop its head, winking",
    "我做了什麼": "What I did",
    "在新分頁打開 3D 互動模型": "Open the interactive 3D model in a new tab",
    "LINE 貼圖": "LINE Stickers",
    "LOGO 與標準字": "Logo & Wordmark",
    "丁點 LOGO：「丁」字右下角的點換成丁點，右邊是標準字 dotti 與丁點": "DOTTI logo: DOTTI sits where the dot of “丁” used to be, with the “dotti” wordmark on the right",
    "丁點 LOGO 反白版，用在深藍底": "DOTTI logo, reversed version for dark blue backgrounds",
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
    "觸發":
      "Trigger",
    "排程觸發器":
      "Scheduler",
    "RSS 與網頁抓取":
      "RSS & web fetching",
    "AI 處理":
      "AI",
    "AI 工具合併同一事件、依影響與新穎性評分、排除業配，輸出固定格式的摘要。":
      "An AI tool merges duplicate stories, scores them by impact and novelty, drops sponsored posts and writes summaries in a fixed format.",
    "推播":
      "Delivery",
    "LINE Messaging API":
      "LINE Messaging API",
    "接收":
      "Receive",
    "早上打開 LINE 就看到 5–8 則重點，點標題看原文。":
      "5–8 highlights waiting in LINE each morning; tap a headline for the source.",
    "作品導覽":
      "Project navigation",
    "上一個作品":
      "Previous project",
    "下一個作品":
      "Next project",
    "把公司的視覺規範（VI）寫成生成規則，丟進筆記和照片，就產出符合格式、可以直接修改的 PowerPoint。":
      "The company visual identity (VI) written as generation rules: drop in notes and photos, get an on-brand PowerPoint you can edit.",
    "用簡報技能產生的 AI 應用課程分享簡報：封面、AI 三階段、說明書與 RAG、AI Agent 四頁":
      "AI course sharing deck generated by the slide skill: cover, three stages of AI, manuals and RAG, and AI agents",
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
    "規範約束":
      "Rules",
    "套用公司 VI":
      "Apply the company VI",
    "編譯生成":
      "Build",
    "Python 生成腳本":
      "Python build script",
    "產出":
      "Output",
    "原生可編輯 .pptx":
      "Editable .pptx",
    "依內容挑版型":
      "Layout by content",
    "產出原生 .pptx":
      "Native .pptx output",
    "個步驟":
      "steps",
    "個技能":
      "skills",
    "每個工作日":
      "every weekday",
    "依用途分類管理":
      "Grouped by purpose",
    "套規則":
      "rule set",
    "公司專屬/":
      "company/",
    "公司設計系統、簡報範本（不公開）":
      "Company design system & slide templates (private)",
    "品牌與吉祥物/":
      "brand/",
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
    "部署":
      "Deploy",
    "同步到使用位置":
      "Sync to where it runs",
    "全部":
      "All",
    "一次同步":
      "One sync",

    /* 2026-12 改版：首頁、作品內頁（實作紀錄） */
    "紀錄": "Notes",
    "在這裡，": "Here you'll find",
    "看見我的": "my ",
    "設計與實作日常": "everyday design and making",
    "／": "/",
    "我是工業設計出身的工程師。平常畫圖、建模，也熱衷用 AI 與自動化工具簡化繁瑣流程。這裡記錄我的設計作品、實戰筆記與影音分享，歡迎隨意逛逛。": "I'm an engineer with an industrial design background. I draw and model in 3D, and I love using AI and automation to cut out tedious work. This is where I keep my design work, hands-on notes and videos. Feel free to look around.",
    "看最新紀錄": "See latest notes",
    "設計與機構實作": "Design and mechanical work",
    "AI 工作流實驗": "AI workflow experiments",
    "影音與思考筆記": "Videos and thinking notes",
    "最新紀錄": "Latest notes",
    "把簡報規範寫成 AI 工具技能，8 小時變 1 小時": "Turning slide guidelines into an AI tool skill: 8 hours down to 1",
    "把視覺規範拆成規則，讓 AI 照格式做簡報。": "Breaking visual guidelines into rules so AI builds decks to format.",
    "閱讀紀錄": "Read note",
    "設計實作": "Design work",
    "丁點怎麼從 LOGO 的一個點長出來": "How DOTTI grew out of a dot in my logo",
    "從 41 輪提案，一路做到 3D 和 LINE 貼圖。": "From 41 rounds of proposals all the way to 3D and LINE stickers.",
    "每天早上 8 點，讓 LINE 送來科技新聞": "Tech news delivered to LINE at 8 every morning",
    "排程＋AI 挑重點，自動推到 LINE。": "A schedule plus AI picks the highlights and pushes them to LINE.",
    "從 LOGO「丁.」的一點長出來的角色，有 3D 模型和 32 張 LINE 貼圖。": "A character grown from the dot in my logo, with a 3D model and 32 LINE stickers.",
    "把簡報規範寫成 AI 工具技能，一份從 8 小時縮到 1 小時。": "Slide guidelines written as an AI tool skill: one deck went from 8 hours to 1.",
    "每個工作日早上 8 點，AI 挑好重點推到 LINE。": "Every weekday at 8 a.m., AI picks the highlights and sends them to LINE.",
    "工作流": "Workflow",
    "把常做的工作寫成多種 AI 工具技能，改一次全部同步。": "Everyday tasks written as AI tool skills; edit once and everything syncs.",
    "喜歡把東西做出來：產品、角色，或省時間的小工具。": "I like making things: products, characters, or small tools that save time.",
    "大學": "University",
    "高科大工業設計系": "Industrial Design, NKUST",
    "學建模與工程圖，考到機械製圖乙級。": "Learned 3D modeling and drafting; earned the Level B mechanical drafting certificate.",
    "進到現任公司": "Joined my current company",
    "從工程圖做起，後來接手包裝與品牌。": "Started with engineering drawings, then took on packaging and branding.",
    "2026 年初": "Early 2026",
    "開始用 AI 工具": "Started using AI tools",
    "簡報規範寫成技能，8 小時變 1 小時。": "Wrote slide guidelines as a skill: 8 hours down to 1.",
    "丁點誕生": "DOTTI is born",
    "LOGO 的一個點，長成 3D 角色和貼圖。": "A dot in the logo became a 3D character and stickers.",
    "副工程師，持續記錄": "Associate Engineer, still writing it down",
    "邊做設計，邊記錄 AI 工作流實驗。": "Designing, and logging my AI workflow experiments along the way.",
    "篩選作品": "Filter work",
    "回到作品": "Back to work",
    "起因": "Why I started",
    "我怎麼想": "How I thought about it",
    "做法": "How I built it",
    "卡關與解法": "Problems and fixes",
    "你也可以這樣用": "Try it yourself",
    "成果": "Result",
    "我把公司的視覺規範整理成 AI 看得懂的規則。現在丟進筆記和照片，就能做出符合格式、可以直接修改的 PowerPoint。": "I turned my company's visual guidelines into rules AI can follow. Now I drop in notes and photos and get an on-format PowerPoint I can edit directly.",
    "讀完你會知道": "What you'll learn",
    "怎麼把排版規範寫成 AI 能照做的規則、讓 AI 依內容挑版型、交出去前怎麼自動檢查溢字和對齊。": "How to write layout guidelines as rules AI can follow, let AI pick layouts by content, and automatically check overflow and alignment before handing a deck over.",
    "出差報告、拜訪紀錄、教育訓練分享，以前都要手動套範本、一頁頁對齊，一份簡報要花我 8 小時。每個人做出來的顏色、字級和版面也不太一樣，常常偏離公司的視覺規範。": "Trip reports, visit notes, training decks: I used to apply the template by hand and align every page, and one deck took me 8 hours. Everyone's colors, type sizes and layouts came out a little different, often off the company guidelines.",
    "與其要每個人都記住規範，不如把規範寫一次，讓 AI 每次都照做。這樣不管誰做，出來的簡報都一樣。": "Instead of asking everyone to remember the guidelines, write them down once and let AI follow them every time. Then every deck comes out the same, whoever makes it.",
    "整個流程分成 5 步，從一堆筆記到一份能直接改的簡報：": "The flow has 5 steps, from a pile of notes to a deck you can edit directly:",
    "讓 AI 工具拆解內容、排出大綱，再依每頁的內容類型挑版型。": "An AI tool breaks down the content, drafts an outline, then picks a layout for each page by content type.",
    "照公司的顏色、字級與版面規則排，每頁只放必要的標籤。": "Pages follow the company's color, type and layout rules, with only the labels each page needs.",
    "用 python-pptx 依版型算出每個物件的位置和大小，畫出整份簡報。": "python-pptx works out each object's position and size from the layout and draws the whole deck.",
    "先轉成縮圖檢查溢字和對齊，沒問題才交出去。": "It's rendered to thumbnails to check overflow and alignment before it goes out.",
    "AI 每次排出來都不一樣": "AI's layout changed every time",
    "把規範和版型寫成 Markdown 規範書和版型速查表，人和 AI 讀的是同一份規則。": "Wrote the guidelines and layouts as a Markdown rulebook and layout cheat sheet, so people and AI read the same rules.",
    "內容和版型對不上": "Content didn't fit the layout",
    "先判斷內容是流程、對照、時間軸還是數據，再對應到版型，寫成結構化的 JSON 內容檔。": "First decide whether content is a process, comparison, timeline or data, map it to a layout, and write it as a structured JSON content file.",
    "字太多，擠出框外": "Too much text overflowing boxes",
    "產出後自動轉成縮圖總覽，逐頁檢查溢字、對齊和空白，再交出去。": "After generating, it's turned into a thumbnail overview and checked page by page for overflow, alignment and gaps before handover.",
    "同事拿到檔案改不動": "Colleagues couldn't edit the file",
    "用 python-pptx 產出原生 .pptx，每個物件都能直接在 PowerPoint 裡改。": "python-pptx outputs a native .pptx, so every object can be edited in PowerPoint.",
    "把公司的顏色、字級、版面整理成一份文件，越具體越好。": "Put your company's colors, type sizes and layouts into one document. The more specific, the better.",
    "把規範寫下來": "Write down the guidelines",
    "寫下每種版型適合放什麼內容，例如流程、對照、時間軸。": "Note what each layout is for, such as process, comparison or timeline.",
    "列出常用版型": "List your common layouts",
    "先排大綱、選版型，再生成檔案。": "Outline and pick layouts first, then generate the file.",
    "讓 AI 先排大綱": "Let AI outline first",
    "把成品轉成縮圖整份看過一次，溢字和對齊最容易出錯。": "Render the result as thumbnails and look through it once. Overflow and alignment are where it usually goes wrong.",
    "交出去前一定要看": "Always check before sending",
    "現在一份簡報": "A deck now takes",
    "就能做完，以前要": " to finish; it used to take",
    "。整個流程只有": ". The whole flow has just",
    "，大家用": ", and with",
    "，誰做出來都長得一樣。": ", every deck looks the same no matter who makes it.",
    "5 個步驟": "5 steps",
    "同一套規則": "one set of rules",
    "這篇的段落": "Sections in this post",
    "成品": "Results",
    "我的原創角色。「丁.」後面那一點，有一天長出了身體，就成了丁點。它只有一丁點大，點子卻很多；英文名 DOTTI 取自 dot。": "My original character. One day the dot after “丁.” grew a body and became DOTTI. It's tiny but full of ideas; the name comes from “dot”.",
    "怎麼讓角色和 LOGO 共用同一個記號、用比例規則把造型固定下來、從角色規範一路做到 3D 和 LINE 貼圖。": "How to make a character share one mark with a logo, lock its shape with proportion rules, and go from a character guide to 3D and LINE stickers.",
    "我想要一個能代表網站的角色，而不只是一個 LOGO。前後提了 41 輪造型和命名，才定下現在的丁點。": "I wanted a character to represent my site, not just a logo. It took 41 rounds of design and naming to settle on DOTTI.",
    "與其另外設計一隻吉祥物，不如讓它從 LOGO 長出來。呆毛尾端那顆藍點，就是原本「丁.」的點，看到角色就會想到網站。": "Rather than design a separate mascot, I let it grow out of the logo. The blue dot at the tip of its hair curl is the dot from “丁.”, so the character brings the site to mind.",
    "整隻角色是一條沒有尖角的封閉外框，配色沿用網站的深藍與藍。": "The whole character is one closed outline with no sharp corners, in the site's navy and blue.",
    "造型": "Shape",
    "造型與命名": "Design and naming",
    "以呆毛內圓半徑當單位定比例，呆毛用三圓規則畫。": "Proportions use the inner radius of the hair curl as the unit; the curl is drawn with a three-circle rule.",
    "規範": "Guide",
    "角色規範": "Character guide",
    "把「丁.」的藍點換成丁點，配上圓體小寫 dotti，i 的點就是那顆藍點。": "The blue dot in “丁.” becomes DOTTI, paired with a rounded lowercase “dotti” whose i-dot is that same blue dot.",
    "品牌": "Brand",
    "畫出三視圖和表情，做成 3D 模型，實體公仔 69 × 77 × 45 mm。": "Drew three views and expressions, built a 3D model, and made a 69 × 77 × 45 mm figure.",
    "立體": "3D",
    "三視圖與 3D 模型": "Three views and 3D model",
    "靜態、動態貼圖各 16 張，自我介紹影片做了 16:9 和 9:16 兩版。": "16 static and 16 animated stickers, plus an intro video in 16:9 and 9:16.",
    "應用": "Use",
    "LINE 貼圖與影片": "LINE stickers and video",
    "角色和 LOGO 看不出關係": "Character and logo looked unrelated",
    "讓呆毛尾端的藍點和「丁.」的點用同一個記號。": "Made the blue dot on the hair curl the same mark as the dot in “丁.”.",
    "不同尺寸畫出來比例跑掉": "Proportions drifted at different sizes",
    "縮到很小就看不清楚": "Hard to read when tiny",
    "另外做最小 24 px 的簡化版本。": "Made a separate simplified version for sizes down to 24 px.",
    "貼圖上架有規格限制": "Sticker store has strict specs",
    "照 LINE Creators Market 的規格做靜態、動態各 16 張。": "Made 16 static and 16 animated stickers to LINE Creators Market specs.",
    "在既有的 LOGO 裡找一個記號，當角色的起點。": "Find a mark in your existing logo to start the character from.",
    "從 LOGO 找起點": "Start from the logo",
    "用一個尺寸當單位，比例就不會越畫越歪。": "Use one measurement as the unit so proportions don't drift.",
    "把比例寫成規則": "Write proportions as rules",
    "先確認縮到很小還認得出來。": "Check it's still recognizable when tiny.",
    "先做最小版": "Make the smallest version first",
    "規範定好再做 3D、貼圖和影片。": "Finish the guide before 3D, stickers and video.",
    "規範定了再延伸": "Guide first, then expand",
    "從 LOGO 的": "From",
    "，長成有": " in the logo, it grew into a character with a",
    "和自我介紹影片的角色，前後提了": " and an intro video, after",
    "造型和命名。": " of design and naming.",
    "一個點": "a single dot",
    "3D 模型": "3D model",
    "32 張 LINE 貼圖": "32 LINE stickers",
    "41 輪": "41 rounds",
    "每個工作日早上 8 點，自動把前一天的科技新聞整理成重點，推到我的 LINE。": "Every weekday at 8 a.m., the previous day's tech news is boiled down to highlights and pushed to my LINE.",
    "怎麼用排程讓 AI 每天自動做事、怎麼讓 AI 挑出新聞重點、怎麼安全地把結果推到 LINE。": "How to have AI run on a daily schedule, pick out news highlights, and push results to LINE safely.",
    "科技新聞散在十幾個網站和社群，每天自己逛、去掉重複和業配，大概要花 30–40 分鐘，還常漏掉重要消息。": "Tech news is spread across a dozen sites and feeds. Browsing them myself and weeding out repeats and sponsored posts took 30–40 minutes a day, and I still missed important stories.",
    "整理新聞其實是固定流程：抓、篩、摘要、送出。固定流程就交給排程和 AI 工具，我只看整理好的結果。": "Sorting news is a fixed routine: fetch, filter, summarize, send. A fixed routine can go to a schedule and an AI tool; I just read the result.",
    "平日 08:00（台北時間）自動喚醒，週一會涵蓋週末三天。": "Wakes at 08:00 Taipei time on weekdays; Monday covers the whole weekend.",
    "讀科技新報、INSIDE、TechCrunch、IEEE Spectrum 等 RSS，抓不到的來源用網頁搜尋補。": "Reads RSS from TechNews, INSIDE, TechCrunch, IEEE Spectrum and more, and fills gaps with web search.",
    "抓取": "Fetch",
    "篩選與摘要": "Filter and summarize",
    "組成分類上色的 Flex 訊息，用官方帳號推送。": "Builds a color-coded Flex message and sends it from an official account.",
    "手機通知": "Phone alert",
    "同一件事好幾家都在報": "Same story from many outlets",
    "讓 AI 工具合併同一事件，再依影響和新穎性評分。": "An AI tool merges duplicate stories, then scores them by impact and novelty.",
    "業配和沒證實的消息": "Sponsored and unconfirmed news",
    "排除業配；沒證實的消息標上「傳聞」。": "Sponsored posts are dropped; unconfirmed news is tagged “rumor”.",
    "新聞內文可能夾帶指令": "Articles may hide instructions",
    "內文一律當資料、不當指令，避免提示詞注入；LINE 也只開放推給自己的權限。": "Article text is always treated as data, never instructions, to block prompt injection; the LINE account can only push to me.",
    "週末的新聞會漏掉": "Weekend news got missed",
    "週一那次涵蓋週末三天。": "Monday's run covers all three days.",
    "先列你每天會看的網站，有 RSS 的最好抓。": "List the sites you read daily; those with RSS are easiest.",
    "列出固定來源": "List your sources",
    "篩選標準和輸出格式寫進提示詞。": "Put the filter criteria and output format in the prompt.",
    "寫清楚標準": "Spell out the criteria",
    "固定時間自動跑，不靠人工觸發。": "Run it at a fixed time, not by hand.",
    "交給排程": "Put it on a schedule",
    "推到 LINE 這種你每天一定會打開的地方。": "Send it somewhere you open every day, like LINE.",
    "送到常看的地方": "Send it where you look",
    "每天看新聞的時間，從": "My daily news time went from",
    "變成": " to",
    "。每個工作日": ". Every weekday at",
    "自動送到 LINE，同一套做法也能改成": "it lands in LINE automatically, and the same setup can become",
    "或": " or",
    "40 分鐘": "40 minutes",
    "3 分鐘": "3 minutes",
    "競品監控": "competitor monitoring",
    "團隊日報": "a team digest",
    "把常做的工作寫成 AI 工具技能｜丁琮祐": "Turning everyday work into AI tool skills | Congyou Ding",
    "把常做的工作寫成 AI 工具技能": "Turning everyday work into AI tool skills",
    "我把反覆做的工作寫成 AI 工具技能，集中放在一個地方，用一支腳本同步到所有專案。": "I write repeated work as AI tool skills, keep them in one place, and sync them to every project with one script.",
    "怎麼把好用的提示詞變成能重複用的技能、技能怎麼分類才好找、用一支腳本同步到所有地方的做法。": "How to turn good prompts into reusable skills, organize skills so they're easy to find, and sync them everywhere with one script.",
    "好用的提示詞散在不同對話裡，很難重複使用。換電腦或換專案時要手動複製設定檔，常常搞不清楚哪一份才是最新版。": "Good prompts were scattered across chats and hard to reuse. Switching computers or projects meant copying config files by hand, and I often lost track of which was newest.",
    "一個技能只做一件事，原始檔只放一個地方，其他地方都用同步的。這樣改一次，全部都會更新。": "Each skill does one thing, the source lives in one place, and everywhere else is synced. Edit once and everything updates.",
    "同步": "Sync",
    "每個技能都要有 SKILL.md、名稱不能重複，不符合就中止。": "Every skill needs a SKILL.md and a unique name, or the sync stops.",
    "同步到專案的技能資料夾；加參數也同步到使用者全域目錄，任何資料夾都能用。": "Syncs to the project's skills folder; with a flag it also syncs to the user-level folder so any folder can use it.",
    "技能越寫越多，找不到": "Too many skills to find",
    "依用途分類：簡報、網頁、品牌與吉祥物、工具與自動化等。": "Grouped by purpose: slides, web, brand and mascot, tools and automation, and more.",
    "公司格式混進通用技能": "Company formats leaked into general skills",
    "通用技能不寫死任何公司格式，公司專屬的另外放。": "General skills hard-code no company format; company-specific ones live separately.",
    "同步到壞掉的版本": "Syncing a broken version",
    "同步前先校驗，格式不對就中止，不會部署壞掉的版本。": "It validates before syncing and stops on bad formats, so a broken version never goes out.",
    "手動複製很容易漏": "Manual copying missed things",
    "改用一支 PowerShell 腳本，一次同步到專案和全域目錄。": "Switched to one PowerShell script that syncs to the project and user folders at once.",
    "常貼的提示詞存成檔案，不要只留在對話裡。": "Save prompts you reuse as files, not just in chats.",
    "存下好用的提示詞": "Save your good prompts",
    "拆小一點，比較好維護也好組合。": "Keep them small: easier to maintain and combine.",
    "一個技能一件事": "One skill, one job",
    "分類清楚，要找哪個一眼就知道。": "Clear categories make any skill easy to spot.",
    "依用途分資料夾": "Folder by purpose",
    "原始檔只放一個地方，其他都靠腳本同步。": "Keep the source in one place and sync the rest with a script.",
    "用腳本同步": "Sync with a script",
    "散在對話裡的做法，整理成": "Know-how scattered across chats, organized into",
    "，依用途": ", with",
    "。改": ". Change",
    "，專案和全域目錄就一起更新；這套做法也整理成部門內部分享，帶同事一起用。": " and the project and user folders update together. I also turned this into internal sessions to get colleagues using it.",
    "多種技能": "many skills",
    "分類管理": "categories by purpose",
    "一個地方": "one place",
    "在 GitHub 看公開的技能": "See the public skills on GitHub",
    "在 PowerShell 執行同步技能腳本：技能依分類同步完成，公司專屬的 3 個名稱已遮蔽": "Running the skill sync script in PowerShell: skills synced by category, with 3 company-specific names hidden",
    /* 首頁橫滑清單按鈕（由首頁腳本產生，所以 i18n.js 要放在它後面載入） */
    "可左右捲動的清單": "Scrollable list",
    "上一個": "Previous",
    "下一個": "Next",

    /* 3D 互動模型頁 dotti-3d.html */
    "丁點 DOTTI 3D": "DOTTI 3D | Congyou Ding",
    "丁點": "",
    "69 × 77 × 45 mm · 霧面軟膠": "69 × 77 × 45 mm · matte soft vinyl",
    "© 2026 丁琮祐 版權所有，未經授權不得重製或使用": "© 2026 Congyou Ding. All rights reserved.",
    "拖曳旋轉 · 滾輪縮放": "Drag to rotate · Scroll to zoom",
    "載入模型中…": "Loading model…",
    "視角": "View",
    "正面": "Front",
    "側面": "Side",
    "背面": "Back",
    "自動旋轉": "Spin",
    "呼吸": "Breathe",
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
