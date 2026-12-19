document.documentElement.classList.add('js');
(function () {
  var header = document.querySelector('header.site');
  var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { items.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (e) { io.observe(e); });
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.tilt').forEach(function (el) {
    var inner = el.querySelector('.inner');
    el.addEventListener('pointermove', function (ev) {
      var r = el.getBoundingClientRect();
      inner.style.setProperty('--ry', ((ev.clientX - r.left) / r.width - .5) * 24 + 'deg');
      inner.style.setProperty('--rx', ((ev.clientY - r.top) / r.height - .5) * -18 + 'deg');
    });
    el.addEventListener('pointerleave', function () { inner.style.removeProperty('--ry'); inner.style.removeProperty('--rx'); });
  });
})();
