import { authClient } from "../lib/auth";

type Product = { name: string; detail: string; description: string; kind: string; images: string[] };
const authPanel = document.querySelector<HTMLElement>("#auth-panel")!;
const catalogPanel = document.querySelector<HTMLElement>("#catalog-panel")!;
const form = document.querySelector<HTMLFormElement>("#auth-form")!;
const authNotice = document.querySelector<HTMLElement>("#auth-notice")!;
const saveNotice = document.querySelector<HTMLElement>("#save-notice")!;
const productsList = document.querySelector<HTMLElement>("#product-list")!;
const modeButton = document.querySelector<HTMLButtonElement>("#auth-mode")!;
let signingUp = false;
let verifyingEmail = false;
let products: Product[] = [];

function notice(target: HTMLElement, text: string) { target.textContent = text; }
async function token() {
  const result = await authClient.getSession();
  if (result.error) throw result.error;
  return result.data?.session?.token || null;
}

async function showCatalog() {
  const jwt = await token();
  if (!jwt) {
    notice(authNotice, "Token tidak ditemukan. Silakan login kembali.");
    return;
  }
  try {
    const response = await fetch("/api/catalog?admin=1", { headers: { Authorization: `Bearer ${jwt}` } });
    const data = await response.json();
    if (!response.ok) {
      notice(authNotice, `Error ${response.status}: ${data.error || "Katalog gagal dimuat."}`);
      return;
    }
    products = data.products;
    authPanel.hidden = true;
    catalogPanel.hidden = false;
    renderProducts();
  } catch (error) {
    notice(authNotice, error instanceof Error ? error.message : "Katalog gagal dimuat.");
  }
}

function renderProducts() {
  productsList.replaceChildren();
  products.forEach((product, index) => {
    const section = document.createElement('section');
    section.className = 'product-editor';
    const heading = document.createElement('h2');
    heading.textContent = product.name || `Produk ${index + 1}`;
    section.append(heading);
    const fields: Array<[keyof Product, string, 'text' | 'textarea' | 'select']> = [
      ['name', 'Nama kue', 'text'], ['detail', 'Rasa / bahan singkat', 'text'], ['description', 'Deskripsi', 'textarea'], ['kind', 'Kategori', 'select'],
    ];
    for (const [key, label, type] of fields) {
      const wrap = document.createElement('label'); wrap.className = 'field'; wrap.append(document.createTextNode(label));
      const input = type === 'textarea' ? document.createElement('textarea') : type === 'select' ? document.createElement('select') : document.createElement('input');
      if (type === 'select') for (const value of ['Manis', 'Gurih']) { const option = document.createElement('option'); option.value = value; option.textContent = value; input.append(option); }
      input.value = product[key] as string;
      input.addEventListener('input', () => { product[key] = input.value; heading.textContent = product.name || `Produk ${index + 1}`; });
      wrap.append(input); section.append(wrap);
    }
    const imageLabel = document.createElement('div'); imageLabel.className = 'field';
    const label = document.createElement('strong'); label.textContent = 'Foto produk (alamat di /images/)'; imageLabel.append(label);
    const imageRows = document.createElement('div'); imageRows.className = 'images-list';
    const renderImages = () => {
      imageRows.replaceChildren();
      product.images.forEach((image, imageIndex) => {
        const row = document.createElement('div'); row.className = 'image-row';
        const input = document.createElement('input'); input.value = image; input.setAttribute('aria-label', `Alamat foto ${imageIndex + 1}`);
        input.addEventListener('input', () => { product.images[imageIndex] = input.value; });
        const remove = document.createElement('button'); remove.className = 'remove-image'; remove.type = 'button'; remove.textContent = 'Hapus foto';
        remove.addEventListener('click', () => { product.images.splice(imageIndex, 1); renderImages(); });
        row.append(input, remove); imageRows.append(row);
      });
    };
    renderImages();
    const addImage = document.createElement('button'); addImage.className = 'text-button add-image'; addImage.type = 'button'; addImage.textContent = 'Tambah alamat foto';
    addImage.addEventListener('click', () => { product.images.push(''); renderImages(); });
    imageLabel.append(imageRows, addImage); section.append(imageLabel);
    const removeProduct = document.createElement('button'); removeProduct.className = 'remove-product'; removeProduct.type = 'button'; removeProduct.textContent = 'Hapus produk';
    removeProduct.addEventListener('click', () => { products.splice(index, 1); renderProducts(); });
    section.append(removeProduct); productsList.append(section);
  });
}

