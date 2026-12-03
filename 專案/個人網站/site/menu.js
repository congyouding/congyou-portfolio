/* 下拉選單（主視覺「聯絡我」、頁尾「看履歷」）：按按鈕展開；點外面或按 Esc 收起。
   LINE ID 按一下複製到剪貼簿，提示字改成「已複製」，選單停留一下再收起 */
// 共用：每一頁都載入（index、作品頁、404）。
(function () {
  var boxes = Array.prototype.slice.call(document.querySelectorAll(".dl"));
  function set(box, open) {
    var btn = box.querySelector(".dl-btn"), menu = box.querySelector(".dl-menu");
    menu.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  boxes.forEach(function (box) {
    var btn = box.querySelector(".dl-btn"), menu = box.querySelector(".dl-menu");
    if (!btn || !menu) return;
    btn.addEventListener("click", function () {
      var open = menu.hidden;
      boxes.forEach(function (b) { if (b !== box) set(b, false); });
      set(box, open);
      if (open) { var first = menu.querySelector("a, button"); if (first) first.focus(); }
    });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) set(box, false); });
  });
  document.addEventListener("click", function (e) { boxes.forEach(function (b) { if (!b.contains(e.target)) set(b, false); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    boxes.forEach(function (b) { if (!b.querySelector(".dl-menu").hidden) { set(b, false); b.querySelector(".dl-btn").focus(); } });
  });
  Array.prototype.slice.call(document.querySelectorAll(".copy-line")).forEach(function (el) {
    var hint = el.querySelector(".copy-hint");
    el.addEventListener("click", function () {
      var en = document.documentElement.lang === "en";
      function done(ok) {
        hint.textContent = ok ? (en ? "Copied" : "已複製") : (en ? "Copy failed" : "無法複製");
        setTimeout(function () { hint.textContent = en ? "Copy" : "複製"; var box = el.closest(".dl"); if (box && ok) set(box, false); }, 1200);
      }
      try { navigator.clipboard.writeText(el.getAttribute("data-copy")).then(function () { done(true); }, function () { done(false); }); }
      catch (err) { done(false); }
    });
  });
})();
