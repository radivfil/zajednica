import type { APIRoute } from 'astro';

/** robots.txt s poveznicom na sitemap (poštuje SITE/BASE). */
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/sitemap-index.xml`, site).href;
  const body =
    import.meta.env.PUBLIC_PREVIEW === 'true'
      ? 'User-agent: *\nDisallow: /\n' // pregledna verzija: ne indeksirati
      : `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${sitemap}\n`;
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
