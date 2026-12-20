import { sql } from '@/lib/database';
import { authorize, json, validateProduct, type ProductInput } from '@/lib/catalog-admin';
import type { APIContext } from 'astro';

function productId(params: APIContext['params']) {
  const id = params.id || '';
  return /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id)) ? Number(id) : null;
}

export async function GET({ request, params }: APIContext) {
  const denied = await authorize(request);
  if (denied) return denied;
  const id = productId(params);
  if (!id) return json({ error: 'ID produk tidak valid.' }, 400);
  try {
    const rows = await sql`SELECT id, name, detail, description, kind, images, variants, price, discount_price, min_order_quantity, request_min_quantity FROM products WHERE id = ${id}`;
    if (!rows.length) return json({ error: 'Produk tidak ditemukan.' }, 404);
    return json({ product: { ...rows[0], discountPrice: rows[0].discount_price, minOrderQuantity: rows[0].min_order_quantity, requestMinQuantity: rows[0].request_min_quantity } });
  } catch (error) {
    console.error('Error fetching product:', error);
    return json({ error: 'Produk gagal dimuat.' }, 500);
  }
}

export async function PATCH({ request, params }: APIContext) {
  const denied = await authorize(request);
  if (denied) return denied;
  const id = productId(params);
  if (!id) return json({ error: 'ID produk tidak valid.' }, 400);
  let product: ProductInput;
  try { product = await request.json(); } catch { return json({ error: 'JSON tidak valid.' }, 400); }
  const error = validateProduct(product);
  if (error) return json({ error }, 400);
  try {
    const category = await sql`SELECT id FROM categories WHERE name = ${product.kind}`;
    if (!category.length) return json({ error: 'Pilih kategori yang tersedia.' }, 400);
    const rows = await sql`UPDATE products SET name = ${product.name.trim()}, detail = ${product.detail.trim()},
      description = ${product.description.trim()}, kind = ${product.kind}, images = ${JSON.stringify(product.images)},
      variants = ${JSON.stringify(product.variants)}, price = ${product.price}, discount_price = ${product.discountPrice ?? null}, min_order_quantity = ${product.minOrderQuantity ?? 1}, request_min_quantity = ${product.requestMinQuantity ?? null},
      updated_at = now() WHERE id = ${id} RETURNING id`;
    if (!rows.length) return json({ error: 'Produk tidak ditemukan.' }, 404);
    return json({ id: rows[0].id });
  } catch (error) {
    console.error('Error updating product:', error);
    return json({ error: 'Produk gagal disimpan. Pastikan nama produk belum digunakan.' }, 500);
  }
}

export async function DELETE({ request, params }: APIContext) {
  const denied = await authorize(request);
  if (denied) return denied;
  const id = productId(params);
  if (!id) return json({ error: 'ID produk tidak valid.' }, 400);
  try {
    const rows = await sql`DELETE FROM products WHERE id = ${id} RETURNING id`;
    if (!rows.length) return json({ error: 'Produk tidak ditemukan.' }, 404);
    return json({ success: true });
  } catch (error) {
    console.error('Error deleting product:', error);
    return json({ error: 'Produk gagal dihapus.' }, 500);
  }
}
