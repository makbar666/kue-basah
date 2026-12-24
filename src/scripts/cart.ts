type Cart = Record<string, number>;
type CatalogSourceItem = {
  name: string;
  variants: { name: string; price: number; discountPrice?: number | null }[];
  price: number;
  discountPrice: number;
  minOrder: number;
  requestMin: number;
};

const cards = [...document.querySelectorAll<HTMLElement>('.product')];
let sourceItems: CatalogSourceItem[] = [];
const dataScript = document.querySelector<HTMLScriptElement>('#catalog-data');
if (dataScript?.textContent) {
  try {
    const parsed = JSON.parse(dataScript.textContent);
    if (Array.isArray(parsed)) sourceItems = parsed;
  } catch {}
}
if (!sourceItems.length) {
  sourceItems = cards.map(card => {
    const name = card.querySelector<HTMLButtonElement>('[data-add]')?.dataset.add || '';
    let variants: { name: string; price: number; discountPrice?: number | null }[] = [];
    try { variants = JSON.parse(card.dataset.variants || '[]'); } catch {}
    return {
      name,
      variants,
      price: Number(card.dataset.price) || 0,
      discountPrice: Number(card.dataset.discountPrice) || 0,
      minOrder: Math.max(1, Number(card.dataset.minOrder) || 1),
      requestMin: Number(card.dataset.requestMin) || 0,
    };
  });
}
const catalog = sourceItems.flatMap(item =>
  item.variants.length
    ? item.variants.map(variant => ({ key: `${item.name}::${variant.name}`, name: item.name, variant: variant.name, price: variant.discountPrice || variant.price, regularPrice: variant.price, minOrder: item.minOrder, requestMin: item.requestMin }))
    : [{ key: item.name, name: item.name, variant: '', price: item.discountPrice || item.price || 0, regularPrice: item.price || 0, minOrder: item.minOrder, requestMin: item.requestMin }]
);
const money = (value: number) => `Rp${value.toLocaleString('id-ID')}`;

cards.forEach(card => {
  const summary = card.querySelector<HTMLElement>('.product-variant-summary');
  if (!summary) return;
  card.querySelectorAll<HTMLInputElement>('.product-variant-choice input').forEach(choice => choice.addEventListener('change', () => {
    if (!choice.checked) return;
    const regular = Number(choice.dataset.price);
    const discount = Number(choice.dataset.discountPrice);
    summary.querySelector('del')?.remove();
    if (discount) {
      const old = document.createElement('del');
      old.textContent = money(regular);
      summary.querySelector('strong')?.before(old);
    }
    const current = document.createElement('strong');
    current.textContent = money(discount || regular);
    summary.querySelector('strong')?.replaceWith(current);
  }));
});
const storageKey = 'om-saf-kue-cart-v1';
const requestsKey = 'om-saf-kue-requests-v1';
const dialog = document.querySelector<HTMLDialogElement>('#cart-dialog')!;
const trigger = document.querySelector<HTMLButtonElement>('#cart-trigger')!;
const count = document.querySelector<HTMLElement>('#cart-count')!;
const floatingTrigger = document.querySelector<HTMLButtonElement>('#floating-cart')!;
const floatingCount = document.querySelector<HTMLElement>('#floating-cart-count')!;
let cartOpener: HTMLButtonElement = trigger;
const cartView = document.querySelector<HTMLElement>('#cart-view')!;
const cartItems = document.querySelector<HTMLElement>('#cart-items')!;
const cartEmpty = document.querySelector<HTMLElement>('#cart-empty')!;
const cartTotal = document.querySelector<HTMLElement>('#cart-total')!;
const minimumNotice = document.querySelector<HTMLElement>('#cart-minimum-notice')!;
const checkoutStart = document.querySelector<HTMLButtonElement>('#checkout-start')!;
const checkoutForm = document.querySelector<HTMLFormElement>('#checkout-form')!;
const checkoutSummary = document.querySelector<HTMLElement>('#checkout-summary')!;
const checkoutSuccess = document.querySelector<HTMLElement>('#checkout-success')!;
const orderOutput = document.querySelector<HTMLElement>('#order-output')!;
const sellerPhone = dialog.dataset.whatsapp?.replace(/\D/g, '') || '';
let cart: Cart = {};
let requests: Record<string, string> = {};

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || localStorage.getItem('rasa-rumah-cart-v1') || '{}') as Record<string, unknown>;
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
    for (const item of catalog) {
      const value = saved[item.key];
      if (typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 99) cart[item.key] = value;
    }
  }
} catch {
  cart = {};
}
try {
  const saved = JSON.parse(localStorage.getItem(requestsKey) || '{}') as Record<string, unknown>;
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
    for (const item of catalog) {
      const note = saved[item.name];
      if (typeof note === 'string') requests[item.name] = note.slice(0, 500);
    }
  }
} catch { requests = {}; }

