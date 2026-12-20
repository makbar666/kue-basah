import { neon } from '@neondatabase/serverless';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const sql = neon(process.env.DATABASE_URL);
const authUrl = process.env.NEON_AUTH_BASE_URL;
const jwks = authUrl ? createRemoteJWKSet(new URL(`${authUrl}/.well-known/jwks.json`)) : null;
const authOrigin = authUrl ? new URL(authUrl).origin : null;
const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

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
  if (request.method === 'GET') {
    const id = typeof request.query?.id === 'string' ? request.query.id : '';
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return response.status(400).end();
    try {
      const rows = await sql`SELECT mime_type, data_base64 FROM product_images WHERE id = ${id}::uuid`;
      if (!rows.length) return response.status(404).end();
      response.setHeader('Content-Type', rows[0].mime_type);
      response.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      response.setHeader('X-Content-Type-Options', 'nosniff');
      return response.status(200).end(Buffer.from(rows[0].data_base64, 'base64'));
    } catch {
      return response.status(404).end();
    }
  }

  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') return response.status(405).json({ error: 'Metode tidak didukung.' });
  if (!(await requireAdmin(request))) return response.status(403).json({ error: 'Akses admin ditolak.' });
  const { mimeType, data } = request.body || {};
  if (!allowedTypes.has(mimeType) || typeof data !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) return response.status(400).json({ error: 'Pilih foto JPG, PNG, atau WebP.' });
  const bytes = Buffer.from(data, 'base64');
  if (!bytes.length || bytes.length > 2 * 1024 * 1024) return response.status(413).json({ error: 'Ukuran foto maksimal 2 MB.' });
  const valid = mimeType === 'image/jpeg' ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    : mimeType === 'image/png' ? bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    : bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
  if (!valid) return response.status(400).json({ error: 'Isi file tidak sesuai format foto.' });
  try {
    await sql`CREATE TABLE IF NOT EXISTS product_images (id uuid PRIMARY KEY, mime_type text NOT NULL, data_base64 text NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`;
    const id = crypto.randomUUID();
    await sql`INSERT INTO product_images (id, mime_type, data_base64) VALUES (${id}::uuid, ${mimeType}, ${data})`;
    return response.status(201).json({ url: `/api/image?id=${id}` });
  } catch {
    return response.status(500).json({ error: 'Foto gagal diunggah. Coba lagi.' });
  }
}
