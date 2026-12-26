import postgres from 'postgres';

const url = import.meta.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL belum diatur.');

const ca = import.meta.env.DATABASE_TLS_CA_B64;
const cert = import.meta.env.DATABASE_TLS_CLIENT_CERT_B64;
const key = import.meta.env.DATABASE_TLS_CLIENT_KEY_B64;
if ([ca, cert, key].some(Boolean) && ![ca, cert, key].every(Boolean)) {
  throw new Error('Sertifikat koneksi database belum lengkap.');
}

export const sql = postgres(url, {
  ssl: ca ? {
    ca: Buffer.from(ca, 'base64'),
    cert: Buffer.from(cert, 'base64'),
    key: Buffer.from(key, 'base64'),
    rejectUnauthorized: true,
  } : 'verify-full',
  max: 2,
  idle_timeout: 10,
  connect_timeout: 10,
});
