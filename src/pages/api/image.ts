import { sql } from '@/lib/database';
import { authorize, json } from '@/lib/catalog-admin';
import type { APIContext } from 'astro';
import { randomUUID } from 'node:crypto';

const signatures: Record<string, number[]> = {
  'image/jpeg': [0xff, 0xd8, 0xff],
  'image/png': [0x89, 0x50, 0x4e, 0x47],
  'image/webp': [0x52, 0x49, 0x46, 0x46],
};

export async function GET({ request }: APIContext) {
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return json({ error: 'Foto tidak ditemukan.' }, 404);
  try {
    const rows = await sql`SELECT mime_type, data_base64 FROM product_images WHERE id = ${id}::uuid`;
    if (!rows.length) return json({ error: 'Foto tidak ditemukan.' }, 404);
    return new Response(Buffer.from(rows[0].data_base64, 'base64'), {
      headers: {
        'Content-Type': rows[0].mime_type,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Error loading legacy image:', error);
    return json({ error: 'Foto gagal dimuat.' }, 500);
  }
}

export async function POST({ request }: APIContext) {
  const denied = await authorize(request);
  if (denied) return denied;
  let body: { mimeType?: string; data?: string };
  try { body = await request.json(); } catch { return json({ error: 'JSON tidak valid.' }, 400); }
  const signature = signatures[body.mimeType || ''];
  if (!signature || typeof body.data !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(body.data) || body.data.length > 2_800_000) {
    return json({ error: 'Pilih foto JPG, PNG, atau WebP maksimal 2 MB.' }, 400);
  }
  const bytes = Buffer.from(body.data, 'base64');
  if (!bytes.length || bytes.length > 2 * 1024 * 1024 || !signature.every((byte, index) => bytes[index] === byte) ||
      (body.mimeType === 'image/webp' && bytes.toString('ascii', 8, 12) !== 'WEBP')) {
    return json({ error: 'Format atau ukuran foto tidak valid.' }, 400);
  }
  try {
    const rows = await sql`INSERT INTO product_images (id, mime_type, data_base64) VALUES (${randomUUID()}, ${body.mimeType}, ${body.data}) RETURNING id`;
    return json({ url: `/api/image/${rows[0].id}` }, 201);
  } catch (error) {
    console.error('Error uploading image:', error);
    return json({ error: 'Foto gagal diunggah.' }, 500);
  }
}
