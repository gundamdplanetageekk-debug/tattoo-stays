import type { APIRoute } from 'astro';
import meta from '../data/meta.json';
import cities from '../data/cities.json';
import stays from '../data/stays.json';
import guides from '../data/guides.json';

export const GET: APIRoute = () => {
  const urls = [
    '/',
    ...cities.filter((c) => stays.some((s) => s.city === c.id)).map((c) => `/${c.id}/`),
    ...guides.map((g) => `/guides/${g.slug}/`),
    '/about/',
    '/contact/',
    '/privacy/',
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${meta.siteUrl}${u}</loc><lastmod>${meta.dataReviewed}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
