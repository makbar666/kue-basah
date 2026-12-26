import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getMigrations } from 'better-auth/db/migration';
import { auth } from '../src/lib/auth-server.ts';

if (process.env.ADMIN_BOOTSTRAP !== '1' || !process.env.NEW_ADMIN_PASSWORD) {
  throw new Error('Bootstrap admin harus dijalankan dengan kredensial sementara.');
}

const pool = auth.options.database;
try {
  for (const file of [
    '001_products.sql', '002_product_variants.sql', '003_product_price.sql',
    '004_discount_price.sql', '005_product_images.sql', '006_categories.sql',
    '007_product_min_order.sql', '008_product_request_min.sql',
  ]) {
    await pool.query(await readFile(join(import.meta.dirname, '..', 'migrations', file), 'utf8'));
  }
  const { runMigrations } = await getMigrations(auth.options);
  await runMigrations();

  const existing = await pool.query('SELECT id FROM "user" WHERE lower(email) = lower($1)', [process.env.ADMIN_EMAIL]);
  if (existing.rowCount === 0) {
    await auth.api.signUpEmail({ body: {
      name: 'Pemilik Om Saf Kue',
      email: process.env.ADMIN_EMAIL,
      password: process.env.NEW_ADMIN_PASSWORD,
    } });
  }
  const signedIn = await auth.api.signInEmail({ body: {
    email: process.env.ADMIN_EMAIL,
    password: process.env.NEW_ADMIN_PASSWORD,
  } });
  if (!signedIn?.user?.id) throw new Error('Akun admin tidak berhasil diverifikasi.');
  console.log('Schema katalog dan akun admin VPS siap.');
} finally {
  await pool.end();
}
