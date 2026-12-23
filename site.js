document.documentElement.classList.add('js');
{
  const header = document.querySelector('header.site');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // "Coming soon" with a release week (data-week="2026-W53", weeks start on Monday) says how far off it is,
  // from the visitor's own date; once the week is over it says only "Coming soon" again
  const monday = (y, m, d) => { const t = new Date(Date.UTC(y, m, d)); return t.setUTCDate(t.getUTCDate() - (t.getUTCDay() + 6) % 7); };
  const now = new Date(), thisWeek = monday(now.getFullYear(), now.getMonth(), now.getDate());
  document.querySelectorAll('[data-week]').forEach(el => {
    const [y, w] = el.dataset.week.split('-W').map(Number);
    const n = Math.round((monday(y, 0, 4) - thisWeek) / 6048e5) + w - 1;   // 4 January is always in week 1
    if (n >= 0) el.textContent = 'Coming soon ' + (n === 0 ? 'this week' : n === 1 ? 'next week' : 'in ' + n + ' weeks');
  });

  // every link to Amazon goes to the visitor's own store, guessed from the time zone their device is set
  // to (nothing is looked up or sent). The menu in the footer changes it. Amazon.com for everywhere else.
  // India, Brazil and Mexico sell the Kindle edition but not KDP paperbacks, so those links stay on .com.
  const zones = {
    'co.uk': 'Europe/London Europe/Belfast Europe/Jersey Europe/Guernsey Europe/Isle_of_Man Europe/Dublin GB Eire',
    'de': 'Europe/Berlin Europe/Busingen Europe/Vienna Europe/Zurich Europe/Vaduz Europe/Luxembourg',
    'fr': 'Europe/Paris Europe/Monaco Europe/Brussels', 'es': 'Europe/Madrid Atlantic/Canary Africa/Ceuta Europe/Andorra',
    'it': 'Europe/Rome Europe/San_Marino Europe/Vatican', 'nl': 'Europe/Amsterdam', 'co.jp': 'Asia/Tokyo Japan',
    'in': 'Asia/Kolkata Asia/Calcutta',
    'com.br': 'America/Sao_Paulo America/Bahia America/Fortaleza America/Recife America/Manaus America/Belem America/Cuiaba America/Campo_Grande America/Maceio America/Porto_Velho America/Rio_Branco America/Boa_Vista America/Araguaina America/Santarem America/Eirunepe America/Noronha',
    'com.mx': 'America/Mexico_City America/Monterrey America/Tijuana America/Cancun America/Merida America/Chihuahua America/Hermosillo America/Mazatlan America/Matamoros America/Ojinaga America/Ciudad_Juarez America/Bahia_Banderas',
    'ca': 'America/Toronto America/Vancouver America/Edmonton America/Winnipeg America/Halifax America/St_Johns America/Regina America/Montreal America/Moncton America/Whitehorse America/Yellowknife America/Iqaluit America/Glace_Bay America/Goose_Bay America/Thunder_Bay America/Nipigon America/Rainy_River America/Rankin_Inlet America/Resolute America/Cambridge_Bay America/Inuvik America/Dawson America/Dawson_Creek America/Fort_Nelson America/Creston America/Swift_Current America/Atikokan America/Blanc-Sablon'
  };
  const noPaper = ['in', 'com.br', 'com.mx'];
  // The author page (/author/) exists on Amazon.com only, so its link never changes.
  const picker = document.querySelector('#store'), links = document.querySelectorAll('a[href^="https://www.amazon.com/"]:not([href*="/author/"])');
  const paths = [...links].map(a => a.href.slice('https://www.amazon.com'.length));
  const toStore = s => links.forEach((a, i) => {
    a.href = 'https://www.amazon.' + (noPaper.includes(s) && 'paper' in a.dataset ? 'com' : s) + paths[i];
  });
  let store = '';
  try { store = localStorage.getItem('store') || ''; } catch {}
  if (picker && ![...picker.options].some(o => o.value === store)) store = '';
  if (!store) {
    let tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch {}
    store = tz.startsWith('Australia/') || tz === 'Pacific/Auckland' ? 'com.au'
      : Object.keys(zones).find(k => zones[k].split(' ').includes(tz)) || 'com';
  }
  toStore(store);
  if (picker) {
    picker.value = store;
    picker.closest('.store').hidden = false;
    picker.addEventListener('change', () => {
      toStore(picker.value);
      try { localStorage.setItem('store', picker.value); } catch {}
    });
  }

  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
    }, { rootMargin: '0px 0px -6% 0px' });
    items.forEach(e => seen.observe(e));
  } else items.forEach(e => e.classList.add('in'));

  // the finder on the books page: a collection, on sale or coming soon, and an order; ?collection= in the address
  const finder = document.querySelector('.finder');
  if (finder) {
    const list = document.querySelector(finder.dataset.for), items = [...list.children];
    const st = { c: 'all', s: 'all', o: 'release' };
    const asked = new URLSearchParams(location.search).get('collection');
    if (asked && [...finder.querySelectorAll('[data-c]')].some(b => b.dataset.c === asked)) st.c = asked;
    const sel = finder.querySelector('select[data-o]');
    const apply = () => {
      for (const b of finder.querySelectorAll('[data-c]')) b.setAttribute('aria-pressed', b.dataset.c === st.c);
      for (const b of finder.querySelectorAll('[data-st]')) b.setAttribute('aria-pressed', b.dataset.st === st.s);
      let n = 0;
      for (const li of items) {
        li.hidden = !((st.c === 'all' || li.dataset.c === st.c) && (st.s === 'all' || li.dataset.st === st.s));
        if (!li.hidden) n++;
      }
      items.slice().sort((x, y) => x.dataset[st.o] - y.dataset[st.o]).forEach(li => list.append(li));
      let note = false;
      for (const p of document.querySelectorAll('.later-note')) { p.hidden = !(n === 0 && p.dataset.c === st.c); note ||= !p.hidden; }
      const none = document.querySelector('.empty.none'); if (none) none.hidden = n > 0 || note;
      list.hidden = n === 0;
      finder.querySelector('.count').textContent = n === 0 ? 'No books out yet' : n + (n === 1 ? ' book' : ' books');
      const url = new URL(location.href);
      st.c === 'all' ? url.searchParams.delete('collection') : url.searchParams.set('collection', st.c);
      history.replaceState(null, '', url);
    };
    finder.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.c) st.c = b.dataset.c; else if (b.dataset.st) st.s = b.dataset.st;
      apply();
    });
    if (sel) sel.addEventListener('change', () => { st.o = sel.value; apply(); });
    apply();
    if (st.c !== 'all') {   // on a phone the chips scroll sideways: bring the chosen one into sight
      const on = finder.querySelector('button[aria-pressed="true"][data-c]'), row = on.parentElement;
      row.scrollLeft = on.offsetLeft - row.offsetLeft - 16;
    }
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
