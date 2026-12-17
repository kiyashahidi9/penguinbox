// Navigation menu, case-study contents bar, and scroll-spy. No dependencies.
(() => {
  const header = document.querySelector('.site-header');
  const navBtn = document.querySelector('[data-nav-toggle]');
  const bar = document.querySelector('[data-toc-bar]');
  const tocBtn = bar && bar.querySelector('[data-toc-toggle]');

  const setNav = open => { header.dataset.open = open; navBtn.setAttribute('aria-expanded', open); };
  const setToc = open => { if (!bar) return; bar.dataset.open = open; tocBtn.setAttribute('aria-expanded', open); };

  navBtn.addEventListener('click', () => { const o = header.dataset.open !== 'true'; setNav(o); if (o) setToc(false); });
  header.querySelectorAll('.site-nav a').forEach(a => a.addEventListener('click', () => setNav(false)));
  if (bar) {
    tocBtn.addEventListener('click', () => { const o = bar.dataset.open !== 'true'; setToc(o); if (o) setNav(false); });
    bar.querySelectorAll('.toc-flat a').forEach(a => a.addEventListener('click', () => setToc(false)));
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (header.dataset.open === 'true') { setNav(false); navBtn.focus(); }
    else if (bar && bar.dataset.open === 'true') { setToc(false); tocBtn.focus(); }
  });
  document.addEventListener('click', e => {
    if (!header.contains(e.target)) setNav(false);
    if (bar && !bar.contains(e.target)) setToc(false);
  });
  window.matchMedia('(min-width:700px)').addEventListener('change', () => setNav(false));

  // Scroll-spy: highlight the current heading in both contents lists.
  if (!bar) return;
  const heads = [...document.querySelectorAll('.art [data-sec]')];
  const links = [...document.querySelectorAll('[data-toc-link]')];
  const cur = bar.querySelector('[data-toc-current]');
  let ticking = false;
  const update = () => {
    ticking = false;
    const line = window.innerWidth < 1100 ? 168 : 200;
    let active = heads[0];
    for (const h of heads) { if (h.getBoundingClientRect().top <= line) active = h; else break; }
    const sec = active.dataset.sec;
    links.forEach(a => {
      const on = a.dataset.tocLink === active.id || (a.dataset.tocLink === sec && active.tagName === 'H2');
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    const top = bar.querySelector(`[data-toc-link="${sec}"]`);
    if (top) cur.innerHTML = `<em>${top.dataset.num}</em>${top.dataset.title}`;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();
