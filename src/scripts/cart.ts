type Cart = Record<string, number>;

const catalog = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-add]'), button => button.dataset.add!).filter(Boolean);
const storageKey = 'om-saf-kue-cart-v1';
const dialog = document.querySelector<HTMLDialogElement>('#cart-dialog')!;
const trigger = document.querySelector<HTMLButtonElement>('#cart-trigger')!;
const count = document.querySelector<HTMLElement>('#cart-count')!;
const cartView = document.querySelector<HTMLElement>('#cart-view')!;
const cartItems = document.querySelector<HTMLElement>('#cart-items')!;
const cartEmpty = document.querySelector<HTMLElement>('#cart-empty')!;
const cartTotal = document.querySelector<HTMLElement>('#cart-total')!;
const checkoutStart = document.querySelector<HTMLButtonElement>('#checkout-start')!;
const checkoutForm = document.querySelector<HTMLFormElement>('#checkout-form')!;
const checkoutSummary = document.querySelector<HTMLElement>('#checkout-summary')!;
const checkoutSuccess = document.querySelector<HTMLElement>('#checkout-success')!;
const orderOutput = document.querySelector<HTMLElement>('#order-output')!;
const sellerPhone = dialog.dataset.whatsapp?.replace(/\D/g, '') || '';
let cart: Cart = {};

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || localStorage.getItem('rasa-rumah-cart-v1') || '{}') as Record<string, unknown>;
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
    for (const name of catalog) {
      const value = saved[name];
      if (typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 99) cart[name] = value;
    }
  }
} catch {
  cart = {};
}

if (!sellerPhone) {
  document.querySelector<HTMLButtonElement>('#checkout-submit')!.textContent = 'Siapkan pesanan';
  document.querySelector<HTMLElement>('#checkout-help')!.textContent = 'Mode contoh: pesanan hanya ditampilkan di browser dan tidak dikirim.';
}

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(cart)); } catch { /* Keranjang tetap aktif selama tab terbuka. */ }
}

function total() {
  return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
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
  for (const name of catalog) {
    const qty = cart[name];
    if (!qty) continue;
    const row = document.createElement('div');
    row.className = 'cart-item';
    const heading = document.createElement('strong');
    heading.textContent = name;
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
    row.append(heading, controls);
    cartItems.append(row);
  }
  const number = total();
  const previousCount = count.textContent;
  count.textContent = String(number);
  if (previousCount !== String(number) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    count.animate(
      [{ transform: 'scale(.65)' }, { transform: 'scale(1.3)', offset: .55 }, { transform: 'scale(1)' }],
      { duration: 360, easing: 'ease-out' }
    );
  }
  cartTotal.textContent = `${number} kue dipilih`;
  cartEmpty.hidden = number > 0;
  checkoutStart.disabled = number === 0;
  save();
}

document.querySelectorAll<HTMLButtonElement>('[data-add]').forEach(button => button.addEventListener('click', () => {
  const name = button.dataset.add!;
  cart[name] = Math.min(99, (cart[name] || 0) + 1);
  showCart();
  dialog.showModal();
}));

trigger.addEventListener('click', () => { showCart(); dialog.showModal(); });
document.querySelector<HTMLButtonElement>('#cart-close')!.addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => trigger.focus());

cartItems.addEventListener('click', event => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
  if (!button) return;
  if (button.dataset.remove) delete cart[button.dataset.remove];
  if (button.dataset.change) {
    const name = button.dataset.change;
    const next = (cart[name] || 0) + Number(button.dataset.delta);
    if (next <= 0) delete cart[name];
    else cart[name] = Math.min(99, next);
  }
  render();
});

checkoutStart.addEventListener('click', () => {
  if (!total()) return;
  checkoutSummary.replaceChildren();
  for (const name of catalog) {
    if (!cart[name]) continue;
    const line = document.createElement('p');
    line.textContent = `${cart[name]} × ${name}`;
    checkoutSummary.append(line);
  }
  cartView.hidden = true;
  checkoutForm.hidden = false;
  document.querySelector<HTMLElement>('#cart-title')!.textContent = 'Checkout';
  document.querySelector<HTMLInputElement>('#buyer-name')!.focus();
});

document.querySelector<HTMLButtonElement>('#checkout-back')!.addEventListener('click', showCart);

checkoutForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!checkoutForm.reportValidity() || !total()) return;
  const fields = new FormData(checkoutForm);
  const name = String(fields.get('name') || '').trim();
  const phone = String(fields.get('phone') || '').trim();
  const note = String(fields.get('note') || '').trim();
  if (!name || !phone) return;
  const lines = ['Halo, saya ingin memesan kue basah:', ...catalog.filter(item => cart[item]).map(item => `- ${cart[item]} × ${item}`), '', `Nama: ${name}`, `WhatsApp: ${phone}`, ...(note ? [`Catatan: ${note}`] : []), '', 'Mohon konfirmasi harga dan ketersediaan.'];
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
