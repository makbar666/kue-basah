const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const revealTargets = document.querySelectorAll<HTMLElement>(
  '.notice-inner, .section-top, .product, .story-inner, .footer-inner'
);

function reveal(element: HTMLElement, delay = 0) {
  if (reducedMotion.matches) return;
  const from = element.classList.contains('story-inner')
    ? { opacity: 0, transform: 'translateX(-42px)' }
    : element.classList.contains('notice-inner') || element.classList.contains('footer-inner')
      ? { opacity: 0, transform: 'translateY(0)' }
      : { opacity: 0, transform: 'translateY(38px)' };
  element.animate(
    [
      from,
      { opacity: 1, transform: 'translateY(0)' },
    ],
    { duration: 720, delay, easing: 'cubic-bezier(.2,.8,.2,1)' }
  );
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        const delay = element.classList.contains('product')
          ? (Array.from(element.parentElement?.children || []).indexOf(element) % 4) * 85
          : 0;
        reveal(element, delay);
        observer.unobserve(element);
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
  );
  revealTargets.forEach(element => observer.observe(element));
}

document.querySelectorAll<HTMLButtonElement>('.filters button').forEach(button => {
  button.addEventListener('click', () => {
    requestAnimationFrame(() => {
      document.querySelectorAll<HTMLElement>('.product:not([hidden])').forEach((product, index) => {
        reveal(product, index * 55);
      });
    });
  });
});
