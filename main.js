// SomaWay site: small interactions. Everything still works without JS.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  document.documentElement.classList.add('js');

  // 1. Fade things up as they scroll into view (staggered inside grids)
  const groups = ['.days .day', '.levels .lvl', '.tiles .tile', '.grid3 .card', '.phones figure', '.mock-stack > *', '.cols2 .get'];
  const solo = ['section h2', 'section .lead', '.board', '.picker', '.msg', '.ticks li', '.privacy img', '.test'];
  groups.forEach((q) => $$(q).forEach((el, i) => { el.classList.add('rise'); el.style.setProperty('--d', (i % 8) * 70 + 'ms'); }));
  solo.forEach((q) => $$(q).forEach((el) => el.classList.add('rise')));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rise').forEach((el) => io.observe(el));

  // 2. Battery check-in you can actually tap
  const picked = $('.picked');
  $$('.lvl').forEach((b) => b.addEventListener('click', () => {
    $$('.lvl').forEach((x) => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
    b.classList.add('on', 'boing'); b.setAttribute('aria-pressed', 'true');
    setTimeout(() => b.classList.remove('boing'), 600);
    $('.try')?.classList.add('gone');
    if (picked) { picked.classList.remove('show'); void picked.offsetWidth; picked.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Checked in. Energy: ${b.dataset.level}`; picked.classList.add('show'); }
  }));

  // 3. "What we noticed" answers
  $$('.answers .pill').forEach((b) => b.addEventListener('click', () => {
    $$('.answers .pill').forEach((x) => x.classList.toggle('chosen', x === b));
    b.closest('.answers').classList.add('answered');
  }));

  // 4. The supervisor message types itself out once
  const bubble = $('[data-type]');
  if (bubble && !calm) {
    const full = bubble.textContent; bubble.setAttribute('aria-label', full);
    bubble.style.minHeight = bubble.offsetHeight + 'px'; bubble.textContent = '';
    const typer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; typer.disconnect();
      let i = 0; bubble.classList.add('typing');
      const tick = () => { i += 2; bubble.textContent = full.slice(0, i); if (i < full.length) setTimeout(tick, 22); else bubble.classList.remove('typing'); };
      setTimeout(tick, 400);
    }, { threshold: 0.6 });
    typer.observe(bubble);
  }

  // 5. Nav shows where you are
  const links = $$('.nav nav a');
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => a.classList.toggle('here', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((a) => { const t = $(a.getAttribute('href')); if (t) spy.observe(t); });
  const nav = $('.nav');
  addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 40), { passive: true });

  // 6. Testing invite from SomaLab, once, after some scrolling
  const pop = $('#pop'); const KEY = 'somalab-test-invite';
  let seen = false; try { seen = localStorage.getItem(KEY) === 'done'; } catch (_) {}
  if (pop && !seen) {
    let getInView = false;
    const getIO = new IntersectionObserver(([e]) => { getInView = e.isIntersecting; if (getInView && !pop.hidden) { hide(false); removeEventListener('scroll', onScroll); } }, { threshold: 0.15 });
    const get = $('#get'); if (get) getIO.observe(get);
    const show = () => { if (getInView || !pop.hidden) return; pop.hidden = false; requestAnimationFrame(() => pop.classList.add('open')); };
    function hide(forever) {
      pop.classList.remove('open'); setTimeout(() => { pop.hidden = true; }, 350);
      if (forever) { removeEventListener('scroll', onScroll); try { localStorage.setItem(KEY, 'done'); } catch (_) {} }
    }
    const onScroll = () => { const p = scrollY / (document.documentElement.scrollHeight - innerHeight); if (p > 0.3 && !getInView) show(); };
    addEventListener('scroll', onScroll, { passive: true });
    $('.pop-x', pop).addEventListener('click', () => hide(true));
    $('.pop-later', pop).addEventListener('click', () => hide(true));
    $('a', pop).addEventListener('click', () => hide(true));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) hide(true); });
  }
})();
