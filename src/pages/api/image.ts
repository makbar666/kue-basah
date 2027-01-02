import { sql } from '@/lib/database';
import { authorize, json } from '@/lib/catalog-admin';
import type { APIContext } from 'astro';
import { randomUUID } from 'node:crypto';
import { IMAGE_STORAGE_LIMIT_BYTES } from '@/lib/image-storage';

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
  if (!signature || typeof body.data !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(body.data)) {
    return json({ error: 'Pilih foto JPG, PNG, atau WebP.' }, 400);
  }
  const imageData = body.data as string;
  const mimeType = body.mimeType as string;
  const bytes = Buffer.from(imageData, 'base64');
  if (!bytes.length || !signature.every((byte, index) => bytes[index] === byte) ||
      (body.mimeType === 'image/webp' && bytes.toString('ascii', 8, 12) !== 'WEBP')) {
    return json({ error: 'Format atau ukuran foto tidak valid.' }, 400);
  }
  try {
    const result = await sql.begin(async (transaction) => {
      await transaction`SELECT pg_advisory_xact_lock(615431, 2027)`;
      const usage = await transaction`SELECT COALESCE(SUM(octet_length(data_base64)), 0)::bigint AS used_bytes FROM product_images`;
      if (Number(usage[0].used_bytes) + Buffer.byteLength(imageData, 'ascii') > IMAGE_STORAGE_LIMIT_BYTES) return null;
      const rows = await transaction`INSERT INTO product_images (id, mime_type, data_base64) VALUES (${randomUUID()}, ${mimeType}, ${imageData}) RETURNING id`;
      return rows[0].id as string;
    });
    if (!result) return json({ code: 'IMAGE_STORAGE_FULL', error: 'Penyimpanan foto penuh (batas 1 GB). Foto baru tidak dapat diunggah.' }, 413);
    return json({ url: `/api/image/${result}` }, 201);
  } catch (error) {
    console.error('Error uploading image:', error);
    return json({ error: 'Foto gagal diunggah.' }, 500);
  }
}
