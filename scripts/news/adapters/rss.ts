/** RSS 2.0 i Atom parser (fast-xml-parser, bez teških ovisnosti). */
import { XMLParser } from 'fast-xml-parser';
import { get } from './http';
import { firstImage, hashId, safeUrl, stripHtml, summarize, toIsoDate } from '../normalize';
import type { NewsItem } from '../types';

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@', textNodeName: '#text', cdataPropName: '#cdata' });
const arr = <T>(x: T | T[] | undefined): T[] => (x === undefined ? [] : Array.isArray(x) ? x : [x]);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const text = (x: any): string => (x == null ? '' : typeof x === 'string' || typeof x === 'number' ? String(x) : x['#cdata'] ?? x['#text'] ?? '');

export async function fetchRss(feedUrl: string, clubSlug: string, limit = 10): Promise<NewsItem[]> {
  const xml = await (await get(feedUrl)).text();
  const doc = parser.parse(xml);
  const out: NewsItem[] = [];

  // RSS 2.0
  for (const it of arr(doc?.rss?.channel?.item).slice(0, limit)) {
    const url = safeUrl(text(it.link), feedUrl);
    const date = toIsoDate(text(it.pubDate) || text(it['dc:date']));
    if (!url || !date) continue;
    const html = text(it['content:encoded']) || text(it.description);
    const image =
      safeUrl(it.enclosure?.['@type']?.startsWith('image') ? it.enclosure['@url'] : undefined) ??
      safeUrl(arr(it['media:content'])[0]?.['@url']) ??
      safeUrl(it['media:thumbnail']?.['@url']) ??
      firstImage(html);
    out.push({ id: hashId(url), title: stripHtml(text(it.title)), summary: summarize(stripHtml(text(it.description) || html)), url, image, date, clubSlug });
  }

  // Atom
  for (const e of arr(doc?.feed?.entry).slice(0, limit)) {
    const links = arr(e.link);
    const alt = links.find((l) => !l['@rel'] || l['@rel'] === 'alternate') ?? links[0];
    const url = safeUrl(alt?.['@href'], feedUrl);
    const date = toIsoDate(text(e.published) || text(e.updated));
    if (!url || !date) continue;
    const html = text(e.content) || text(e.summary);
    out.push({ id: hashId(url), title: stripHtml(text(e.title)), summary: summarize(stripHtml(text(e.summary) || html)), url, image: firstImage(html), date, clubSlug });
  }
  return out.filter((i) => i.title);
}
