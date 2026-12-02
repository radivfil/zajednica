/** Zadani izvor: feed svakog kluba iz clubs.json (RSS/Atom ili WordPress). */
import type { NewsAdapter } from '../types';
import { fetchRss } from './rss';
import { fetchWordPress } from './wordpress';

export const clubFeedsAdapter: NewsAdapter = {
  id: 'club-feeds',
  enabled: true,
  async fetch({ clubs, log }) {
    const withFeed = clubs.filter((c) => c.feed);
    const results = await Promise.allSettled(
      withFeed.map((c) => (c.feed!.type === 'wordpress' ? fetchWordPress(c.feed!.url, c.slug) : fetchRss(c.feed!.url, c.slug))),
    );
    return results.flatMap((r, i) => {
      const c = withFeed[i];
      if (r.status === 'fulfilled') {
        log(`  ✓ ${c.shortName}: ${r.value.length} vijesti`);
        return r.value;
      }
      log(`  ✗ ${c.shortName}: ${(r.reason as Error).message}`);
      // Greška se baca dalje kao oznaka da se zadrže stare vijesti kluba
      return [{ __failed: c.slug } as never];
    });
  },
};
