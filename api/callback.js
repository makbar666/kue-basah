import { timingSafeEqual } from 'node:crypto';

const validState = (expected, actual) => {
  if (typeof expected !== 'string' || typeof actual !== 'string' || expected.length !== actual.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(actual));
};

export default async function handler(request, response) {
  if (request.method !== 'GET') return response.status(405).end();
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Set-Cookie', 'cms_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/api; Max-Age=0');
  const { GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, CMS_SITE_URL } = process.env;
  if (!GITHUB_CLIENT_ID || !GITHUB_CLIENT_SECRET || !CMS_SITE_URL) return response.status(503).send('Login admin belum dikonfigurasi.');
  let site;
  try { site = new URL(CMS_SITE_URL); } catch { return response.status(503).send('CMS_SITE_URL tidak valid.'); }
  if (site.protocol !== 'https:' || site.pathname !== '/' || site.search || site.hash) return response.status(503).send('CMS_SITE_URL harus origin HTTPS.');
  const cookies = Object.fromEntries((request.headers.cookie || '').split(';').map(value => value.trim().split('=')));
  if (!validState(cookies.cms_oauth_state, request.query.state)) return response.status(403).send('Sesi login tidak valid. Silakan coba lagi.');
  if (typeof request.query.code !== 'string') return response.status(400).send('GitHub tidak mengirim kode login.');

  let token;
  try {
    const result = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: GITHUB_CLIENT_ID, client_secret: GITHUB_CLIENT_SECRET,
        code: request.query.code, redirect_uri: new URL('/api/callback', site).href })
    });
    const data = await result.json();
    if (!result.ok || !data.access_token) throw new Error('GitHub OAuth gagal');
    token = data.access_token;
  } catch {
    return response.status(502).send('Login GitHub gagal. Silakan coba lagi.');
  }

  const origin = site.origin;
  const message = `authorization:github:success:${JSON.stringify({ token, provider: 'github' })}`;
  const html = `<!doctype html><html lang="id"><meta charset="utf-8"><title>Login Om Saf Kue</title><body>Login berhasil. Jendela ini akan ditutup.<script>
    const origin = ${JSON.stringify(origin)};
    const message = ${JSON.stringify(message)};
    if (window.opener) {
      window.addEventListener('message', event => {
        if (event.origin === origin && event.source === window.opener && event.data === 'authorizing:github') {
          window.opener.postMessage(message, origin);
          window.close();
        }
      });
      window.opener.postMessage('authorizing:github', origin);
    }
  </script></body></html>`;
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.setHeader('Content-Security-Policy', `default-src 'none'; script-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'`);
  response.send(html);
}
