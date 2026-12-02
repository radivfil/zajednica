/**
 * PRIMJER budućeg izvora: lokalni news portal (npr. sportska rubrika).
 * Isključeno prema zadanim postavkama (enabled: false).
 *
 * Za uključivanje:
 *  1. upisati RSS adresu rubrike u FEED_URL,
 *  2. definirati kako se vijest povezuje s klubom (ključne riječi po klubu u KEYWORDS),
 *  3. postaviti enabled: true,
 *  4. provjeriti uvjete korištenja portala (prikazujemo samo naslov, sažetak i poveznicu).
 */
import type { NewsAdapter } from '../types';
import { fetchRss } from './rss';

const FEED_URL = ''; // npr. 'https://primjer-portala.hr/sport/feed/'
/** slug kluba → ključne riječi u naslovu */
const KEYWORDS: Record<string, string[]> = {
  // 'nk-dugo-selo': ['NK Dugo Selo'],
};

export const localPortalAdapter: NewsAdapter = {
  id: 'local-portal',
  enabled: false,
  async fetch({ log }) {
    if (!FEED_URL) return [];
    const items = await fetchRss(FEED_URL, '', 50);
    return items.flatMap((it) => {
      const slug = Object.entries(KEYWORDS).find(([, kws]) => kws.some((k) => it.title.toLowerCase().includes(k.toLowerCase())))?.[0];
      return slug ? [{ ...it, clubSlug: slug }] : [];
    }).map((it) => (log(`  ✓ portal → ${it.clubSlug}: ${it.title}`), it));
  },
};
