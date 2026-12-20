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
      if (b.dataset.s) {
        const k = b.dataset.s;
        [...list.children].sort((x, y) => x.dataset[k] - y.dataset[k]).forEach(li => list.append(li));
      } else for (const li of list.children) li.hidden = b.dataset.c !== 'all' && li.dataset.c !== b.dataset.c;
    });
  }

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still) {
    for (const el of document.querySelectorAll('.tilt')) {
      const inner = el.querySelector('.inner');
      el.addEventListener('pointermove', ev => {
        const r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width;
        inner.style.setProperty('--ry', (x - .7) * 26 + 'deg');
        inner.style.setProperty('--rx', ((ev.clientY - r.top) / r.height - .5) * -14 + 'deg');
        inner.style.setProperty('--gx', x * 100 + '%');
      });
      el.addEventListener('pointerleave', () => { for (const v of ['--ry', '--rx', '--gx']) inner.style.removeProperty(v); });
    }
    // Meadowbrook drifts a little slower than the page, as if far away
    const bg = document.querySelector('.hero .bg');
    if (bg) window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y < window.innerHeight * 1.2) bg.style.transform = `translate3d(0, ${y * .3}px, 0) scale(${1 + y / 6000})`;
    }, { passive: true });
  }

  // the collection carousels turn by one book every few seconds
  if (!still) for (const car of document.querySelectorAll('.carousel:not(.still)')) {
    const items = [...car.children], n = items.length;
    let t = 0, hold = false;
    car.addEventListener('pointerenter', () => hold = true);
    car.addEventListener('pointerleave', () => hold = false);
    setInterval(() => {
      if (hold || document.hidden) return;
      t = (t + 1) % n;
      items.forEach((el, i) => { let p = ((i - t) % n + n) % n; if (p > n / 2) p -= n; el.dataset.pos = p; });
    }, 3200);
  }

  // the buy bar on a book page shows once the buy box has scrolled out of sight
  const bar = document.querySelector('.buybar'), box = document.querySelector('.head .buybox');
  if (bar && box && 'IntersectionObserver' in window) {
    document.body.classList.add('has-bar');
    new IntersectionObserver(([e]) => bar.classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(box);
  }

  // a look inside: open a picture large
  const dlg = document.querySelector('dialog.lightbox');
  if (dlg && dlg.showModal) {
    const big = dlg.querySelector('img');
    document.addEventListener('click', ev => {
      const a = ev.target.closest('a.zoom'); if (!a) return;
      ev.preventDefault(); big.src = a.href; big.alt = a.querySelector('img').alt; dlg.showModal();
    });
    dlg.addEventListener('click', () => dlg.close());
  }
}
