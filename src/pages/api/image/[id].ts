import { sql } from '@/lib/database';
import { json } from '@/lib/catalog-admin';
import type { APIContext } from 'astro';

export async function GET({ params }: APIContext) {
  const id = params.id || '';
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
    console.error('Error loading image:', error);
    return json({ error: 'Foto gagal dimuat.' }, 500);
  }
}
