/**
 * npm run fetch-news
 *
 * Čita feed svakog kluba iz src/data/clubs.json i zapisuje normalizirane
 * stavke (naslov, sažetak, url, slika, datum, clubSlug) u src/data/news.json.
 *
 * - Prikazuje se samo naslov, kratki sažetak, slika i poveznica na izvor.
 * - Ako dohvat za klub ne uspije, zadržavaju se njegove prethodne vijesti.
 * - Najviše MAX_PER_CLUB po klubu i MAX_TOTAL ukupno; starije od MAX_AGE_DAYS se odbacuju.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { adapters } from './news/adapters/index';
import type { ClubFeed, NewsItem } from './news/types';

const ROOT = path.resolve(import.meta.dirname, '..');
const CLUBS = path.join(ROOT, 'src/data/clubs.json');
const OUT = path.join(ROOT, 'src/data/news.json');
const MAX_PER_CLUB = 10;
const MAX_TOTAL = 150;
const MAX_AGE_DAYS = 365;

async function main() {
  const clubs: ClubFeed[] = JSON.parse(await readFile(CLUBS, 'utf8')).clubs;
  const previous: NewsItem[] = JSON.parse(await readFile(OUT, 'utf8').catch(() => '[]'));
  const log = (m: string) => console.log(m);

  const fresh: NewsItem[] = [];
  const failed = new Set<string>();
  for (const a of adapters) {
    if (!a.enabled) {
      log(`– ${a.id}: isključeno`);
      continue;
    }
    log(`→ ${a.id}`);
    try {
      for (const it of await a.fetch({ clubs, log })) {
        const f = (it as unknown as { __failed?: string }).__failed;
        if (f) failed.add(f);
        else fresh.push(it);
      }
    } catch (e) {
      log(`  ✗ ${a.id}: ${(e as Error).message}`);
    }
  }

  // Zadrži stare vijesti klubova čiji feed trenutno ne radi
  const kept = previous.filter((p) => failed.has(p.clubSlug));
  const valid = new Set(clubs.map((c) => c.slug));
  const cutoff = Date.now() - MAX_AGE_DAYS * 86_400_000;
  const seen = new Set<string>();
  const perClub = new Map<string, number>();

  const merged = [...fresh, ...kept]
    .filter((i) => valid.has(i.clubSlug) && new Date(i.date).getTime() > cutoff && new Date(i.date).getTime() <= Date.now() + 86_400_000)
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((i) => {
      if (seen.has(i.url)) return false;
      seen.add(i.url);
      const n = (perClub.get(i.clubSlug) ?? 0) + 1;
      perClub.set(i.clubSlug, n);
      return n <= MAX_PER_CLUB;
    })
    .slice(0, MAX_TOTAL);

  await writeFile(OUT, JSON.stringify(merged, null, 2) + '\n');
  log(`✓ Zapisano ${merged.length} vijesti u src/data/news.json (${clubs.filter((c) => c.feed).length} klubova s feedom)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
