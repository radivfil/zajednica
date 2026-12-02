// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

/**
 * SITE i BASE se mogu nadjačati varijablama okruženja:
 *  - Cloudflare Pages / vlastita domena: SITE=https://zsugds.hr  (BASE prazno)
 *  - GitHub Pages bez domene:          SITE=https://<user>.github.io BASE=/zajednica
 */
const site = process.env.SITE || 'https://zsugds.hr';
const base = process.env.BASE || '/';

/**
 * Odredišta preusmjeravanja moraju sadržavati BASE (npr. /zajednica na GitHub Pages).
 * @param {Record<string, string>} map
 */
const withBase = (map) =>
  Object.fromEntries(Object.entries(map).map(([from, to]) => [from, `${base.replace(/\/$/, '')}${to}`]));

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  output: 'static',
  build: { format: 'directory', inlineStylesheets: 'always' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  /**
   * Preusmjeravanja sa starih adresa zsugds.hr (indeksirane podstranice) na nove rute.
   * Statički se generiraju kao HTML preusmjeravanja (rade na GitHub i Cloudflare Pages).
   */
  redirects: withBase({
    '/zajednica-sportskih-udruga-grada-dugog-sela/': '/o-zajednici/',
    '/nk-dugo-selo/': '/klubovi/nk-dugo-selo/',
    '/muski-rukometni-klub-dugo-selo/': '/klubovi/muski-rukometni-klub-dugo-selo/',
    '/zenski-rukometni-klub-dugo-selo/': '/klubovi/zenski-rukometni-klub-dugo-selo/',
    '/kosarkaski-klub-dugo-selo/': '/klubovi/kosarkaski-klub-dugo-selo/',
    '/odbojaski-klub-dugo-selo/': '/klubovi/odbojkaski-klub-dugo-selo/',
    '/karate-klub-dugo-selo/': '/klubovi/kyokushin-karate-klub-dugo-selo/',
    '/taekwondo-klub-dugo-selo/': '/klubovi/taekwondo-klub-dugo-selo/',
    '/kuglacki-klub-dugo-selo/': '/klubovi/kuglacki-klub-dugo-selo-1934/',
    '/biciklisticki-klub-dugo-selo/': '/klubovi/biciklisticki-klub-dugo-selo/',
    '/srd-dugo-selo-rugvica/': '/klubovi/srd-dugo-selo-rugvica/',
    '/auto-klub-dugo-selo/': '/klubovi/auto-klub-dugo-selo/',
  }),
  i18n: {
    // Hrvatski je zadani jezik bez prefiksa; engleske rute idu pod /en/ (vidi src/i18n/).
    defaultLocale: 'hr',
    locales: ['hr', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/admin/') && !page.includes('/404'),
      i18n: { defaultLocale: 'hr', locales: { hr: 'hr-HR', en: 'en-GB' } },
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
