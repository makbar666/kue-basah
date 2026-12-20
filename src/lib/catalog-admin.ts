import { verifyJwtToken } from './auth';
import { MAX_PRODUCT_IMAGES } from './catalog-limits';

export type Variant = { name: string; price: number; discountPrice?: number | null };
export type ProductInput = {
  name: string;
  detail: string;
  description: string;
  kind: string;
  images: string[];
  variants: Variant[];
  price: number | null;
  discountPrice: number | null;
  minOrderQuantity?: number;
  requestMinQuantity?: number | null;
};

export function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
}

export async function authorize(request: Request): Promise<Response | null> {
  const header = request.headers.get('Authorization');
  if (!header?.startsWith('Bearer ')) return json({ error: 'Authorization required' }, 401);
  const payload = await verifyJwtToken(header.slice(7));
  if (!payload) return json({ error: 'Invalid or expired token' }, 401);
  const email = import.meta.env.ADMIN_EMAIL;
  if (!email) return json({ error: 'Server misconfigured' }, 500);
  if (payload.emailVerified !== true || String(payload.email).toLowerCase() !== email.toLowerCase()) return json({ error: 'Admin access required' }, 403);
  return null;
}

export function validateProduct(value: unknown): string | null {
  if (!value || typeof value !== 'object') return 'Data produk tidak valid.';
  const product = value as Partial<ProductInput>;
  if (product.minOrderQuantity !== undefined && (typeof product.minOrderQuantity !== 'number' || !Number.isInteger(product.minOrderQuantity) || product.minOrderQuantity < 1 || product.minOrderQuantity > 99)) return 'Jumlah minimum harus antara 1 dan 99.';
  if (product.requestMinQuantity != null && (typeof product.requestMinQuantity !== 'number' || !Number.isInteger(product.requestMinQuantity) || product.requestMinQuantity < (product.minOrderQuantity ?? 1) || product.requestMinQuantity > 99)) return 'Batas request harus sama atau lebih besar dari minimum pesanan, maksimal 99.';
  if (Array.isArray(product.images) && product.images.length > MAX_PRODUCT_IMAGES) return `Maksimal ${MAX_PRODUCT_IMAGES} foto produk.`;
  if (typeof product.name !== 'string' || !product.name.trim() || product.name.length > 100 ||
      typeof product.detail !== 'string' || !product.detail.trim() || product.detail.length > 180 ||
      typeof product.description !== 'string' || !product.description.trim() || product.description.length > 1000 ||
      typeof product.kind !== 'string' || !product.kind.trim() || product.kind.length > 60 ||
      !Array.isArray(product.images) || !product.images.length ||
      product.images.some(image => typeof image !== 'string' || !image.trim()) ||
      !Array.isArray(product.variants)) return 'Lengkapi data dan foto produk.';
  if (product.variants.length) {
    if (product.price != null || product.discountPrice != null) return 'Harga produk harus kosong saat varian digunakan.';
    const names = new Set<string>();
    for (const variant of product.variants) {
      if (!variant || typeof variant.name !== 'string' || !variant.name.trim() || variant.name.length > 80 ||
          !Number.isSafeInteger(variant.price) || variant.price <= 0 ||
          (variant.discountPrice != null && (!Number.isSafeInteger(variant.discountPrice) || variant.discountPrice <= 0 || variant.discountPrice >= variant.price))) return 'Nama atau harga varian tidak valid.';
      const name = variant.name.trim().toLowerCase();
      if (names.has(name)) return 'Nama varian tidak boleh sama.';
      names.add(name);
    }
  } else if (!Number.isSafeInteger(product.price) || !product.price || product.price <= 0 ||
             (product.discountPrice != null && (!Number.isSafeInteger(product.discountPrice) || product.discountPrice <= 0 || product.discountPrice >= product.price))) {
    return 'Isi harga produk dan pastikan diskon lebih kecil dari harga normal.';
  }
  return null;
}
