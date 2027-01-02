import { addVariantRow, readVariants, readPrice, readDiscount, updatePriceField, type Variant } from './variants';
import { installFetchLoading } from './fetch-loading';
import { authClient } from '../lib/auth';
import { ImageStorageFullError, uploadImage } from '../lib/upload-image';
installFetchLoading();

type Product = { name: string; detail: string; description: string; kind: string; images: string[]; variants: Variant[]; price: number | null; discountPrice: number | null; minOrderQuantity: number; requestMinQuantity: number | null };
const form = document.querySelector<HTMLFormElement>('#new-product-form')!;
const productId = form.dataset.productId;
const list = document.querySelector<HTMLElement>('#new-image-list')!;
const notice = document.querySelector<HTMLElement>('#new-notice')!;
const saveButton = document.querySelector<HTMLButtonElement>('#new-save')!;
const imageInput = document.querySelector<HTMLInputElement>('#new-image-files')!;
const variantsList = document.querySelector<HTMLElement>('#new-variants')!;
const basePrice = document.querySelector<HTMLInputElement>('#new-base-price')!;
const discountPrice = document.querySelector<HTMLInputElement>('#new-discount-price')!;
const categorySelect = form.elements.namedItem('kind') as HTMLSelectElement;
let images: string[] = [];

function renderPhotos() {
  list.replaceChildren();
  images.forEach((url, index) => {
    const item = document.createElement('div');
    item.className = 'upload-preview-item';
    const image = document.createElement('img');
    image.src = url;
    image.alt = '';
    image.width = 64;
    image.height = 64;
    const label = document.createElement('span');
    label.textContent = `Foto ${index + 1}`;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove-image';
    remove.textContent = 'Hapus';
    remove.setAttribute('aria-label', `Hapus foto ${index + 1}`);
    remove.addEventListener('click', () => { images.splice(index, 1); renderPhotos(); });
    item.append(image, label, remove);
    list.append(item);
  });
  [...(imageInput.files || [])].forEach(file => {
    const item = document.createElement('div');
    item.className = 'upload-preview-item pending-photo';
    const image = document.createElement('img');
    image.src = URL.createObjectURL(file);
    image.alt = '';
    image.width = 64;
    image.height = 64;
    image.addEventListener('load', () => URL.revokeObjectURL(image.src), { once: true });
    const label = document.createElement('span');
    label.textContent = `${file.name} · belum disimpan`;
    item.append(image, label);
    list.append(item);
  });
}

imageInput.required = !productId;
imageInput.addEventListener('change', renderPhotos);
document.querySelector<HTMLButtonElement>('#add-new-variant')!.addEventListener('click', () => {
  addVariantRow(variantsList);
  updatePriceField(basePrice, variantsList, discountPrice);
});
variantsList.addEventListener('click', () => queueMicrotask(() => updatePriceField(basePrice, variantsList, discountPrice)));
updatePriceField(basePrice, variantsList, discountPrice);

async function getToken() {
  const result = await authClient.getSession();
  if (result.error) throw result.error;
  const jwt = result.data?.session.token;
  if (!jwt) throw new Error('Sesi habis. Silakan masuk kembali melalui halaman admin.');
  return jwt;
}

