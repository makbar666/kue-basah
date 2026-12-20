const productDialog = document.querySelector<HTMLDialogElement>('#product-dialog')!;
const detailGallery = productDialog.querySelector<HTMLElement>('.detail-gallery')!;
const detailMain = detailGallery.querySelector<HTMLImageElement>('.gallery-main')!;
const detailTitle = document.querySelector<HTMLElement>('#product-detail-title')!;
const detailKind = document.querySelector<HTMLElement>('#product-detail-kind')!;
const detailFlavor = document.querySelector<HTMLElement>('#product-detail-flavor')!;
const detailDescription = document.querySelector<HTMLElement>('#product-detail-description')!;
const detailPrice = document.querySelector<HTMLElement>('#detail-price')!;
let currentCard: HTMLElement | null = null;
let returnFocus: HTMLElement | null = null;

function openProduct(card: HTMLElement, trigger: HTMLElement) {
  currentCard = card;
  returnFocus = trigger;

  const name = card.querySelector<HTMLElement>('h3')?.textContent?.trim() || '';
  detailTitle.textContent = name;
  detailKind.textContent = card.dataset.kind || '';
  detailFlavor.textContent = card.querySelector<HTMLElement>('.product-meta p')?.textContent || '';
  detailDescription.textContent = card.querySelector<HTMLElement>('.product-description')?.textContent || '';
  const variant = card.querySelector<HTMLSelectElement>('.product-variant');
  detailPrice.replaceChildren(...Array.from(card.querySelector<HTMLElement>('.product-variant-summary')?.childNodes || [], node => node.cloneNode(true)));
  if (!detailPrice.textContent) detailPrice.textContent = 'Harga belum diatur';
  document.querySelector<HTMLButtonElement>('#product-detail-add')!.disabled = !!card.querySelector<HTMLButtonElement>('[data-add]')?.disabled;

  const cardChoices = card.querySelectorAll<HTMLButtonElement>('.gallery-choice');
  const selected = Array.from(cardChoices).findIndex(choice => choice.getAttribute('aria-pressed') === 'true');
  const detailChoices = detailGallery.querySelector<HTMLElement>('.gallery-choices')!;
  detailChoices.replaceChildren();
  cardChoices.forEach((choice, index) => {
    const target = choice.cloneNode(true) as HTMLButtonElement;
    const image = choice.dataset.image || '';
    target.dataset.image = image;
    target.dataset.name = name;
    target.dataset.index = String(index + 1);
    target.setAttribute('aria-label', `Lihat foto ${index + 1} ${name}`);
    target.setAttribute('aria-pressed', String(index === selected));
    target.querySelector('img')!.src = image;
    detailChoices.append(target);
    target.addEventListener('click', () => {
      detailMain.src = image;
      detailMain.alt = `Foto ${name}, tampilan ${index + 1}`;
      detailChoices.querySelectorAll<HTMLButtonElement>('.gallery-choice').forEach(item => item.setAttribute('aria-pressed', String(item === target)));
    });
  });
  detailGallery.querySelector<HTMLElement>('.gallery-choices')!.setAttribute('aria-label', `Pilih foto ${name}`);
  detailMain.src = cardChoices[selected]?.dataset.image || cardChoices[0]?.dataset.image || '';
  detailMain.alt = `Foto ${name}, tampilan ${selected + 1}`;
  productDialog.showModal();
  document.querySelector<HTMLButtonElement>('#product-close')!.focus();
}

document.querySelectorAll<HTMLElement>('.product').forEach(card => {
  card.addEventListener('click', event => {
    const target = event.target as HTMLElement;
    const control = target.closest('button, a');
    if (control && !control.hasAttribute('data-detail-open')) return;
    const trigger = control instanceof HTMLElement
      ? control
      : card.querySelector<HTMLElement>('[data-detail-open]');
    if (trigger) openProduct(card, trigger);
  });
});

document.querySelector<HTMLButtonElement>('#product-close')!.addEventListener('click', () => productDialog.close());
productDialog.addEventListener('click', event => {
  if (event.target === productDialog) productDialog.close();
});
productDialog.addEventListener('close', () => {
  returnFocus?.focus();
  returnFocus = null;
});

document.querySelector<HTMLButtonElement>('#product-detail-add')!.addEventListener('click', () => {
  const addButton = currentCard?.querySelector<HTMLButtonElement>('[data-add]');
  returnFocus = null;
  productDialog.close();
  addButton?.click();
});