if (!sellerPhone) {
  document.querySelector<HTMLButtonElement>('#checkout-submit')!.textContent = 'Siapkan pesanan';
  document.querySelector<HTMLElement>('#checkout-help')!.textContent = 'Mode contoh: pesanan hanya ditampilkan di browser dan tidak dikirim.';
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart));
    localStorage.setItem(requestsKey, JSON.stringify(requests));
  } catch { /* Keranjang tetap aktif selama tab terbuka. */ }
}

function total() {
  return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
}

function productQuantity(name: string) {
  return catalog.reduce((sum, item) => sum + (item.name === name ? cart[item.key] || 0 : 0), 0);
}

function minimumIssues() {
  return catalog.filter((item, index) => catalog.findIndex(other => other.name === item.name) === index && item.minOrder > 1 && productQuantity(item.name) > 0 && productQuantity(item.name) < item.minOrder);
}

function showCart() {
  cartView.hidden = false;
  checkoutForm.hidden = true;
  checkoutSuccess.hidden = true;
  document.querySelector<HTMLElement>('#cart-title')!.textContent = 'Keranjang';
  render();
}

function render() {
  cartItems.replaceChildren();
  for (const item of catalog) {
    if (requests[item.name] && (!item.requestMin || productQuantity(item.name) < item.requestMin)) delete requests[item.name];
  }
  const requestShown = new Set<string>();
  for (const item of catalog) {
    const name = item.key;
    const qty = cart[name];
    if (!qty) continue;
    const row = document.createElement('div');
    row.className = 'cart-item';
    const heading = document.createElement('strong');
    const variants = catalog.filter(choice => choice.name === item.name && choice.variant);
    heading.textContent = variants.length > 1 ? item.name : `${item.name}${item.variant ? ` · ${item.variant}` : ''}`;
    const price = document.createElement('span');
    price.className = 'cart-item-price';
    if (item.regularPrice > item.price) {
      const old = document.createElement('del');
      old.textContent = money(item.regularPrice);
      price.append(old);
    }
    const current = document.createElement('strong');
    current.textContent = `${money(item.price)} / pcs`;
    price.append(current);
    const controls = document.createElement('div');
    controls.className = 'quantity';
    const minus = document.createElement('button');
    minus.type = 'button';
    minus.textContent = '−';
    minus.setAttribute('aria-label', `Kurangi ${name}`);
    minus.dataset.change = name;
    minus.dataset.delta = '-1';
    const amount = document.createElement('span');
    amount.textContent = String(qty);
    amount.setAttribute('aria-label', `${qty} ${name}`);
    const plus = document.createElement('button');
    plus.type = 'button';
    plus.textContent = '+';
    plus.setAttribute('aria-label', `Tambah ${name}`);
    plus.dataset.change = name;
    plus.dataset.delta = '1';
    plus.disabled = qty >= 99;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove-item';
    remove.textContent = 'Hapus';
    remove.setAttribute('aria-label', `Hapus ${name} dari keranjang`);
    remove.dataset.remove = name;
    controls.append(minus, amount, plus, remove);
    const title = document.createElement('div');
    title.append(heading);
    if (variants.length > 1) {
      const variantLabel = document.createElement('label');
      variantLabel.className = 'cart-variant-label';
      variantLabel.textContent = 'Varian';
      const variantSelect = document.createElement('select');
      variantSelect.setAttribute('aria-label', `Ganti varian ${item.name}`);
      for (const choice of variants) {
        const option = document.createElement('option');
        option.value = choice.key;
        option.textContent = choice.variant;
        variantSelect.append(option);
      }
      variantSelect.value = item.key;
      variantSelect.addEventListener('change', () => {
        const nextKey = variantSelect.value;
        if (nextKey === item.key) return;
        if ((cart[nextKey] || 0) + qty > 99) {
          variantSelect.value = item.key;
          alert('Maksimal 99 kue untuk satu varian.');
          return;
        }
        cart[nextKey] = (cart[nextKey] || 0) + qty;
        delete cart[item.key];
        render();
      });
      variantLabel.append(variantSelect);
      title.append(variantLabel);
    }
    title.append(price);
    if (item.requestMin > 0 && productQuantity(item.name) >= item.requestMin && !requestShown.has(item.name)) {
      const requestLabel = document.createElement('label');
      requestLabel.className = 'cart-request-label';
      requestLabel.textContent = 'Request khusus (opsional)';
      const requestInput = document.createElement('textarea');
      requestInput.rows = 2;
      requestInput.maxLength = 500;
      requestInput.placeholder = 'Contoh: pilihan isi atau catatan untuk produk ini';
      requestInput.value = requests[item.name] || '';
      requestInput.addEventListener('input', () => { requests[item.name] = requestInput.value; save(); });
      requestLabel.append(requestInput);
      title.append(requestLabel);
      requestShown.add(item.name);
    }
    row.append(title, controls);
    cartItems.append(row);
  }
  const number = total();
  const previousCount = count.textContent;
  count.textContent = String(number);
  floatingCount.textContent = String(number);
  trigger.setAttribute('aria-label', `Buka keranjang, ${number} kue`);
  floatingTrigger.setAttribute('aria-label', `Buka keranjang, ${number} kue`);
  if (previousCount !== String(number) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    count.animate(
      [{ transform: 'scale(.65)' }, { transform: 'scale(1.3)', offset: .55 }, { transform: 'scale(1)' }],
      { duration: 360, easing: 'ease-out' }
    );
  }
  const amount = catalog.reduce((sum, item) => sum + (cart[item.key] || 0) * item.price, 0);
  cartTotal.textContent = amount ? `${number} kue · ${money(amount)}` : `${number} kue dipilih`;
  cartEmpty.hidden = number > 0;
  const issues = minimumIssues();
  minimumNotice.hidden = issues.length === 0;
  minimumNotice.textContent = issues.map(item => `${item.name}: tambah ${item.minOrder - productQuantity(item.name)} item lagi (minimal ${item.minOrder}).`).join(' ');
  checkoutStart.disabled = number === 0 || issues.length > 0;
  save();
}

