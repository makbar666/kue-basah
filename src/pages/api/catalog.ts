import { sql } from '@/lib/database';
import { authorize, json, validateProduct, type ProductInput } from '@/lib/catalog-admin';
import type { APIContext } from 'astro';

export async function GET({ request }: APIContext) {
  const denied = await authorize(request);
  if (denied) return denied;
  try {
    const products = await sql`SELECT id, name, detail, description, kind, images, variants, price, discount_price, min_order_quantity, request_min_quantity, position FROM products ORDER BY position, id`;
    return json({ products: products.map(product => ({ ...product, discountPrice: product.discount_price, minOrderQuantity: product.min_order_quantity, requestMinQuantity: product.request_min_quantity })) });
  } catch (error) {
    console.error('Error fetching products:', error);
    return json({ error: 'Katalog gagal dimuat.' }, 500);
  }
}

export async function POST({ request }: APIContext) {
  const denied = await authorize(request);
  if (denied) return denied;
  let product: ProductInput;
  try { product = await request.json(); } catch { return json({ error: 'JSON tidak valid.' }, 400); }
  const error = validateProduct(product);
  if (error) return json({ error }, 400);
  try {
    const category = await sql`SELECT id FROM categories WHERE name = ${product.kind}`;
    if (!category.length) return json({ error: 'Pilih kategori yang tersedia.' }, 400);
    const positionRows = await sql`SELECT COALESCE(MAX(position), -1) + 1 AS position FROM products`;
    const position = Number(positionRows[0].position);
    const rows = await sql`INSERT INTO products (name, detail, description, kind, images, variants, price, discount_price, min_order_quantity, request_min_quantity, position)
      VALUES (${product.name.trim()}, ${product.detail.trim()}, ${product.description.trim()}, ${product.kind}, ${JSON.stringify(product.images)}, ${JSON.stringify(product.variants)}, ${product.price}, ${product.discountPrice ?? null}, ${product.minOrderQuantity ?? 1}, ${product.requestMinQuantity ?? null}, ${position}) RETURNING id`;
    return json({ id: rows[0].id }, 201);
  } catch (error) {
    console.error('Error creating product:', error);
    return json({ error: 'Produk gagal ditambahkan. Pastikan nama produk belum digunakan.' }, 500);
  }
}
