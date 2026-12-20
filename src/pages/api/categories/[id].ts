import { sql } from '@/lib/database';
import { authorize, json } from '@/lib/catalog-admin';
import type { APIContext } from 'astro';

function categoryId(params: APIContext['params']) {
  const id = params.id || '';
  return /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id)) ? Number(id) : null;
}

export async function PATCH({ request, params }: APIContext) {
  const denied = await authorize(request);
  if (denied) return denied;
  const id = categoryId(params);
  if (!id) return json({ error: 'ID kategori tidak valid.' }, 400);
  let value: unknown;
  try { value = await request.json(); } catch { return json({ error: 'JSON tidak valid.' }, 400); }
  const name = typeof (value as { name?: unknown })?.name === 'string' ? (value as { name: string }).name.trim() : '';
  if (!name || name.length > 60) return json({ error: 'Nama kategori harus diisi, maksimal 60 karakter.' }, 400);
  try {
    const rows = await sql`UPDATE categories SET name = ${name} WHERE id = ${id} RETURNING id`;
    if (!rows.length) return json({ error: 'Kategori tidak ditemukan.' }, 404);
    return json({ id: rows[0].id });
  } catch (error) {
    if ((error as { code?: string }).code === '23505') return json({ error: 'Kategori sudah ada.' }, 409);
    console.error('Error updating category:', error);
    return json({ error: 'Kategori gagal disimpan.' }, 500);
  }
}

export async function DELETE({ request, params }: APIContext) {
  const denied = await authorize(request);
  if (denied) return denied;
  const id = categoryId(params);
  if (!id) return json({ error: 'ID kategori tidak valid.' }, 400);
  try {
    const rows = await sql`DELETE FROM categories WHERE id = ${id} AND NOT EXISTS (SELECT 1 FROM products WHERE kind = categories.name) RETURNING id`;
    if (rows.length) return json({ success: true });
    const exists = await sql`SELECT id FROM categories WHERE id = ${id}`;
    return exists.length ? json({ error: 'Kategori masih digunakan produk. Pindahkan produknya terlebih dahulu.' }, 409) : json({ error: 'Kategori tidak ditemukan.' }, 404);
  } catch (error) {
    console.error('Error deleting category:', error);
    return json({ error: 'Kategori gagal dihapus.' }, 500);
  }
}
