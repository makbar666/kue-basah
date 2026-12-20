import { sql } from '@/lib/database';
import { authorize, json } from '@/lib/catalog-admin';
import type { APIContext } from 'astro';

export async function GET({ request }: APIContext) {
  const denied = await authorize(request);
  if (denied) return denied;
  try {
    const categories = await sql`SELECT c.id, c.name, count(p.id)::int AS product_count FROM categories c LEFT JOIN products p ON p.kind = c.name GROUP BY c.id ORDER BY c.position, c.id`;
    return json({ categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return json({ error: 'Kategori gagal dimuat.' }, 500);
  }
}

export async function POST({ request }: APIContext) {
  const denied = await authorize(request);
  if (denied) return denied;
  let value: unknown;
  try { value = await request.json(); } catch { return json({ error: 'JSON tidak valid.' }, 400); }
  const name = typeof (value as { name?: unknown })?.name === 'string' ? (value as { name: string }).name.trim() : '';
  if (!name || name.length > 60) return json({ error: 'Nama kategori harus diisi, maksimal 60 karakter.' }, 400);
  try {
    const position = await sql`SELECT COALESCE(MAX(position), -1) + 1 AS value FROM categories`;
    const rows = await sql`INSERT INTO categories (name, position) VALUES (${name}, ${position[0].value}) RETURNING id`;
    return json({ id: rows[0].id }, 201);
  } catch (error) {
    if ((error as { code?: string }).code === '23505') return json({ error: 'Kategori sudah ada.' }, 409);
    console.error('Error creating category:', error);
    return json({ error: 'Kategori gagal ditambahkan.' }, 500);
  }
}
