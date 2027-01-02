import { sql } from '@/lib/database';
import { authorize, json } from '@/lib/catalog-admin';
import { IMAGE_STORAGE_LIMIT_BYTES } from '@/lib/image-storage';
import type { APIContext } from 'astro';

export async function GET({ request }: APIContext) {
  const denied = await authorize(request);
  if (denied) return denied;
  try {
    const rows = await sql`SELECT count(*)::int AS image_count, COALESCE(SUM(octet_length(data_base64)), 0)::bigint AS used_bytes FROM product_images`;
    return json({ imageCount: rows[0].image_count, usedBytes: Number(rows[0].used_bytes), limitBytes: IMAGE_STORAGE_LIMIT_BYTES });
  } catch (error) {
    console.error('Error loading image storage usage:', error);
    return json({ error: 'Pemakaian penyimpanan foto gagal dimuat.' }, 500);
  }
}
