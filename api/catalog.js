import { neon } from '@neondatabase/serverless';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const sql = neon(process.env.DATABASE_URL);
const authUrl = process.env.NEON_AUTH_BASE_URL;
const jwks = authUrl ? createRemoteJWKSet(new URL(`${authUrl}/.well-known/jwks.json`)) : null;
const authOrigin = authUrl ? new URL(authUrl).origin : null;

async function requireAdmin(request) {
  const token = request.headers.authorization?.match(/^Bearer (.+)$/i)?.[1];
  if (!token || !jwks || !process.env.ADMIN_EMAIL) return false;
  try {
    const { payload } = await jwtVerify(token, jwks, { issuer: authOrigin, audience: authOrigin });
    return payload.emailVerified === true && String(payload.email).toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase();
  } catch {
    return false;
  }
}

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (request.method === 'GET') {
    if (request.query?.admin === '1' && !(await requireAdmin(request))) return response.status(403).json({ error: 'Email ini belum diizinkan mengelola katalog.' });
    try {
      const rows = await sql`SELECT name, detail, description, kind, images FROM products ORDER BY position, name`;
      return response.status(200).json({ products: rows });
    } catch {
      return response.status(503).json({ error: 'Katalog belum siap. Coba lagi sebentar.' });
    }
  }

  if (request.method !== 'PUT') return response.status(405).json({ error: 'Metode tidak didukung.' });
  if (!(await requireAdmin(request))) return response.status(403).json({ error: 'Akses admin ditolak.' });

  const products = request.body?.products;
  if (!Array.isArray(products) || products.length > 100) return response.status(400).json({ error: 'Daftar produk tidak valid.' });
  const normalized = [];
  const names = new Set();
  for (const item of products) {
    const name = typeof item.name === 'string' ? item.name.trim() : '';
    const detail = typeof item.detail === 'string' ? item.detail.trim() : '';
    const description = typeof item.description === 'string' ? item.description.trim() : '';
    const kind = item.kind === 'Manis' || item.kind === 'Gurih' ? item.kind : '';
    const images = Array.isArray(item.images) ? item.images.filter(value => typeof value === 'string' && (value.startsWith('/images/') || /^\/api\/image\?id=[0-9a-f-]{36}$/i.test(value))).slice(0, 12) : [];
    if (!name || name.length > 100 || !detail || detail.length > 180 || !description || description.length > 1000 || !kind || !images.length || names.has(name.toLocaleLowerCase('id'))) {
      return response.status(400).json({ error: 'Periksa nama unik, deskripsi, kategori, dan foto setiap produk.' });
    }
    names.add(name.toLocaleLowerCase('id'));
    normalized.push({ name, detail, description, kind, images });
  }

  try {
    await sql.transaction([
      sql`DELETE FROM products`,
      ...normalized.map((item, position) => sql`INSERT INTO products (name, detail, description, kind, images, position)
        VALUES (${item.name}, ${item.detail}, ${item.description}, ${item.kind}, ${JSON.stringify(item.images)}, ${position})`),
    ]);
    return response.status(200).json({ ok: true, count: normalized.length });
  } catch {
    return response.status(500).json({ error: 'Katalog gagal disimpan. Silakan coba lagi.' });
  }
}
