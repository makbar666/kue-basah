const prefersLessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll<HTMLElement>('.product-gallery').forEach(gallery => {
  const main = gallery.querySelector<HTMLImageElement>('.gallery-main');
  const choices = gallery.querySelectorAll<HTMLButtonElement>('.gallery-choice');
  if (!main) return;

  choices.forEach(choice => choice.addEventListener('click', () => {
    if (choice.getAttribute('aria-pressed') === 'true') return;
    const image = choice.dataset.image;
    if (!image) return;

    main.src = image;
    main.alt = `Foto dummy ${choice.dataset.name}, tampilan ${choice.dataset.index}`;
    choices.forEach(item => item.setAttribute('aria-pressed', String(item === choice)));

    if (!prefersLessMotion.matches) {
      main.animate(
        [{ opacity: .55, transform: 'scale(1.035)' }, { opacity: 1, transform: 'scale(1)' }],
        { duration: 260, easing: 'ease-out' }
      );
    }
  }));
});
