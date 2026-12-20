import { addVariantRow, readVariants, readPrice, readDiscount, updatePriceField, type Variant } from './variants';
import { installFetchLoading } from './fetch-loading';
import { authClient } from "../lib/auth";
import { uploadImage } from '../lib/upload-image';
installFetchLoading();

type Product = { name: string; detail: string; description: string; kind: string; images: string[]; variants: Variant[]; price: number | null; discountPrice?: number | null; id?: number };
const authPanel = document.querySelector<HTMLElement>("#auth-panel")!;
const catalogPanel = document.querySelector<HTMLElement>("#catalog-panel")!;
const form = document.querySelector<HTMLFormElement>("#auth-form")!;
const authNotice = document.querySelector<HTMLElement>("#auth-notice")!;
const saveNotice = document.querySelector<HTMLElement>("#save-notice")!;
const productsList = document.querySelector<HTMLElement>("#product-list")!;
const modeButton = document.querySelector<HTMLButtonElement>("#auth-mode")!;
let signingUp = false;
let verifyingEmail = false;
let products: Product[] = [];
const pendingUploads = new Map<Product, File[]>();
const pageSize = 10;
let currentPage = 1;

function notice(target: HTMLElement, text: string) { target.textContent = text; }
async function token() {
  const result = await authClient.getSession();
  if (result.error) throw result.error;
  return result.data?.session?.token || null;
}

async function showCatalog() {
  const jwt = await token();
  if (!jwt) {
    notice(authNotice, "Token tidak ditemukan. Silakan login kembali.");
    return;
  }
  try {
    notice(authNotice, 'Memuat katalog…');
    const response = await fetch("/api/catalog?admin=1", { headers: { Authorization: `Bearer ${jwt}` } });
    const data = await response.json();
    if (!response.ok) {
      notice(authNotice, `Error ${response.status}: ${data.error || "Katalog gagal dimuat."}`);
      return;
    }
    products = data.products;
    authPanel.hidden = true;
    catalogPanel.hidden = false;
    renderProducts();
    notice(authNotice, '');
  } catch (error) {
    notice(authNotice, error instanceof Error ? error.message : "Katalog gagal dimuat.");
  }
}

