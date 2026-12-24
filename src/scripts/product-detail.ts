const productDialog = document.querySelector<HTMLDialogElement>('#product-dialog')!;
const detailGallery = productDialog.querySelector<HTMLElement>('.detail-gallery')!;
const detailMain = detailGallery.querySelector<HTMLImageElement>('.gallery-main')!;
const detailTitle = document.querySelector<HTMLElement>('#product-detail-title')!;
const detailKind = document.querySelector<HTMLElement>('#product-detail-kind')!;
const detailFlavor = document.querySelector<HTMLElement>('#product-detail-flavor')!;
const detailDescription = document.querySelector<HTMLElement>('#product-detail-description')!;
const detailPrice = document.querySelector<HTMLElement>('#detail-price')!;
const detailMinOrder = document.querySelector<HTMLElement>('#detail-min-order')!;
const detailVariants = document.querySelector<HTMLFieldSetElement>('#product-detail-variants')!;
const detailLink = document.querySelector<HTMLAnchorElement>('#product-detail-link');
let currentCard: HTMLElement | null = null;
let returnFocus: HTMLElement | null = null;

function openProduct(card: HTMLElement, trigger: HTMLElement) {
  currentCard = card;
  returnFocus = trigger;

  const name = card.querySelector<HTMLElement>('.product-title')?.textContent?.trim() || '';
  detailTitle.textContent = name;
  detailKind.textContent = card.dataset.kind || '';
  if (detailLink && card.dataset.url) detailLink.href = card.dataset.url;
  detailFlavor.textContent = card.querySelector<HTMLElement>('.product-meta p')?.textContent || '';
  detailDescription.textContent = card.querySelector<HTMLElement>('.product-description')?.textContent || '';
  const minOrder = Number(card.dataset.minOrder) || 1;
  const requestMin = Number(card.dataset.requestMin) || 0;
  detailMinOrder.hidden = minOrder <= 1 && !requestMin;
  detailMinOrder.textContent = [minOrder > 1 ? `Minimal pesan ${minOrder} item.` : '', requestMin ? `Request khusus mulai ${requestMin} item.` : ''].filter(Boolean).join(' ');
  detailPrice.replaceChildren(...Array.from(card.querySelector<HTMLElement>('.product-variant-summary')?.childNodes || [], node => node.cloneNode(true)));
  if (!detailPrice.textContent) detailPrice.textContent = 'Harga belum diatur';
  document.querySelector<HTMLButtonElement>('#product-detail-add')!.disabled = !!card.querySelector<HTMLButtonElement>('[data-add]')?.disabled;
  detailVariants.replaceChildren(document.createElement('legend'));
  detailVariants.querySelector('legend')!.textContent = 'Pilih varian';
  const choices = card.querySelectorAll<HTMLLabelElement>('.product-variant-choice');
  detailVariants.hidden = choices.length === 0;
  if (choices.length) {
    const group = document.createElement('div');
    group.className = 'variant-choices';
    choices.forEach(choice => {
      const clone = choice.cloneNode(true) as HTMLLabelElement;
      const input = clone.querySelector('input')!;
      input.name = 'detail-variant';
      input.addEventListener('change', () => {
        if (!input.checked) return;
        const original = Array.from(card.querySelectorAll<HTMLInputElement>('.product-variant-choice input')).find(item => item.value === input.value);
        if (!original) return;
        original.checked = true;
        original.dispatchEvent(new Event('change', { bubbles: true }));
        detailPrice.replaceChildren(...Array.from(card.querySelector<HTMLElement>('.product-variant-summary')!.childNodes, node => node.cloneNode(true)));
      });
      group.append(clone);
    });
    detailVariants.append(group);
  }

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
    const trigger = target.closest<HTMLElement>('[data-detail-open]');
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
