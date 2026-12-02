/** Pomoćne funkcije za čišćenje i normalizaciju sadržaja iz feedova. */
import { createHash } from 'node:crypto';

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', laquo: '«', raquo: '»', bdquo: '„', ldquo: '“', rdquo: '”', rsquo: '’', lsquo: '‘' };

export function decodeEntities(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}

export function stripHtml(html: string): string {
  return decodeEntities(
    html
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

/** Skraćuje na cijelu riječ; uklanja WordPressove "[…]" i "Read more" repove. */
export function summarize(text: string, max = 220): string {
  const clean = text.replace(/\[(…|&hellip;|\.\.\.)\]/g, '').replace(/(Pročitaj(te)? (više|dalje)|Read more|Continue reading).*$/i, '').trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max).replace(/\s\S*$/, '').replace(/[,;:.\-–]$/, '') + '…';
}

export function firstImage(html: string | undefined): string | undefined {
  const m = html?.match(/<img[^>]+src=["']([^"']+)["']/i);
  return m ? safeUrl(m[1]) : undefined;
}

/** Prihvaća samo apsolutne http(s) URL-ove. */
export function safeUrl(u: unknown, base?: string): string | undefined {
  if (typeof u !== 'string' || !u.trim()) return undefined;
  try {
    const parsed = new URL(decodeEntities(u.trim()), base);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : undefined;
  } catch {
    return undefined;
  }
}

export function toIsoDate(d: unknown): string | undefined {
  if (typeof d !== 'string' && typeof d !== 'number') return undefined;
  const t = new Date(d);
  return isNaN(t.getTime()) ? undefined : t.toISOString();
}

export const hashId = (s: string) => createHash('sha1').update(s).digest('hex').slice(0, 12);
