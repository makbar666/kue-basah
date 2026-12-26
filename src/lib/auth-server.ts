import { betterAuth } from 'better-auth';
import { createAuthMiddleware, APIError } from 'better-auth/api';
import { Pool } from 'pg';
import { bearer } from 'better-auth/plugins';

const databaseUrl = process.env.DATABASE_URL;
const adminEmail = process.env.ADMIN_EMAIL;
const authSecret = process.env.BETTER_AUTH_SECRET;
const authUrl = process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : process.env.BETTER_AUTH_URL;
if (!databaseUrl || !adminEmail || !authSecret || !authUrl) {
  throw new Error('Konfigurasi autentikasi belum lengkap.');
}

const ca = process.env.DATABASE_TLS_CA_B64;
const cert = process.env.DATABASE_TLS_CLIENT_CERT_B64;
const key = process.env.DATABASE_TLS_CLIENT_KEY_B64;
if ([ca, cert, key].some(Boolean) && ![ca, cert, key].every(Boolean)) {
  throw new Error('Sertifikat koneksi database belum lengkap.');
}

export const auth = betterAuth({
  baseURL: authUrl,
  secret: authSecret,
  plugins: [bearer()],
  database: new Pool({
    connectionString: databaseUrl,
    ssl: ca ? {
      ca: Buffer.from(ca, 'base64').toString(),
      cert: Buffer.from(cert!, 'base64').toString(),
      key: Buffer.from(key!, 'base64').toString(),
      rejectUnauthorized: true,
    } : { rejectUnauthorized: true },
    max: 2,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 10000,
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: process.env.ADMIN_BOOTSTRAP !== '1',
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === '/sign-up/email' && String(ctx.body?.email).toLowerCase() !== adminEmail.toLowerCase()) {
        throw new APIError('FORBIDDEN', { message: 'Akun ini tidak diizinkan.' });
      }
    }),
  },
});
