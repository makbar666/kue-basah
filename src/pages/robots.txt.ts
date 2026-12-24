import type { APIContext } from 'astro';
import { getSiteUrl } from '@/lib/catalog';

export async function GET({ site }: APIContext) {
  const siteUrl = getSiteUrl(site);
  const body = [
    'User-agent: *',
    'Allow: /',
    'Allow: /api/image',
    'Disallow: /admin',
    'Disallow: /admin/',
    'Disallow: /api/catalog',
    'Disallow: /api/categories',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
