const hero = document.querySelector<HTMLElement>('.hero-catalog');
const slides = [...(hero?.querySelectorAll<HTMLAnchorElement>('[data-hero-slide]') || [])];
const controls = [...(hero?.querySelectorAll<HTMLButtonElement>('[data-hero-control]') || [])];

if (hero && slides.length > 1) {
  let current = 0;
  let timer: number | undefined;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function show(index: number) {
    current = index;
    slides.forEach((slide, position) => {
      const active = position === index;
      slide.toggleAttribute('data-active', active);
      slide.setAttribute('aria-hidden', String(!active));
      slide.tabIndex = active ? 0 : -1;
    });
    controls.forEach((button, position) => {
      if (position === index) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }

  function start() {
    window.clearInterval(timer);
    if (!reducedMotion.matches && !document.hidden) timer = window.setInterval(() => show((current + 1) % slides.length), 5000);
  }

  controls.forEach((button, index) => button.addEventListener('click', () => { show(index); start(); }));
  hero.addEventListener('mouseenter', () => window.clearInterval(timer));
  hero.addEventListener('mouseleave', start);
  hero.addEventListener('focusin', () => window.clearInterval(timer));
  hero.addEventListener('focusout', event => { if (!hero.contains(event.relatedTarget as Node)) start(); });
  document.addEventListener('visibilitychange', start);
  reducedMotion.addEventListener('change', start);
  show(0);
  start();
}
