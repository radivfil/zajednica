/**
 * WordPress REST API: /wp-json/wp/v2/posts?_embed
 * `url` u clubs.json može biti korijen weba (https://klub.hr/) ili puna REST putanja.
 */
import { get } from './http';
import { hashId, safeUrl, stripHtml, summarize, toIsoDate } from '../normalize';
import type { NewsItem } from '../types';

interface WpPost {
  link: string;
  date_gmt: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  _embedded?: { 'wp:featuredmedia'?: Array<{ source_url?: string; media_details?: { sizes?: Record<string, { source_url: string }> } }> };
}

export async function fetchWordPress(siteUrl: string, clubSlug: string, limit = 10): Promise<NewsItem[]> {
  const endpoint = siteUrl.includes('/wp-json/')
    ? siteUrl
    : new URL(`wp-json/wp/v2/posts?per_page=${limit}&_embed=wp:featuredmedia&_fields=link,date_gmt,title,excerpt,_links,_embedded`, siteUrl.endsWith('/') ? siteUrl : `${siteUrl}/`).href;
  const posts = (await (await get(endpoint)).json()) as WpPost[];
  return posts.flatMap<NewsItem>((p) => {
    const url = safeUrl(p.link);
    const date = toIsoDate(p.date_gmt ? `${p.date_gmt}Z` : undefined);
    if (!url || !date) return [];
    const media = p._embedded?.['wp:featuredmedia']?.[0];
    const image = safeUrl(media?.media_details?.sizes?.medium_large?.source_url ?? media?.media_details?.sizes?.large?.source_url ?? media?.source_url);
    return [{ id: hashId(url), title: stripHtml(p.title.rendered), summary: summarize(stripHtml(p.excerpt.rendered)), url, image, date, clubSlug }];
  });
}
