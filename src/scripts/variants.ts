export type Variant = { name: string; price: number };

export function addVariantRow(container: HTMLElement, variant: Variant = { name: '', price: 0 }) {
  const row = document.createElement('div');
  row.className = 'variant-row';
  const name = document.createElement('input');
  name.placeholder = 'Ukuran, mis. Mini';
  name.setAttribute('aria-label', 'Nama varian');
  name.maxLength = 80;
  name.required = true;
  name.value = variant.name;
  const price = document.createElement('input');
  price.type = 'number';
  price.min = '1';
  price.step = '1';
  price.placeholder = 'Harga (Rp)';
  price.setAttribute('aria-label', 'Harga varian dalam rupiah');
  price.required = true;
  price.value = variant.price ? String(variant.price) : '';
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'remove-image';
  remove.textContent = 'Hapus';
  remove.addEventListener('click', () => row.remove());
  row.append(name, price, remove);
  container.append(row);
}

export function readVariants(container: HTMLElement): Variant[] {
  const variants = [...container.querySelectorAll<HTMLElement>('.variant-row')].map(row => {
    const [name, price] = row.querySelectorAll<HTMLInputElement>('input');
    return { name: name.value.trim(), price: Number(price.value) };
  });
  if (variants.some(item => !item.name || !Number.isSafeInteger(item.price) || item.price <= 0) || new Set(variants.map(item => item.name.toLowerCase())).size !== variants.length) {
    throw new Error('Isi varian dengan nama unik dan harga rupiah yang valid.');
  }
  return variants;
}

export function readPrice(input: HTMLInputElement, variants: Variant[]): number | null {
  if (variants.length) return null;
  const price = Number(input.value);
  if (!Number.isSafeInteger(price) || price <= 0) throw new Error('Isi harga produk dalam rupiah.');
  return price;
}

export function updatePriceField(input: HTMLInputElement, container: HTMLElement) {
  const hasVariants = !!container.querySelector('.variant-row');
  input.required = !hasVariants;
  input.disabled = hasVariants;
  input.closest<HTMLElement>('.field')!.hidden = hasVariants;
}