document.querySelectorAll<HTMLButtonElement>('[data-add]').forEach(button => button.addEventListener('click', () => {
  const card = button.closest<HTMLElement>('.product')!;
  const variant = card.querySelector<HTMLInputElement>('.product-variant-choice input:checked')?.value;
  const name = variant ? `${button.dataset.add}::${variant}` : button.dataset.add!;
  cart[name] = Math.min(99, (cart[name] || 0) + 1);
  cartOpener = button;
  showCart();
  dialog.showModal();
}));

function openCart(opener: HTMLButtonElement) {
  cartOpener = opener;
  showCart();
  dialog.showModal();
}

trigger.addEventListener('click', () => openCart(trigger));
floatingTrigger.addEventListener('click', () => openCart(floatingTrigger));
document.querySelector<HTMLButtonElement>('#cart-close')!.addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => cartOpener.focus());

cartItems.addEventListener('click', event => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
  if (!button) return;
  const changedName = catalog.find(item => item.key === (button.dataset.remove || button.dataset.change))?.name;
  if (button.dataset.remove) delete cart[button.dataset.remove];
  if (button.dataset.change) {
    const name = button.dataset.change;
    const next = (cart[name] || 0) + Number(button.dataset.delta);
    if (next <= 0) delete cart[name];
    else cart[name] = Math.min(99, next);
  }
  if (changedName && !productQuantity(changedName)) delete requests[changedName];
  render();
});

