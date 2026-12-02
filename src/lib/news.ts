/**
 * Spaja dva izvora vijesti u jedan normalizirani niz:
 *  1. src/data/news.json      — agregirano skriptom `npm run fetch-news` (samo naslov, sažetak, slika, poveznica)
 *  2. src/content/news/*.md   — ručno unesene vijesti (CMS), za klubove bez web stranice i za Zajednicu
 */
import { getEntries } from '@/lib/content';
import feedItems from '@/data/news.json';
import { url } from './url';

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  image?: string;
  imageAlt?: string;
  date: Date;
  clubSlug?: string;
  /** feed = vanjski izvor (otvara se u novoj kartici), local = stranica na portalu */
  source: 'feed' | 'local';
}

interface FeedJsonItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  image?: string;
  date: string;
  clubSlug: string;
}

/** Iz Markdowna izvlači kratki sažetak ako ga urednik nije upisao. */
function excerpt(md: string, len = 180): string {
  const text = md.replace(/!\[.*?\]\(.*?\)/g, '').replace(/[#>*_`\[\]]|\(.*?\)/g, '').replace(/\s+/g, ' ').trim();
  return text.length > len ? text.slice(0, len).replace(/\s\S*$/, '') + '…' : text;
}

export async function getAllNews(): Promise<NewsItem[]> {
  const local = (await getEntries('news', ({ data }) => !data.draft)).map<NewsItem>((e) => ({
    id: `local-${e.id}`,
    title: e.data.title,
    summary: e.data.summary ?? excerpt(e.body ?? ''),
    url: url(`/vijesti/${e.id}/`),
    image: e.data.image,
    imageAlt: e.data.imageAlt,
    date: e.data.date,
    clubSlug: e.data.club || undefined,
    source: 'local',
  }));

  const fetched = (feedItems as FeedJsonItem[]).map<NewsItem>((n) => ({ ...n, date: new Date(n.date), source: 'feed' }));

  return [...local, ...fetched].sort((a, b) => b.date.getTime() - a.date.getTime());
}
