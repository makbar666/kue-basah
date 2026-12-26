import fallbackCatalog from '../data/catalog.json';
import { sql } from './database';

export interface ProductVariant {
  name: string;
  price: number;
  discountPrice?: number | null;
}

export interface CatalogProduct {
  id?: number;
  name: string;
  slug: string;
  detail: string;
  description: string;
  kind: string;
  images: string[];
  variants?: ProductVariant[];
  price?: number | null;
  discount_price?: number | null;
  min_order_quantity?: number;
  request_min_quantity?: number | null;
  updated_at?: string | Date | null;
}

export const SITE_NAME = 'Om Saf Kue';
export const DEFAULT_SITE_URL = 'https://kue-basah-mauve.vercel.app';
export const WHATSAPP_NUMBER = '6281375259962';
export const SOCIAL_LINKS = [
  'https://www.instagram.com/omsafkue_/',
  'https://www.tiktok.com/@omsafkue___',
];

export function getSiteUrl(astroSite?: URL): string {
  const raw = import.meta.env.PUBLIC_SITE_URL || astroSite?.toString() || DEFAULT_SITE_URL;
  return raw.replace(/\/+$/, '');
}

export function toAbsoluteUrl(pathOrUrl: string, siteUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${siteUrl}${normalized}`;
}

export function slugifyProduct(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'produk';
}

function assignUniqueSlugs<T extends { name: string }>(items: T[]): Array<T & { slug: string }> {
  const used = new Map<string, number>();
  return items.map((item) => {
    const base = slugifyProduct(item.name);
    const count = used.get(base) || 0;
    used.set(base, count + 1);
    const slug = count === 0 ? base : `${base}-${count + 1}`;
    return { ...item, slug };
  });
}

export async function getCatalogData(): Promise<{
  products: CatalogProduct[];
  kinds: string[];
}> {
  const fallbackProducts = assignUniqueSlugs(
    fallbackCatalog.products.filter((cake) => cake.name && cake.images?.length)
  );
  let products: CatalogProduct[] = fallbackProducts;
  let kinds: string[] = [...new Set(fallbackProducts.map((cake) => cake.kind))];

  try {
    const rows = await sql`
      SELECT id, name, detail, description, kind, images, variants, price, discount_price, min_order_quantity, request_min_quantity, updated_at
      FROM products
      ORDER BY position, name
    `;
    products = assignUniqueSlugs(rows as unknown as Array<Omit<CatalogProduct, 'slug'>>);
    const categories = await sql`SELECT name FROM categories ORDER BY position, id`;
    kinds = categories.map((category) => String(category.name));
  } catch {
    // Local preview stays usable before the database is connected.
  }

  return { products, kinds };
}

export function getProductPricing(product: CatalogProduct) {
  const variants = (product.variants || []).filter((v) => Number(v.price) > 0);
  if (variants.length > 0) {
    const effectivePrices = variants.map((v) => Number(v.discountPrice || v.price));
    return {
      hasPrice: true,
      isVariant: true,
      minPrice: Math.min(...effectivePrices),
      maxPrice: Math.max(...effectivePrices),
      variants,
    };
  }
  const basePrice = Number(product.price || 0);
  const effectivePrice = Number(product.discount_price || basePrice);
  if (basePrice > 0 && effectivePrice > 0) {
    return {
      hasPrice: true,
      isVariant: false,
      minPrice: effectivePrice,
      maxPrice: effectivePrice,
      variants: [],
    };
  }
  return {
    hasPrice: false,
    isVariant: false,
    minPrice: 0,
    maxPrice: 0,
    variants: [],
  };
}

export function buildOrganizationSchema(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: `${siteUrl}/`,
    logo: toAbsoluteUrl('/om-saf-kue-logo.png', siteUrl),
    sameAs: SOCIAL_LINKS,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: `+${WHATSAPP_NUMBER}`,
      contactType: 'customer service',
      availableLanguage: ['Indonesian'],
    },
  };
}

export function buildWebSiteSchema(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: `${siteUrl}/`,
    inLanguage: 'id-ID',
    description:
      'Katalog kue basah dan jajanan pasar Om Saf Kue. Pilih kue favorit untuk camilan harian maupun snack box, lalu pesan langsung lewat WhatsApp.',
  };
}

export function buildBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildProductSchema(product: CatalogProduct, siteUrl: string) {
  const productUrl = `${siteUrl}/produk/${product.slug}/`;
  const pricing = getProductPricing(product);
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: `${product.detail}. ${product.description}`,
    image: product.images.map((img) => toAbsoluteUrl(img, siteUrl)),
    category: product.kind,
    url: productUrl,
    brand: {
      '@type': 'Brand',
      name: SITE_NAME,
    },
  };

  if (pricing.hasPrice) {
    if (pricing.isVariant && pricing.variants.length > 1) {
      schema.offers = {
        '@type': 'AggregateOffer',
        priceCurrency: 'IDR',
        lowPrice: pricing.minPrice,
        highPrice: pricing.maxPrice,
        offerCount: pricing.variants.length,
        offers: pricing.variants.map((variant) => ({
          '@type': 'Offer',
          name: `${product.name} - ${variant.name}`,
          priceCurrency: 'IDR',
          price: Number(variant.discountPrice || variant.price),
          availability: 'https://schema.org/InStock',
          url: productUrl,
        })),
      };
    } else {
      schema.offers = {
        '@type': 'Offer',
        priceCurrency: 'IDR',
        price: pricing.minPrice,
        availability: 'https://schema.org/InStock',
        url: productUrl,
      };
    }
  }

  return schema;
}

export function buildItemListSchema(products: CatalogProduct[], siteUrl: string, listName: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: listName,
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: product.name,
      url: `${siteUrl}/produk/${product.slug}/`,
    })),
  };
}