checkoutStart.addEventListener('click', () => {
  if (!total() || minimumIssues().length) return;
  checkoutSummary.replaceChildren();
  for (const item of catalog) {
    if (!cart[item.key]) continue;
    const line = document.createElement('p');
    line.textContent = `${cart[item.key]} × ${item.name}${item.variant ? ` · ${item.variant}` : ''}${item.price ? ` = ${money(cart[item.key] * item.price)}` : ''}`;
    checkoutSummary.append(line);
  }
  for (const itemName of new Set(catalog.filter(item => cart[item.key]).map(item => item.name))) {
    if (!requests[itemName]?.trim()) continue;
    const line = document.createElement('p');
    line.textContent = `Request ${itemName}: ${requests[itemName].trim()}`;
    checkoutSummary.append(line);
  }
  const amount = catalog.reduce((sum, item) => sum + (cart[item.key] || 0) * item.price, 0);
  if (amount) { const line = document.createElement('strong'); line.textContent = `Total: ${money(amount)}`; checkoutSummary.append(line); }
  cartView.hidden = true;
  checkoutForm.hidden = false;
  document.querySelector<HTMLElement>('#cart-title')!.textContent = 'Checkout';
  document.querySelector<HTMLInputElement>('#buyer-name')!.focus();
});

document.querySelector<HTMLButtonElement>('#checkout-back')!.addEventListener('click', showCart);

checkoutForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!checkoutForm.reportValidity() || !total() || minimumIssues().length) return;
  const fields = new FormData(checkoutForm);
  const name = String(fields.get('name') || '').trim();
  const phone = String(fields.get('phone') || '').trim();
  const note = String(fields.get('note') || '').trim();
  if (!name || !phone) return;
  const amount = catalog.reduce((sum, item) => sum + (cart[item.key] || 0) * item.price, 0);
  const productRequests = [...new Set(catalog.filter(item => cart[item.key]).map(item => item.name))].flatMap(itemName => requests[itemName]?.trim() ? [`Request ${itemName}: ${requests[itemName].trim()}`] : []);
  const lines = ['Halo, saya ingin memesan kue basah:', ...catalog.filter(item => cart[item.key]).map(item => `- ${cart[item.key]} × ${item.name}${item.variant ? ` (${item.variant})` : ''}${item.price ? ` @ ${money(item.price)} = ${money(cart[item.key] * item.price)}` : ''}`), ...productRequests, ...(amount ? [`Total: ${money(amount)}`] : []), '', `Nama: ${name}`, `WhatsApp: ${phone}`, ...(note ? [`Catatan: ${note}`] : []), '', 'Mohon konfirmasi harga dan ketersediaan.'];
  const message = lines.join('\n');
  if (sellerPhone) {
    window.location.href = `https://wa.me/${sellerPhone}?text=${encodeURIComponent(message)}`;
    return;
  }
  orderOutput.textContent = message;
  checkoutForm.hidden = true;
  checkoutSuccess.hidden = false;
  document.querySelector<HTMLElement>('#cart-title')!.textContent = 'Pesanan siap';
  checkoutForm.reset();
  document.querySelector<HTMLButtonElement>('#checkout-done')!.focus();
});

document.querySelector<HTMLButtonElement>('#checkout-done')!.addEventListener('click', () => dialog.close());
render();
