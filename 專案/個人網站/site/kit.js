(function () {
  var tl = document.querySelectorAll('.tl');
  if (!('IntersectionObserver' in window) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -15% 0px' });
  tl.forEach(function (el) { [].forEach.call(el.children, function (li, i) { li.style.setProperty('--i', i); }); el.classList.add('mp'); io.observe(el); });
})();
