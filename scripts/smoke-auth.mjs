const base = process.env.TEST_BASE_URL || 'http://localhost:4321';
const email = process.env.ADMIN_EMAIL;
const password = process.env.NEW_ADMIN_PASSWORD;
if (!email || !password) throw new Error('Kredensial uji belum tersedia.');

const signIn = await fetch(`${base}/api/auth/sign-in/email`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', origin: base },
  body: JSON.stringify({ email, password }),
});
if (!signIn.ok) throw new Error(`Login gagal: HTTP ${signIn.status}`);
const cookie = signIn.headers.get('set-cookie')?.split(';')[0];
if (!cookie) throw new Error('Cookie sesi tidak diterima.');

const catalog = await fetch(`${base}/api/catalog/`, { headers: { cookie } });
if (!catalog.ok) throw new Error(`Akses admin gagal: HTTP ${catalog.status}`);
const data = await catalog.json();
if (!Array.isArray(data.products)) throw new Error('Respons katalog tidak valid.');

const storage = await fetch(`${base}/api/image-usage/`, { headers: { cookie } });
if (!storage.ok) throw new Error(`Pemakaian foto gagal dimuat: HTTP ${storage.status}`);
const usage = await storage.json();
if (!Number.isFinite(usage.usedBytes) || usage.limitBytes !== 1024 ** 3) throw new Error('Respons pemakaian foto tidak valid.');

const anonymous = await fetch(`${base}/api/catalog/`);
if (anonymous.status !== 401) throw new Error(`Akses tanpa login tidak ditolak: HTTP ${anonymous.status}`);

const anonymousStorage = await fetch(`${base}/api/image-usage/`);
if (anonymousStorage.status !== 401) throw new Error(`Pemakaian foto terbuka tanpa login: HTTP ${anonymousStorage.status}`);

console.log(`Login dan API admin berhasil; ${data.products.length} produk, ${usage.imageCount} foto, ${usage.usedBytes} byte terpakai.`);
