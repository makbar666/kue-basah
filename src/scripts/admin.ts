import { installFetchLoading } from './fetch-loading';
import { authClient } from '../lib/auth';
installFetchLoading();

type Product = { id: number; name: string; detail: string; kind: string; images: string[]; price: number | null; discountPrice?: number | null; minOrderQuantity?: number; requestMinQuantity?: number | null; variants: { name: string; price: number; discountPrice?: number | null }[] };
const authPanel = document.querySelector<HTMLElement>('#auth-panel')!;
const catalogPanel = document.querySelector<HTMLElement>('#catalog-panel')!;
const form = document.querySelector<HTMLFormElement>('#auth-form')!;
const authNotice = document.querySelector<HTMLElement>('#auth-notice')!;
const saveNotice = document.querySelector<HTMLElement>('#save-notice')!;
const productsList = document.querySelector<HTMLElement>('#product-list')!;
const modeButton = document.querySelector<HTMLButtonElement>('#auth-mode')!;
let signingUp = false;
let verifyingEmail = false;
let products: Product[] = [];
let currentPage = 1;
const pageSize = 10;
const money = (value: number) => `Rp${value.toLocaleString('id-ID')}`;
function notice(target: HTMLElement, value: string) { target.textContent = value; }
async function token() {
  const result = await authClient.token();
  if (result.error) throw result.error;
  return result.data?.token || null;
}

async function showCatalog() {
  try {
    const jwt = await token();
    if (!jwt) throw new Error('Sesi habis. Silakan masuk kembali.');
    notice(authNotice, 'Memuat katalog…');
    const response = await fetch('/api/catalog/', { headers: { Authorization: `Bearer ${jwt}` } });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Katalog gagal dimuat.');
    if (!Array.isArray(data.products) || data.products.some((item: Product) => !/^[1-9]\d*$/.test(String(item?.id)))) {
      throw new Error('Data katalog belum memuat ID produk. Coba muat ulang halaman.');
    }
    products = data.products;
    authPanel.hidden = true;
    catalogPanel.hidden = false;
    renderProducts();
    notice(authNotice, '');
  } catch (error) {
    notice(authNotice, error instanceof Error ? error.message : 'Katalog gagal dimuat.');
  }
}

function renderProducts() {
  productsList.replaceChildren();
  if (!products.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'Belum ada produk. Tambahkan kue pertama untuk mulai mengisi katalog.';
    productsList.append(empty);
    return;
  }
  const pageCount = Math.ceil(products.length / pageSize);
  currentPage = Math.min(currentPage, pageCount);
  const start = (currentPage - 1) * pageSize;
  const table = document.createElement('table');
  table.className = 'product-table';
  table.innerHTML = '<thead><tr><th scope="col">Produk</th><th scope="col">Kategori</th><th scope="col">Foto</th><th scope="col"><span class="sr-only">Tindakan</span></th></tr></thead>';
  const body = document.createElement('tbody');
  for (const product of products.slice(start, start + pageSize)) {
    const row = document.createElement('tr');
    row.className = 'product-row';
    const productCell = document.createElement('td');
    productCell.dataset.label = 'Produk';
    const identity = document.createElement('div');
    identity.className = 'product-identity';
    const image = document.createElement('img');
    image.className = 'product-thumb';
    image.src = product.images[0] || '/om-saf-kue-logo.png';
    image.alt = '';
    image.width = 56;
    image.height = 56;
    const info = document.createElement('span');
    info.className = 'product-info';
    const name = document.createElement('strong');
    name.textContent = product.name;
    const detail = document.createElement('small');
    detail.textContent = product.detail;
    const price = document.createElement('small');
    const variants = product.variants || [];
    price.textContent = variants.length ? `${variants.length} varian · mulai ${money(Math.min(...variants.map(item => item.discountPrice || item.price)))}` : product.price ? money(product.discountPrice || product.price) : 'Harga belum diatur';
    if ((product.minOrderQuantity || 1) > 1) price.textContent += ` · min. ${product.minOrderQuantity} item`;
    if (product.requestMinQuantity) price.textContent += ` · request mulai ${product.requestMinQuantity} item`;
    info.append(name, detail, price);
    identity.append(image, info);
    productCell.append(identity);
    const categoryCell = document.createElement('td');
    categoryCell.dataset.label = 'Kategori';
    const category = document.createElement('span');
    category.className = 'category-tag';
    category.textContent = product.kind;
    categoryCell.append(category);
    const photosCell = document.createElement('td');
    photosCell.dataset.label = 'Foto';
    photosCell.textContent = String(product.images.length);
    const actionCell = document.createElement('td');
    actionCell.className = 'row-action';
    const edit = document.createElement('a');
    edit.className = 'edit-button';
    edit.href = `/admin/produk/${product.id}/`;
    edit.textContent = 'Edit';
    edit.setAttribute('aria-label', `Edit ${product.name}`);
    const remove = document.createElement('button');
    remove.className = 'delete-button';
    remove.type = 'button';
    remove.textContent = 'Hapus';
    remove.setAttribute('aria-label', `Hapus ${product.name}`);
    remove.addEventListener('click', async () => {
      if (!confirm(`Hapus ${product.name} dari katalog?`)) return;
      remove.disabled = true;
      notice(saveNotice, 'Menghapus produk…');
      try {
        const jwt = await token();
        if (!jwt) throw new Error('Sesi habis. Masuk kembali.');
        const response = await fetch(`/api/catalog/${product.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${jwt}` } });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Produk gagal dihapus.');
        products = products.filter(item => item.id !== product.id);
        renderProducts();
        notice(saveNotice, `${product.name} berhasil dihapus.`);
      } catch (error) {
        notice(saveNotice, error instanceof Error ? error.message : 'Produk gagal dihapus.');
        remove.disabled = false;
      }
    });
    actionCell.append(edit, remove);
    row.append(productCell, categoryCell, photosCell, actionCell);
    body.append(row);
  }
  table.append(body);
  productsList.append(table);
  if (pageCount <= 1) return;
  const pagination = document.createElement('nav');
  pagination.className = 'product-pagination';
  pagination.setAttribute('aria-label', 'Halaman produk');
  const summary = document.createElement('span');
  summary.textContent = `Menampilkan ${start + 1}–${Math.min(start + pageSize, products.length)} dari ${products.length} produk`;
  const controls = document.createElement('div');
  controls.className = 'pagination-controls';
  const addButton = (label: string, page: number, disabled: boolean) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.disabled = disabled;
    if (page === currentPage) button.setAttribute('aria-current', 'page');
    button.addEventListener('click', () => { currentPage = page; renderProducts(); });
    controls.append(button);
  };
  addButton('←', currentPage - 1, currentPage === 1);
  for (let page = 1; page <= pageCount; page++) addButton(String(page), page, page === currentPage);
  addButton('→', currentPage + 1, currentPage === pageCount);
  pagination.append(summary, controls);
  productsList.append(pagination);
}

