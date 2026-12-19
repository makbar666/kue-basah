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