let openProduct = -1;
function renderProducts() {
  productsList.replaceChildren();
  if (!products.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'Belum ada produk. Tambahkan kue pertama untuk mulai mengisi katalog.';
    productsList.append(empty);
    return;
  }
  const table = document.createElement('table');
  table.className = 'product-table';
  table.innerHTML = '<thead><tr><th scope="col">Produk</th><th scope="col">Kategori</th><th scope="col">Foto</th><th scope="col"><span class="sr-only">Tindakan</span></th></tr></thead>';
  const body = document.createElement('tbody');
  const pageCount = Math.ceil(products.length / pageSize);
  currentPage = Math.min(currentPage, pageCount);
  const start = (currentPage - 1) * pageSize;
  products.slice(start, start + pageSize).forEach((product, pageIndex) => {
    const index = start + pageIndex;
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
    name.textContent = product.name || 'Produk baru';
    const detail = document.createElement('small');
    detail.textContent = product.detail || 'Tambahkan rasa atau bahan singkat';
    const priceInfo = document.createElement('small');
    priceInfo.className = 'product-price-info';
    priceInfo.textContent = product.variants?.length ? `${product.variants.length} varian · mulai Rp${Math.min(...product.variants.map(variant => variant.price)).toLocaleString('id-ID')}` : product.price ? `Rp${product.price.toLocaleString('id-ID')}` : 'Harga belum diatur';
    info.append(name, detail, priceInfo);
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
    photosCell.textContent = String(product.images.filter(Boolean).length);
    const actionCell = document.createElement('td');
    actionCell.className = 'row-action';
    const editButton = document.createElement('button');
    editButton.className = 'edit-button';
    editButton.type = 'button';
    editButton.textContent = openProduct === index ? 'Tutup' : 'Edit';
    editButton.setAttribute('aria-expanded', String(openProduct === index));
    editButton.setAttribute('aria-label', `${openProduct === index ? 'Tutup editor' : 'Edit'} ${product.name || 'produk baru'}`);
    editButton.addEventListener('click', () => { openProduct = openProduct === index ? -1 : index; renderProducts(); });
    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';
    deleteButton.type = 'button';
    deleteButton.textContent = 'Hapus';
    deleteButton.setAttribute('aria-label', `Hapus ${product.name || 'produk baru'}`);
    deleteButton.addEventListener('click', async () => {
      if (!confirm(`Hapus ${product.name || 'produk baru'} dari katalog?`)) return;
      deleteButton.disabled = true;
      notice(saveNotice, 'Menghapus produk…');
      try {
        const jwt = await token();
        if (!jwt) throw new Error('Sesi habis. Masuk kembali.');
        const next = products.filter((_, itemIndex) => itemIndex !== index);
        const response = await fetch('/api/catalog', { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` }, body: JSON.stringify({ products: next }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Produk gagal dihapus.');
        products = next;
        openProduct = -1;
        renderProducts();
        notice(saveNotice, `${product.name} berhasil dihapus.`);
      } catch (error) {
        notice(saveNotice, error instanceof Error ? error.message : 'Produk gagal dihapus.');
        deleteButton.disabled = false;
      }
    });
    actionCell.append(editButton, deleteButton);
    row.append(productCell, categoryCell, photosCell, actionCell);
    body.append(row);
    if (openProduct !== index) return;

    const editorRow = document.createElement('tr');
    editorRow.className = 'editor-row';
    const editorCell = document.createElement('td');
    editorCell.colSpan = 4;
    const editor = document.createElement('div');
    editor.className = 'product-editor';
    const heading = document.createElement('h2');
    heading.textContent = `Edit ${product.name || 'produk baru'}`;
    editor.append(heading);
    const fields: Array<[keyof Product, string, 'text' | 'textarea' | 'select']> = [
      ['name', 'Nama kue', 'text'], ['detail', 'Rasa / bahan singkat', 'text'], ['description', 'Deskripsi', 'textarea'], ['kind', 'Kategori', 'select'],
    ];
    const grid = document.createElement('div');
    grid.className = 'editor-grid';
    for (const [key, label, type] of fields) {
      const wrap = document.createElement('label');
      wrap.className = `field field-${key}`;
      wrap.append(document.createTextNode(label));
      const input = type === 'textarea' ? document.createElement('textarea') : type === 'select' ? document.createElement('select') : document.createElement('input');
      if (type === 'select') for (const value of ['Manis', 'Gurih']) { const option = document.createElement('option'); option.value = value; option.textContent = value; input.append(option); }
      input.value = product[key] as string;
      input.addEventListener('input', () => {
        product[key] = input.value;
        name.textContent = product.name || 'Produk baru';
        detail.textContent = product.detail || 'Tambahkan rasa atau bahan singkat';
        category.textContent = product.kind;
        heading.textContent = `Edit ${product.name || 'produk baru'}`;
      });
      wrap.append(input);
      grid.append(wrap);
    }
    editor.append(grid);
    const basePriceField = document.createElement('label');
    basePriceField.className = 'field';
    basePriceField.textContent = 'Harga produk (Rp)';
    const basePrice = document.createElement('input');
    basePrice.type = 'number';
    basePrice.min = '1';
    basePrice.step = '1';
    basePrice.placeholder = 'Contoh: 10000';
    basePrice.value = product.price ? String(product.price) : '';
    basePrice.addEventListener('input', () => { product.price = Number(basePrice.value) || null; priceInfo.textContent = product.price ? `Rp${product.price.toLocaleString('id-ID')}` : 'Harga belum diatur'; });
    basePriceField.append(basePrice);
    editor.append(basePriceField);
    const discountField = document.createElement('label');
    discountField.className = 'field';
    discountField.textContent = 'Harga diskon (Rp, opsional)';
    const discountInput = document.createElement('input');
    discountInput.type = 'number';
    discountInput.min = '1';
    discountInput.step = '1';
    discountInput.placeholder = 'Kosongkan jika tidak diskon';
    discountInput.value = product.discountPrice ? String(product.discountPrice) : '';
    discountInput.addEventListener('input', () => { product.discountPrice = discountInput.value ? Number(discountInput.value) : null; });
    discountField.append(discountInput);
    editor.append(discountField);
    const variantSection = document.createElement('div');
    variantSection.className = 'variants-fieldset';
    const variantHeading = document.createElement('strong');
    variantHeading.textContent = 'Varian dan harga';
    const variantRows = document.createElement('div');
    (product.variants || []).forEach(variant => addVariantRow(variantRows, variant));
    const addVariant = document.createElement('button');
    addVariant.type = 'button';
    addVariant.className = 'edit-button';
    addVariant.textContent = '+ Tambah varian';
    addVariant.addEventListener('click', () => { addVariantRow(variantRows); updatePriceField(basePrice, variantRows, discountInput); product.price = null; product.discountPrice = null; });
    variantSection.append(variantHeading, variantRows, addVariant);
    editor.append(variantSection);
    product.variants = product.variants || [];
    updatePriceField(basePrice, variantRows, discountInput);
    variantRows.addEventListener('input', () => { try { product.variants = readVariants(variantRows); priceInfo.textContent = product.variants.length ? `${product.variants.length} varian · mulai Rp${Math.min(...product.variants.map(variant => variant.price)).toLocaleString('id-ID')}` : product.price ? `Rp${product.price.toLocaleString('id-ID')}` : 'Harga belum diatur'; } catch { priceInfo.textContent = 'Harga belum lengkap'; } });
    variantRows.addEventListener('click', () => queueMicrotask(() => {
      updatePriceField(basePrice, variantRows, discountInput);
      try { product.variants = readVariants(variantRows); product.price = readPrice(basePrice, product.variants); product.discountPrice = product.variants.length ? null : readDiscount(discountInput, product.price!); priceInfo.textContent = product.variants.length ? `${product.variants.length} varian · mulai Rp${Math.min(...product.variants.map(variant => variant.price)).toLocaleString('id-ID')}` : `Rp${product.price?.toLocaleString('id-ID')}`; } catch { product.variants = []; product.price = Number(basePrice.value) || null; priceInfo.textContent = product.price ? `Rp${product.price.toLocaleString('id-ID')}` : 'Harga belum diatur'; }
    }));
    const imageLabel = document.createElement('div');
    imageLabel.className = 'field';
    const label = document.createElement('strong');
    label.textContent = 'Foto produk';
    imageLabel.append(label);
    const imageRows = document.createElement('div');
    imageRows.className = 'upload-preview';
    const renderImages = () => {
      imageRows.replaceChildren();
      product.images.forEach((photo, imageIndex) => {
        const item = document.createElement('div');
        item.className = 'upload-preview-item';
        const preview = document.createElement('img');
        preview.src = photo;
        preview.alt = '';
        preview.width = 64;
        preview.height = 64;
        const text = document.createElement('span');
        text.textContent = `Foto ${imageIndex + 1}`;
        const remove = document.createElement('button');
        remove.className = 'remove-image';
        remove.type = 'button';
        remove.textContent = 'Hapus';
        remove.setAttribute('aria-label', `Hapus foto ${imageIndex + 1} ${product.name}`);
        remove.addEventListener('click', () => {
          product.images.splice(imageIndex, 1);
          photosCell.textContent = String(product.images.length);
          image.src = product.images[0] || '/om-saf-kue-logo.png';
          renderImages();
        });
        item.append(preview, text, remove);
        imageRows.append(item);
      });
      (pendingUploads.get(product) || []).forEach(file => {
        const item = document.createElement('div');
        item.className = 'upload-preview-item pending-photo';
        const preview = document.createElement('img');
        preview.src = URL.createObjectURL(file);
        preview.alt = '';
        preview.width = 64;
        preview.height = 64;
        preview.addEventListener('load', () => URL.revokeObjectURL(preview.src), { once: true });
        const text = document.createElement('span');
        text.textContent = `${file.name} · belum disimpan`;
        item.append(preview, text);
        imageRows.append(item);
      });
    };
    renderImages();
    const uploadLabel = document.createElement('label');
    uploadLabel.className = 'upload-label';
    uploadLabel.textContent = 'Tambah foto dari perangkat';
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/jpeg,image/png,image/webp';
    fileInput.multiple = true;
    fileInput.setAttribute('aria-label', `Tambah foto ${product.name}`);
    fileInput.addEventListener('change', () => {
      pendingUploads.set(product, [...(fileInput.files || [])]);
      renderImages();
    });
    uploadLabel.append(fileInput);
    const help = document.createElement('small');
    help.className = 'upload-help';
    help.textContent = 'JPG, PNG, atau WebP · maksimal 2 MB per foto. Foto baru diunggah saat Simpan perubahan.';
    imageLabel.append(imageRows, uploadLabel, help);
    editor.append(imageLabel);
    editorCell.append(editor);
    editorRow.append(editorCell);
    body.append(editorRow);
  });
  table.append(body);
  productsList.append(table);
  if (pageCount > 1) {
    const pagination = document.createElement('nav');
    pagination.className = 'product-pagination';
    pagination.setAttribute('aria-label', 'Halaman produk');
    const summary = document.createElement('span');
    summary.textContent = `Menampilkan ${start + 1}–${Math.min(start + pageSize, products.length)} dari ${products.length} produk`;
    const controls = document.createElement('div');
    controls.className = 'pagination-controls';
    const addButton = (label: string, page: number, disabled = false) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.disabled = disabled;
      if (page === currentPage && !disabled) button.setAttribute('aria-current', 'page');
      button.addEventListener('click', () => { currentPage = page; openProduct = -1; renderProducts(); });
      controls.append(button);
    };
    addButton('←', currentPage - 1, currentPage === 1);
    for (let page = 1; page <= pageCount; page++) addButton(String(page), page, page === currentPage);
    addButton('→', currentPage + 1, currentPage === pageCount);
    pagination.append(summary, controls);
    productsList.append(pagination);
  }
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
document.querySelector<HTMLButtonElement>('#save-products')!.addEventListener('click', async event => {
  const button = event.currentTarget as HTMLButtonElement;
  button.disabled = true;
  try {
    const jwt = await token();
    if (!jwt) throw new Error('Sesi habis. Masuk kembali.');
    const openEditor = document.querySelector<HTMLElement>('.editor-row .variants-fieldset > div');
    if (openEditor && openProduct >= 0) {
      const product = products[openProduct];
      product.variants = readVariants(openEditor);
      product.price = readPrice(document.querySelector<HTMLInputElement>('.editor-row .field input[type=number]')!, product.variants);
      product.discountPrice = product.variants.length ? null : readDiscount(document.querySelectorAll<HTMLInputElement>('.editor-row .field input[type=number]')[1], product.price!);
    }
    for (const product of products) {
      if (!product.variants?.length && (!Number.isSafeInteger(product.price) || !product.price || product.price <= 0)) throw new Error(`${product.name}: isi harga produk sebelum menyimpan.`);
      if (product.discountPrice != null && (!Number.isSafeInteger(product.discountPrice) || product.discountPrice <= 0 || product.discountPrice >= product.price!)) throw new Error(`${product.name}: harga diskon harus lebih kecil dari harga normal.`);
    }
    for (const product of products) {
      const files = pendingUploads.get(product) || [];
      if (product.images.length + files.length > 12) throw new Error(`${product.name}: maksimal 12 foto.`);
      const uploaded: string[] = [];
      for (const file of files) {
        notice(saveNotice, `Mengunggah ${file.name}…`);
        uploaded.push(await uploadImage(file, jwt));
      }
      product.images.push(...uploaded);
      pendingUploads.delete(product);
    }
    notice(saveNotice, 'Menyimpan perubahan…');
    const response = await fetch('/api/catalog', { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` }, body: JSON.stringify({ products }) });
    const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Katalog gagal disimpan.');
    renderProducts();
    notice(saveNotice, 'Katalog berhasil disimpan. Perubahan tampil di halaman publik.');
  } catch (error) { notice(saveNotice, error instanceof Error ? error.message : 'Katalog gagal disimpan.'); }
  finally { button.disabled = false; }
});

token().then(async jwt => { if (jwt) await showCatalog(); }).catch(error => notice(authNotice, error.message));
