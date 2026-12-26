import { authClient } from '../lib/auth';
import { installFetchLoading } from './fetch-loading';
installFetchLoading();

type Category = { id: number; name: string; product_count: number };
const list = document.querySelector<HTMLElement>('#category-list')!;
const notice = document.querySelector<HTMLElement>('#category-notice')!;
const form = document.querySelector<HTMLFormElement>('#category-form')!;
const nameInput = document.querySelector<HTMLInputElement>('#category-name')!;

async function token() {
  const result = await authClient.getSession();
  if (result.error) throw result.error;
  if (!result.data?.session.token) throw new Error('Sesi habis. Silakan masuk kembali melalui halaman admin.');
  return result.data.session.token;
}

async function request(path: string, method = 'GET', body?: { name: string }) {
  const response = await fetch(path, { method, headers: { Authorization: `Bearer ${await token()}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Kategori gagal diproses.');
  return result;
}

async function load() {
  const { categories } = await request('/api/categories/') as { categories: Category[] };
  list.replaceChildren();
  for (const category of categories) {
    const row = document.createElement('div');
    row.className = 'category-row';
    const info = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = category.name;
    const count = document.createElement('small');
    count.textContent = `${category.product_count} produk`;
    info.append(title, count);
    const actions = document.createElement('div');
    actions.className = 'category-actions';
    const edit = document.createElement('button');
    edit.className = 'edit-button';
    edit.type = 'button';
    edit.textContent = 'Ubah';
    edit.addEventListener('click', async () => {
      const next = prompt('Nama kategori', category.name)?.trim();
      if (!next || next === category.name) return;
      try { await request(`/api/categories/${category.id}`, 'PATCH', { name: next }); await load(); notice.textContent = 'Nama kategori berhasil diubah.'; }
      catch (error) { notice.textContent = error instanceof Error ? error.message : 'Kategori gagal diubah.'; }
    });
    const remove = document.createElement('button');
    remove.className = 'delete-button';
    remove.type = 'button';
    remove.textContent = 'Hapus';
    remove.disabled = category.product_count > 0;
    remove.title = remove.disabled ? 'Masih digunakan produk' : '';
    remove.addEventListener('click', async () => {
      if (!confirm(`Hapus kategori ${category.name}?`)) return;
      try { await request(`/api/categories/${category.id}`, 'DELETE'); await load(); notice.textContent = 'Kategori berhasil dihapus.'; }
      catch (error) { notice.textContent = error instanceof Error ? error.message : 'Kategori gagal dihapus.'; }
    });
    actions.append(edit, remove);
    row.append(info, actions);
    list.append(row);
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector<HTMLButtonElement>('button')!;
  button.disabled = true;
  try {
    await request('/api/categories/', 'POST', { name: nameInput.value.trim() });
    nameInput.value = '';
    await load();
    notice.textContent = 'Kategori berhasil ditambahkan.';
  } catch (error) { notice.textContent = error instanceof Error ? error.message : 'Kategori gagal ditambahkan.'; }
  finally { button.disabled = false; }
});

load().catch(error => { notice.textContent = error instanceof Error ? error.message : 'Kategori gagal dimuat.'; form.querySelector<HTMLButtonElement>('button')!.disabled = true; });
