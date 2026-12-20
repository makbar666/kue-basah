import { neon } from '@neondatabase/serverless';
import { readFile } from 'node:fs/promises';
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL belum tersedia.');
const sql = neon(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);
const migration = await readFile(new URL('../migrations/001_products.sql', import.meta.url), 'utf8');
for (const statement of migration.split(';').map(value => value.trim()).filter(Boolean)) await sql.query(statement, []);
await sql.query((await readFile(new URL('../migrations/002_product_variants.sql', import.meta.url), 'utf8')).trim(), []);
await sql.query((await readFile(new URL('../migrations/003_product_price.sql', import.meta.url), 'utf8')).trim(), []);
await sql.query((await readFile(new URL('../migrations/004_discount_price.sql', import.meta.url), 'utf8')).trim(), []);
await sql.query((await readFile(new URL('../migrations/005_product_images.sql', import.meta.url), 'utf8')).trim(), []);
await sql.query((await readFile(new URL('../migrations/002_product_variants.sql', import.meta.url), 'utf8')).trim(), []);
await sql.query((await readFile(new URL('../migrations/003_product_price.sql', import.meta.url), 'utf8')).trim(), []);
await sql.query((await readFile(new URL('../migrations/004_discount_price.sql', import.meta.url), 'utf8')).trim(), []);
const { products } = JSON.parse(await readFile(new URL('../src/data/catalog.json', import.meta.url), 'utf8'));
const existing = await sql`SELECT count(*)::int AS count FROM products`;
if (existing[0].count === 0) {
  for (const [position, product] of products.entries()) {
    await sql`INSERT INTO products (name, detail, description, kind, images, position)
      VALUES (${product.name}, ${product.detail}, ${product.description}, ${product.kind}, ${JSON.stringify(product.images)}, ${position})`;
  }
}
console.log(`Schema siap; ${products.length} produk contoh tersedia.`);
