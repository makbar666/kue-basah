import { authClient } from '../lib/auth';

type Product = { name: string; detail: string; description: string; kind: string; images: string[] };
const form = document.querySelector<HTMLFormElement>('#new-product-form')!;
const list = document.querySelector<HTMLElement>('#new-image-list')!;
const notice = document.querySelector<HTMLElement>('#new-notice')!;
const saveButton = document.querySelector<HTMLButtonElement>('#new-save')!;

function addImage(value = '') {
  const row = document.createElement('div');
  row.className = 'image-row';
  const input = document.createElement('input');
  input.type = 'text';
  input.placeholder = '/images/nama-foto.webp';
  input.value = value;
  input.required = true;
  input.setAttribute('aria-label', `Alamat foto ${list.children.length + 1}`);
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'remove-image';
  remove.textContent = 'Hapus foto';
  remove.addEventListener('click', () => {
    if (list.children.length === 1) return;
    row.remove();
    list.querySelectorAll('input').forEach((field, index) => field.setAttribute('aria-label', `Alamat foto ${index + 1}`));
  });
  row.append(input, remove);
  list.append(row);
  return input;
}

addImage();
document.querySelector<HTMLButtonElement>('#new-add-image')!.addEventListener('click', () => addImage().focus());

form.addEventListener('submit', async event => {
  event.preventDefault();
  saveButton.disabled = true;
  notice.textContent = 'Menyimpan produk…';
  try {
    const session = await authClient.getSession();
    const jwt = session.data?.session?.token;
    if (session.error || !jwt) throw new Error('Sesi habis. Silakan masuk kembali melalui halaman admin.');
    const values = new FormData(form);
    const images = [...list.querySelectorAll('input')].map(input => input.value.trim());
    if (images.some(image => !image.startsWith('/images/') || image === '/images/')) throw new Error('Setiap foto harus memakai alamat file di folder /images/.');
    const product: Product = {
      name: String(values.get('name') || '').trim(),
      detail: String(values.get('detail') || '').trim(),
      description: String(values.get('description') || '').trim(),
      kind: String(values.get('kind') || 'Manis'),
      images,
    };
    const headers = { Authorization: `Bearer ${jwt}` };
    const current = await fetch('/api/catalog?admin=1', { headers });
    const catalog = await current.json();
    if (!current.ok) throw new Error(catalog.error || 'Katalog gagal dimuat.');
    const response = await fetch('/api/catalog', { method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ products: [...catalog.products, product] }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Produk gagal disimpan.');
    window.location.assign('/admin/');
  } catch (error) {
    notice.textContent = error instanceof Error ? error.message : 'Produk gagal disimpan.';
    saveButton.disabled = false;
  }
});

authClient.getSession().then(result => {
  if (!result.data?.session?.token) {
    notice.textContent = 'Masuk sebagai pemilik melalui halaman admin sebelum menambah produk.';
    form.hidden = true;
  }
}).catch(() => { notice.textContent = 'Sesi tidak dapat diperiksa. Coba muat ulang halaman.'; form.hidden = true; });
