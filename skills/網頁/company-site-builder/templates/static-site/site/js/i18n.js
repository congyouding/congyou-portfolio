/* 中英切換：中文原文 → 英文對照。改了頁面中文，要同步改這裡的 key。[佔位] 不翻。選的語言存在 localStorage。 */
(function () {
  var EN = {
    // 共用介面（範本內建）。公司自己的文案另外加在最下面，[佔位] 不翻
    "首頁": "Home", "產品介紹": "Products", "最新消息": "News", "關於我們": "About", "聯絡我們": "Contact", "詢價": "Get a quote",
    "選單": "Menu", "主選單": "Main menu", "麵包屑": "Breadcrumb", "快速連結": "Quick links", "回頂端": "Back to top", "法律資訊": "Legal",
    "隱私權保護政策": "Privacy Policy", "使用條款": "Terms of Use", "版權所有": "All rights reserved.",
    "看規格與案例": "Specs & cases", "全部消息": "All news", "全部": "All", "分類": "Category", "公司消息": "Company", "展覽活動": "Events", "技術分享": "Tech notes", "回最新消息": "Back to news",
    "常用材質": "Materials", "最大尺寸": "Max size", "公差": "Tolerance", "最小量": "Min. order", "材質": "Material", "項目": "Item", "規格總表": "Specifications",
    "詢問這類產品": "Ask about this product", "回產品介紹": "Back to products", "應用": "Applications", "製作流程": "Process", "案例照片": "Case photos",
    "看圖報價": "Quote from drawing", "打樣": "Sample", "量產": "Production", "檢驗出貨": "Inspect & ship",
    "蒐集哪些資料": "What we collect", "用途": "How we use it", "保存與刪除": "Retention & deletion", "Cookie 與統計": "Cookies & analytics",
    "網站內容": "Site content", "使用限制": "Restrictions", "免責聲明": "Disclaimer", "條款修改": "Changes", "最後更新：[佔位] 日期": "Last updated: [佔位] date",
    "地址": "Address", "電話": "Phone", "營業時間": "Hours", "找不到這個頁面": "Page not found", "回首頁": "Back to home",
    // 詢價表單（cloudflare-site 的 front/contact.html）
    "姓名": "Name", "公司": "Company", "類別": "Category", "數量": "Quantity", "需求說明": "Details", "請選擇": "Choose one", "其他": "Other", "送出詢價": "Send request", "例如 50": "e.g. 50",
    "只用來回覆這次詢價，不存 IP、不用 cookie。": "Used only to reply to this request. No IP stored, no cookies.",
    "已收到詢價，我們會儘快回覆。": "Request received. We will reply soon.", "請檢查標示的欄位。": "Please check the highlighted fields.",
    "一分鐘內已送出過，請稍後再試。": "You just sent one. Please wait a minute.", "目前無法收件，請改用 Email 聯絡。": "We can't take requests right now. Please email us instead."
    // ↓ 公司自己的文案：中文原文: "English",
  };

  var KEY = "site-lang", ATTRS = ["placeholder", "aria-label", "title"];
  var nodes = [], attrs = [];
  function collect() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (var n; (n = w.nextNode());) { var t = n.nodeValue.trim(); if (EN[t]) nodes.push([n, n.nodeValue, n.nodeValue.replace(t, EN[t])]); }
    document.querySelectorAll("[placeholder],[aria-label],[title]").forEach(function (el) {
      ATTRS.forEach(function (a) { var v = el.getAttribute(a); if (v && EN[v]) attrs.push([el, a, v, EN[v]]); });
    });
  }
  function apply(lang) {
    var en = lang === "en";
    nodes.forEach(function (x) { x[0].nodeValue = en ? x[2] : x[1]; });
    attrs.forEach(function (x) { x[0].setAttribute(x[1], en ? x[3] : x[2]); });
    document.documentElement.lang = en ? "en" : "zh-Hant";
    var b = document.querySelector(".lang");
    if (b) { b.textContent = en ? "中" : "EN"; b.setAttribute("aria-label", en ? "切換成中文" : "Switch to English"); }
  }
  window.siteT = function (zh) { return document.documentElement.lang === "en" && EN[zh] ? EN[zh] : zh; };
  // 詢價表單送出後的訊息
  var msg = document.getElementById("form-msg");
  if (msg) {
    var q = new URLSearchParams(location.search), text = "";
    if (q.get("sent")) text = "已收到詢價，我們會儘快回覆。";
    else if (q.get("err") === "wait") text = "一分鐘內已送出過，請稍後再試。";
    else if (q.get("err") === "closed") text = "目前無法收件，請改用 Email 聯絡。";
    else if (q.get("err")) {
      text = "請檢查標示的欄位。";
      q.get("err").split(",").forEach(function (f) { var el = document.querySelector('[name="' + f + '"]'); if (el) el.setAttribute("aria-invalid", "true"); });
    }
    if (text) { msg.textContent = text; msg.hidden = false; msg.className = "form-msg" + (q.get("sent") ? " ok" : ""); }
  }
  collect();
  var lang = "zh"; try { lang = localStorage.getItem(KEY) || "zh"; } catch (e) {}
  apply(lang);
  var btn = document.querySelector(".lang");
  if (btn) btn.addEventListener("click", function () {
    lang = document.documentElement.lang === "en" ? "zh" : "en";
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    apply(lang);
  });
})();
