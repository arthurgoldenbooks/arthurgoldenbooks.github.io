document.documentElement.classList.add('js');
{
  const header = document.querySelector('header.site');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
    }, { rootMargin: '0px 0px -6% 0px' });
    items.forEach(e => seen.observe(e));
  } else items.forEach(e => e.classList.add('in'));

  for (const bar of document.querySelectorAll('.chips')) {
    const list = document.querySelector(bar.dataset.for);
    bar.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      for (const o of bar.querySelectorAll('button')) o.setAttribute('aria-pressed', o === b);
      for (const li of list.children) li.hidden = b.dataset.c !== 'all' && li.dataset.c !== b.dataset.c;
    });
  }

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const el of document.querySelectorAll('.tilt')) {
      const inner = el.querySelector('.inner');
      el.addEventListener('pointermove', ev => {
        const r = el.getBoundingClientRect();
        inner.style.setProperty('--ry', ((ev.clientX - r.left) / r.width - .5) * 22 + 'deg');
        inner.style.setProperty('--rx', ((ev.clientY - r.top) / r.height - .5) * -16 + 'deg');
      });
      el.addEventListener('pointerleave', () => { inner.style.removeProperty('--ry'); inner.style.removeProperty('--rx'); });
    }
  }
}
