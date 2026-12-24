import type { APIContext } from 'astro';
import { getCatalogData, getSiteUrl } from '@/lib/catalog';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatDate(value?: string | Date | null): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export async function GET({ site }: APIContext) {
  const siteUrl = getSiteUrl(site);
  const { products } = await getCatalogData();

  const latestUpdate = products
    .map((p) => formatDate(p.updated_at))
    .filter((d): d is string => Boolean(d))
    .sort()
    .pop();

  const urls: Array<{ loc: string; lastmod?: string | null; priority: string; changefreq: string }> = [
    { loc: `${siteUrl}/`, lastmod: latestUpdate, priority: '1.0', changefreq: 'weekly' },
    { loc: `${siteUrl}/produk/`, lastmod: latestUpdate, priority: '0.9', changefreq: 'weekly' },
    ...products.map((product) => ({
      loc: `${siteUrl}/produk/${product.slug}/`,
      lastmod: formatDate(product.updated_at),
      priority: '0.8',
      changefreq: 'weekly',
    })),
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((entry) => {
      const parts = [
        `  <url>`,
        `    <loc>${escapeXml(entry.loc)}</loc>`,
        entry.lastmod ? `    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : null,
        `    <changefreq>${entry.changefreq}</changefreq>`,
        `    <priority>${entry.priority}</priority>`,
        `  </url>`,
      ].filter(Boolean);
      return parts.join('\n');
    }),
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
