(() => {
  const root = document.documentElement;
  const header = document.querySelector('[data-pp-header]');
  const menu = document.querySelector('[data-pp-menu]');
  const hero = document.querySelector('[data-pp-hero]');
  const stage = hero.querySelector('.scene__stage');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  root.classList.add('js');

  const setMenu = (open) => {
    header.classList.toggle('is-open', open);
    menu.setAttribute('aria-expanded', open);
  };
  menu.addEventListener('click', () => setMenu(!header.classList.contains('is-open')));
  header.querySelector('nav').addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-open')) { setMenu(false); menu.focus(); }
  });

  // How it works: pin only when the screen is big enough and motion is allowed
  const how = document.querySelector('[data-pp-how]');
  const steps = how.querySelectorAll('.step');
  const dots = how.querySelectorAll('.dots i');
  const canPin = matchMedia('(min-width: 56rem) and (min-height: 38rem) and (prefers-reduced-motion: no-preference)');
  const progressEls = document.querySelectorAll('[data-pp-progress]');
  const clamp = (n) => Math.min(Math.max(n, 0), 1);

  // Give each phone real thickness
  document.querySelectorAll('.phone').forEach((phone) => {
    for (let n = 1; n <= 6; n++) {
      const slab = document.createElement('i');
      slab.className = 'slab';
      slab.style.setProperty('--n', n);
      phone.append(slab);
    }
  });

  // Scroll: solid header, plus --p (0 to 1) that drives the layers and rider
  let queued = false;
  const update = () => {
    queued = false;
    header.classList.toggle('is-solid', scrollY > 20);
    hero.classList.toggle('is-pinned', canPin.matches);
    const length = canPin.matches ? hero.offsetHeight - innerHeight : hero.offsetHeight * 0.75;
    const p = reduce.matches ? 0 : Math.min(scrollY / length, 1);
    hero.style.setProperty('--p', p.toFixed(3));

    how.classList.toggle('is-pinned', canPin.matches);
    const box = how.getBoundingClientRect();
    const done = clamp(-box.top / (box.height - innerHeight));
    const active = Math.min(Math.floor(done * steps.length), steps.length - 1);
    steps.forEach((el, i) => el.classList.toggle('is-active', i === active));
    dots.forEach((el, i) => el.classList.toggle('is-on', i <= active));

    // 0 when the element enters the screen, 1 once it is well in view
    progressEls.forEach((el) => {
      const top = el.getBoundingClientRect().top;
      el.style.setProperty('--p', reduce.matches ? 1 : clamp((innerHeight - top) / (innerHeight * 0.7)).toFixed(3));
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  reduce.addEventListener('change', update);
  canPin.addEventListener('change', update);
  update();

  // Cards rise into view
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); seen.unobserve(e.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll('[data-pp-reveal]').forEach((el) => seen.observe(el));

  // Cards tilt toward the mouse
  document.querySelectorAll('[data-pp-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      if (reduce.matches || !fine.matches) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`);
      el.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -8}deg`);
    });
    el.addEventListener('pointerleave', () => { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); });
  });

  // Mouse: gentle 3D tilt on desktop only
  const tilt = (x, y) => {
    stage.style.setProperty('--ry', `${x * 6}deg`);
    stage.style.setProperty('--rx', `${y * -4}deg`);
  };
  hero.addEventListener('pointermove', (e) => {
    if (reduce.matches || !fine.matches) return;
    tilt(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
  });
  hero.addEventListener('pointerleave', () => tilt(0, 0));
})();
