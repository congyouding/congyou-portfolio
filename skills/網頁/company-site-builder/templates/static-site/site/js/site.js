/* 手機選單、回頂端、新聞分類篩選、產品頁帶入詢價類別。沒有 JS 時頁面一樣能用 */
(function () {
  var menu = document.querySelector(".menu"), nav = document.getElementById("nav");
  if (menu && nav) menu.addEventListener("click", function () {
    var open = menu.getAttribute("aria-expanded") !== "true";
    menu.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("nav-open", open);
  });
  // Esc 關選單、焦點回到選單按鈕
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.body.classList.contains("nav-open")) { menu.click(); menu.focus(); }
  });
  var top = document.querySelector(".fab-top");
  if (top) {
    var onScroll = function () { top.hidden = window.scrollY < 480; };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    top.addEventListener("click", function () {
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      var skip = document.querySelector(".sh a"); if (skip) skip.focus({ preventScroll: true });
    });
  }
  if (/contact\.html$/.test(location.pathname)) { var q = document.querySelector(".fab-q"); if (q) q.hidden = true; }
  var chips = document.querySelectorAll(".filters .chip");
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      var f = c.getAttribute("data-f");
      chips.forEach(function (x) { x.setAttribute("aria-pressed", String(x === c)); });
      document.querySelectorAll(".news-list .news-card").forEach(function (card) {
        card.hidden = !!f && card.getAttribute("data-cat") !== f;
      });
      var live = document.getElementById("filter-count");
      if (live) { var n = document.querySelectorAll(".news-list .news-card:not([hidden])").length; live.textContent = (document.documentElement.lang === "en" ? n + " items" : "共 " + n + " 則"); }
    });
  });
  // 產品頁的「詢問這類產品」連結寫 contact.html?cat=<選項文字>#form，詢價表單會自動選好類別
  var cat = new URLSearchParams(location.search).get("cat");
  var sel = document.querySelector('select[name="category"]');
  if (cat && sel && [].some.call(sel.options, function (o) { return o.value === cat || o.text === cat; })) sel.value = cat;
})();
