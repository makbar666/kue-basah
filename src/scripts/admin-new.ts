import { addVariantRow, readVariants, readPrice, readDiscount, updatePriceField, type Variant } from './variants';
import { installFetchLoading } from './fetch-loading';
import { authClient } from '../lib/auth';
import { uploadImage } from '../lib/upload-image';
installFetchLoading();

type Product = { name: string; detail: string; description: string; kind: string; images: string[]; variants: Variant[]; price: number | null; discountPrice: number | null };
const form = document.querySelector<HTMLFormElement>('#new-product-form')!;
const list = document.querySelector<HTMLElement>('#new-image-list')!;
const notice = document.querySelector<HTMLElement>('#new-notice')!;
const saveButton = document.querySelector<HTMLButtonElement>('#new-save')!;
const imageInput = document.querySelector<HTMLInputElement>('#new-image-files')!;
const variantsList = document.querySelector<HTMLElement>('#new-variants')!;
const basePrice = document.querySelector<HTMLInputElement>('#new-base-price')!;
const discountPrice = document.querySelector<HTMLInputElement>('#new-discount-price')!;
document.querySelector<HTMLButtonElement>('#add-new-variant')!.addEventListener('click', () => { addVariantRow(variantsList); updatePriceField(basePrice, variantsList, discountPrice); });
variantsList.addEventListener('click', () => queueMicrotask(() => updatePriceField(basePrice, variantsList, discountPrice)));
updatePriceField(basePrice, variantsList, discountPrice);

imageInput.addEventListener('change', () => {
  list.replaceChildren();
  [...(imageInput.files || [])].forEach(file => {
    const item = document.createElement('div');
    item.className = 'upload-preview-item';
    const image = document.createElement('img');
    image.src = URL.createObjectURL(file);
    image.alt = '';
    image.width = 64;
    image.height = 64;
    image.addEventListener('load', () => URL.revokeObjectURL(image.src), { once: true });
    const label = document.createElement('span');
    label.textContent = file.name;
    item.append(image, label);
    list.append(item);
  });
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  saveButton.disabled = true;
  notice.textContent = 'Menyimpan produk…';
  try {
    const session = await authClient.getSession();
    const jwt = session.data?.session?.token;
    if (session.error || !jwt) throw new Error('Sesi habis. Silakan masuk kembali melalui halaman admin.');
    const values = new FormData(form);
    const files = [...(imageInput.files || [])];
    if (!files.length || files.length > 12) throw new Error('Pilih 1 sampai 12 foto produk.');
    const variants = readVariants(variantsList);
    const price = readPrice(basePrice, variants);
    const discount = variants.length ? null : readDiscount(discountPrice, price!);
    const images: string[] = [];
    for (const file of files) {
      notice.textContent = `Mengunggah foto ${images.length + 1} dari ${files.length}…`;
      images.push(await uploadImage(file, jwt));
    }
    const product: Product = {
      name: String(values.get('name') || '').trim(),
      detail: String(values.get('detail') || '').trim(),
      description: String(values.get('description') || '').trim(),
      kind: String(values.get('kind') || 'Manis'),
      images,
      variants,
      price,
      discountPrice: discount,
    };
    const headers = { Authorization: `Bearer ${jwt}` };
    notice.textContent = 'Memuat katalog…';
    const current = await fetch('/api/catalog?admin=1', { headers });
    const catalog = await current.json();
    if (!current.ok) throw new Error(catalog.error || 'Katalog gagal dimuat.');
    notice.textContent = 'Menyimpan produk…';
    const response = await fetch('/api/catalog', { method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ products: [...catalog.products, product] }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Produk gagal disimpan.');
    window.location.assign('/admin/');
  } catch (error) {
    notice.textContent = error instanceof Error ? error.message : 'Produk gagal disimpan.';
    saveButton.disabled = false;
  }
});

notice.textContent = 'Memeriksa sesi…';
authClient.getSession().then(result => {
  if (!result.data?.session?.token) {
    notice.textContent = 'Masuk sebagai pemilik melalui halaman admin sebelum menambah produk.';
    form.hidden = true;
  } else notice.textContent = '';
}).catch(() => { notice.textContent = 'Sesi tidak dapat diperiksa. Coba muat ulang halaman.'; form.hidden = true; });