modeButton.addEventListener('click', () => {
  signingUp = !signingUp;
  document.querySelector<HTMLElement>('#name-label')!.hidden = !signingUp;
  document.querySelector<HTMLInputElement>('#auth-name')!.hidden = !signingUp;
  document.querySelector<HTMLInputElement>('#auth-name')!.required = signingUp;
  document.querySelector<HTMLInputElement>('#auth-password')!.autocomplete = signingUp ? 'new-password' : 'current-password';
  document.querySelector<HTMLElement>('#auth-title')!.textContent = signingUp ? 'Buat akun pemilik.' : 'Masuk untuk mengelola kue.';
  document.querySelector<HTMLButtonElement>('#auth-submit')!.textContent = signingUp ? 'Buat akun' : 'Masuk';
  modeButton.textContent = signingUp ? 'Sudah punya akun? Masuk' : 'Buat akun pemilik';
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  const email = document.querySelector<HTMLInputElement>('#auth-email')!.value.trim();
  const password = document.querySelector<HTMLInputElement>('#auth-password')!.value;
  try {
    notice(authNotice, 'Memproses login…');
    if (verifyingEmail) {
      const otp = document.querySelector<HTMLInputElement>('#auth-otp')!.value.trim();
      const verified = await authClient.emailOtp.verifyEmail({ email, otp });
      if (verified.error) throw verified.error;
      verifyingEmail = false;
      const signedIn = await authClient.signIn.email({ email, password });
      if (signedIn.error) throw signedIn.error;
      document.querySelector<HTMLInputElement>('#auth-otp')!.hidden = true;
      document.querySelector<HTMLElement>('#otp-label')!.hidden = true;
      document.querySelector<HTMLInputElement>('#auth-otp')!.required = false;
    } else if (signingUp) {
      const result = await authClient.signUp.email({ name: document.querySelector<HTMLInputElement>('#auth-name')!.value.trim(), email, password });
      if (result.error) throw result.error;
      verifyingEmail = true;
      document.querySelector<HTMLInputElement>('#auth-otp')!.hidden = false;
      document.querySelector<HTMLElement>('#otp-label')!.hidden = false;
      document.querySelector<HTMLInputElement>('#auth-otp')!.required = true;
      document.querySelector<HTMLElement>('#auth-title')!.textContent = 'Periksa email Anda.';
      document.querySelector<HTMLButtonElement>('#auth-submit')!.textContent = 'Verifikasi email';
      modeButton.hidden = true;
      notice(authNotice, 'Masukkan kode verifikasi yang dikirim Neon Auth ke email Anda.');
      return;
    } else {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) throw result.error;
    }
    await showCatalog();
  } catch (error) { notice(authNotice, error instanceof Error ? error.message : 'Login gagal.'); }
});

document.querySelector<HTMLButtonElement>('#sign-out')!.addEventListener('click', async () => {
  await authClient.signOut(); catalogPanel.hidden = true; authPanel.hidden = false; form.reset();
});
document.querySelector<HTMLButtonElement>('#add-product')!.addEventListener('click', () => {
  products.push({ name: '', detail: '', description: '', kind: 'Manis', images: ['/images/'] }); renderProducts();
  productsList.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
document.querySelector<HTMLButtonElement>('#save-products')!.addEventListener('click', async event => {
  const button = event.currentTarget as HTMLButtonElement;
  button.disabled = true;
  try {
    const jwt = await token();
    if (!jwt) throw new Error('Sesi habis. Masuk kembali.');
    const response = await fetch('/api/catalog', { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` }, body: JSON.stringify({ products }) });
    const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Katalog gagal disimpan.');
    notice(saveNotice, 'Katalog berhasil disimpan. Perubahan tampil di halaman publik.');
  } catch (error) { notice(saveNotice, error instanceof Error ? error.message : 'Katalog gagal disimpan.'); }
  finally { button.disabled = false; }
});

token().then(async jwt => { if (jwt) await showCatalog(); }).catch(error => notice(authNotice, error.message));