modeButton.addEventListener('click', () => {
  signingUp = !signingUp;
  document.querySelector<HTMLElement>('#name-label')!.hidden = !signingUp;
  document.querySelector<HTMLInputElement>('#auth-name')!.hidden = !signingUp;
  document.querySelector<HTMLInputElement>('#auth-name')!.required = signingUp;
  document.querySelector<HTMLInputElement>('#auth-password')!.autocomplete = signingUp ? 'new-password' : 'current-password';
  document.querySelector<HTMLElement>('#auth-title')!.textContent = signingUp ? 'Buat akun pemilik.' : 'Masuk untuk mengelola kue.';
  document.querySelector<HTMLButtonElement>('#auth-submit')!.textContent = signingUp ? 'Buat akun' : 'Masuk';
  modeButton.textContent = signingUp ? 'Sudah punya akun? Masuk' : 'Buat akun pemilik';
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  const email = document.querySelector<HTMLInputElement>('#auth-email')!.value.trim();
  const password = document.querySelector<HTMLInputElement>('#auth-password')!.value;
  try {
    notice(authNotice, 'Memproses login…');
    if (verifyingEmail) {
      const otp = document.querySelector<HTMLInputElement>('#auth-otp')!.value.trim();
      const verified = await authClient.emailOtp.verifyEmail({ email, otp });
      if (verified.error) throw verified.error;
      verifyingEmail = false;
      const signedIn = await authClient.signIn.email({ email, password });
      if (signedIn.error) throw signedIn.error;
      document.querySelector<HTMLInputElement>('#auth-otp')!.hidden = true;
      document.querySelector<HTMLElement>('#otp-label')!.hidden = true;
      document.querySelector<HTMLInputElement>('#auth-otp')!.required = false;
    } else if (signingUp) {
      const result = await authClient.signUp.email({ name: document.querySelector<HTMLInputElement>('#auth-name')!.value.trim(), email, password });
      if (result.error) throw result.error;
      verifyingEmail = true;
      document.querySelector<HTMLInputElement>('#auth-otp')!.hidden = false;
      document.querySelector<HTMLElement>('#otp-label')!.hidden = false;
      document.querySelector<HTMLInputElement>('#auth-otp')!.required = true;
      document.querySelector<HTMLElement>('#auth-title')!.textContent = 'Periksa email Anda.';
      document.querySelector<HTMLButtonElement>('#auth-submit')!.textContent = 'Verifikasi email';
      modeButton.hidden = true;
      notice(authNotice, 'Masukkan kode verifikasi yang dikirim Neon Auth ke email Anda.');
      return;
    } else {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) throw result.error;
    }
    await showCatalog();
  } catch (error) { notice(authNotice, error instanceof Error ? error.message : 'Login gagal.'); }
});

document.querySelector<HTMLButtonElement>('#sign-out')!.addEventListener('click', async () => {
  await authClient.signOut(); catalogPanel.hidden = true; authPanel.hidden = false; form.reset();
});
token().then(jwt => { if (jwt) showCatalog(); }).catch(error => notice(authNotice, error instanceof Error ? error.message : 'Sesi gagal diperiksa.'));
