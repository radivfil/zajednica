/** Normalizirana stavka vijesti koja se zapisuje u src/data/news.json */
export interface NewsItem {
  id: string;
  title: string;
  /** Kratki sažetak (≤ 220 znakova, bez HTML-a). Cijeli tekst se NE kopira. */
  summary: string;
  url: string;
  image?: string;
  /** ISO 8601 */
  date: string;
  clubSlug: string;
}

export interface ClubFeed {
  slug: string;
  shortName: string;
  feed: { type: 'rss' | 'wordpress'; url: string } | null;
}

/**
 * Sučelje izvora vijesti. Novi izvor (npr. lokalni news portal) = nova
 * implementacija ovog sučelja + upis u adapters/index.ts.
 */
export interface NewsAdapter {
  /** Jedinstveni naziv izvora (za zapisnik) */
  id: string;
  /** Isključeni izvori se preskaču */
  enabled: boolean;
  fetch(ctx: { clubs: ClubFeed[]; log: (msg: string) => void }): Promise<NewsItem[]>;
}
