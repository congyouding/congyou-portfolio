/* 捲到時播一次的動效（樣式在 style.css 最後一段）。減少動態效果或瀏覽器不支援時直接顯示最終樣子。
   數字累加只跑 10 以上的純數字（14、41），直接改原本的文字節點，不影響中英切換。 */
(function () {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target); e.target.classList.add("is-in");
      if (e.target.mpRun) e.target.mpRun();
    });
  }, { rootMargin: "0px 0px -20% 0px" });
  document.querySelectorAll(".stats-row .num, .stat .num em").forEach(function (el) {
    var node = el.firstChild;
    if (el.childNodes.length !== 1 || !node || node.nodeType !== 3) return;
    var raw = node.nodeValue, n = +raw.trim();
    if (!/^\d+$/.test(raw.trim()) || n < 10) return;
    el.style.fontVariantNumeric = "tabular-nums";
    node.nodeValue = "0";
    el.mpRun = function () {
      var t0 = performance.now(), d = 1100;
      (function f(now) {
        var p = Math.min(1, (now - t0) / d);
        node.nodeValue = p < 1 ? String(Math.round(n * (1 - Math.pow(1 - p, 3)))) : raw;
        if (p < 1) requestAnimationFrame(f);
      })(t0);
    };
    io.observe(el);
  });
  document.querySelectorAll(".time-card").forEach(function (el) { el.classList.add("mp-bars"); io.observe(el); });
  document.querySelectorAll(".pipeline").forEach(function (el) {
    Array.prototype.forEach.call(el.children, function (li, i) { li.style.setProperty("--i", i); });
    el.classList.add("mp-steps"); io.observe(el);
  });
})();