async function loadProduct() {
  notice.textContent = 'Memeriksa sesi…';
  try {
    if (productId && !/^[1-9]\d*$/.test(productId)) throw new Error('Alamat produk tidak valid. Kembali ke katalog dan pilih Edit lagi.');
    const jwt = await getToken();
    const categoriesResponse = await fetch('/api/categories/', { headers: { Authorization: `Bearer ${jwt}` } });
    const categoriesData = await categoriesResponse.json();
    if (!categoriesResponse.ok) throw new Error(categoriesData.error || 'Kategori gagal dimuat.');
    categorySelect.replaceChildren();
    for (const category of categoriesData.categories as { name: string }[]) {
      const option = document.createElement('option');
      option.value = category.name;
      option.textContent = category.name;
      categorySelect.append(option);
    }
    if (!categorySelect.options.length) throw new Error('Belum ada kategori. Tambahkan kategori melalui halaman admin.');
    if (!productId) { notice.textContent = ''; return; }
    notice.textContent = 'Memuat produk…';
    const response = await fetch(`/api/catalog/${productId}`, { headers: { Authorization: `Bearer ${jwt}` } });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Produk gagal dimuat.');
    const product = result.product as Product;
    for (const field of ['name', 'detail', 'description', 'kind'] as const) {
      const input = form.elements.namedItem(field) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
      input.value = product[field];
    }
    (form.elements.namedItem('minOrderQuantity') as HTMLInputElement).value = String(product.minOrderQuantity || 1);
    (form.elements.namedItem('requestMinQuantity') as HTMLInputElement).value = product.requestMinQuantity ? String(product.requestMinQuantity) : '';
    images = product.images || [];
    basePrice.value = product.price ? String(product.price) : '';
    discountPrice.value = product.discountPrice ? String(product.discountPrice) : '';
    variantsList.replaceChildren();
    (product.variants || []).forEach(variant => addVariantRow(variantsList, variant));
    updatePriceField(basePrice, variantsList, discountPrice);
    renderPhotos();
    notice.textContent = '';
  } catch (error) {
    notice.textContent = error instanceof Error ? error.message : 'Produk gagal dimuat.';
    form.querySelectorAll<HTMLInputElement | HTMLButtonElement>('input, button').forEach(control => control.disabled = true);
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  saveButton.disabled = true;
  try {
    const variants = readVariants(variantsList);
    const price = readPrice(basePrice, variants);
    const discount = variants.length ? null : readDiscount(discountPrice, price!);
    const files = [...(imageInput.files || [])];
    if (!images.length && !files.length) throw new Error('Pilih minimal satu foto produk.');
    const jwt = await getToken();
    if (files.length) {
      const usageResponse = await fetch('/api/image-usage/', { headers: { Authorization: `Bearer ${jwt}` } });
      const usage = await usageResponse.json();
      if (!usageResponse.ok) throw new Error(usage.error || 'Pemakaian foto gagal diperiksa.');
      const uploadBytes = files.reduce((total, file) => total + 4 * Math.ceil(file.size / 3), 0);
      if (Number(usage.usedBytes) + uploadBytes > Number(usage.limitBytes)) {
        throw new ImageStorageFullError('Penyimpanan foto penuh (batas 1 GB). Kurangi foto yang akan diunggah.');
      }
    }
    const uploaded = [...images];
    for (const [index, file] of files.entries()) {
      notice.textContent = `Mengunggah foto ${index + 1} dari ${files.length}…`;
      uploaded.push(await uploadImage(file, jwt));
    }
    const values = new FormData(form);
    const product: Product = {
      name: String(values.get('name') || '').trim(),
      detail: String(values.get('detail') || '').trim(),
      description: String(values.get('description') || '').trim(),
      kind: String(values.get('kind') || ''),
      images: uploaded,
      variants,
      price,
      discountPrice: discount,
      minOrderQuantity: Number(values.get('minOrderQuantity')),
      requestMinQuantity: values.get('requestMinQuantity') ? Number(values.get('requestMinQuantity')) : null,
    };
    notice.textContent = productId ? 'Menyimpan perubahan…' : 'Menyimpan produk…';
    const response = await fetch(productId ? `/api/catalog/${productId}` : '/api/catalog/', {
      method: productId ? 'PATCH' : 'POST',
      headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Produk gagal disimpan.');
    window.location.assign('/admin/');
  } catch (error) {
    notice.textContent = error instanceof Error ? error.message : 'Produk gagal disimpan.';
    if (error instanceof ImageStorageFullError) window.alert(error.message);
    saveButton.disabled = false;
  }
});

loadProduct();
