import type { APIRoute } from 'astro';
import { site } from '../data/site';
import { getRutas } from '../lib/paginas';

// Home, índice de guías y todas las páginas de contenido. /panel/ queda fuera a propósito (noindex).
export const GET: APIRoute = async () => {
  const hoy = new Date().toISOString().slice(0, 10);
  const rutas = await getRutas();
  const urls = [
    { href: '/', lastmod: hoy, priority: '1.0' },
    ...rutas
      .filter(ruta => ruta.grupo !== 'guia')
      .map(ruta => ({ href: ruta.href, lastmod: hoy, priority: '0.8' })),
    { href: '/guias/', lastmod: hoy, priority: '0.6' },
    ...rutas
      .filter(ruta => ruta.grupo === 'guia')
      .map(ruta => ({ href: ruta.href, lastmod: (ruta.actualizado ?? new Date()).toISOString().slice(0, 10), priority: '0.6' }))
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    url => `  <url>
    <loc>${new URL(url.href, site.seo.canonical).href}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <priority>${url.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
