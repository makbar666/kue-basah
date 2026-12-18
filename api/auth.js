import { randomBytes } from 'node:crypto';

export default function handler(request, response) {
  if (request.method !== 'GET') return response.status(405).end();
  const { GITHUB_CLIENT_ID, CMS_SITE_URL } = process.env;
  if (!GITHUB_CLIENT_ID || !CMS_SITE_URL) return response.status(503).send('Login admin belum dikonfigurasi.');
  let site;
  try { site = new URL(CMS_SITE_URL); } catch { return response.status(503).send('CMS_SITE_URL tidak valid.'); }
  if (site.protocol !== 'https:' || site.pathname !== '/' || site.search || site.hash) return response.status(503).send('CMS_SITE_URL harus origin HTTPS.');
  const state = randomBytes(24).toString('hex');
  response.setHeader('Set-Cookie', `cms_oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/api; Max-Age=600`);
  response.setHeader('Cache-Control', 'no-store');
  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', GITHUB_CLIENT_ID);
  url.searchParams.set('redirect_uri', new URL('/api/callback', site).href);
  url.searchParams.set('scope', 'public_repo');
  url.searchParams.set('state', state);
  response.redirect(302, url.href);
}
