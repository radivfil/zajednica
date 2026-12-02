/**
 * npm run assets
 *
 * 1. Grbovi: za svaki klub traži pravi grb u public/crests/originals/<slug>.(svg|png|jpg|jpeg|webp).
 *    - Ako postoji: izrađuje optimizirani WebP (512 px) u public/crests/<slug>.webp,
 *      kopira original u public/crests/<slug>.<ext> i ažurira clubs.json (crest, crestWebp, crestIsPlaceholder=false).
 *    - Ako ne postoji ili je premale rezolucije (< 200 px): izrađuje čisti SVG monogram
 *      public/crests/<slug>.svg i upisuje klub u MISSING_ASSETS.md.
 * 2. Open Graph slike 1200×630 (public/og/<slug>.jpg + default.jpg).
 * 3. Favicon (svg, ico-png 32, apple-touch-icon 180).
 */
import { readFile, writeFile, mkdir, copyFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import sharp, { type OverlayOptions } from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUB = path.join(ROOT, 'public');
const CRESTS = path.join(PUB, 'crests');
const ORIGINALS = path.join(CRESTS, 'originals');
const OG = path.join(PUB, 'og');
const CLUBS_FILE = path.join(ROOT, 'src/data/clubs.json');
const MIN_SIZE = 200;

interface Club {
  slug: string;
  name: string;
  shortName: string;
  sport: string;
  category: string;
  crest: string;
  crestWebp?: string;
  crestIsPlaceholder: boolean;
  color: string;
  [k: string]: unknown;
}

// Boja pločice monograma po kategoriji — prigušeno, da monogrami ne konkuriraju pravim grbovima.
const CAT_COLORS: Record<string, [string, string]> = {
  momcadski: ['#1c2a47', '#ffc22e'],
  borilacki: ['#3a1d2b', '#ff9f6e'],
  individualni: ['#123a3a', '#6fe0c4'],
  ostalo: ['#2e3e60', '#c6d0e3'],
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** Inicijali iz kratkog naziva: "NK Dugo Selo" → "NK", "AK Martin" → "AKM", "TennisLab" → "TL" */
function initials(c: Club): string {
  const words = c.shortName.replace(/[„”"().]/g, '').split(/\s+/).filter(Boolean);
  const head = words[0] ?? c.name;
  if (/^[A-ZČĆŠĐŽ]{2,5}$/.test(head.replace(/\./g, ''))) {
    const rest = words.slice(1).filter((w) => !/^(Dugo|Selo|\d+)$/.test(w));
    return (head + (rest[0]?.[0] ?? '')).slice(0, 4);
  }
  const caps = head.match(/[A-ZČĆŠĐŽ]/g);
  if (caps && caps.length >= 2) return caps.slice(0, 3).join('');
  return words
    .filter((w) => !/^(Dugo|Selo)$/.test(w))
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase() || head.slice(0, 2).toUpperCase();
}

function monogramSvg(c: Club): string {
  const [bg, fg] = CAT_COLORS[c.category] ?? CAT_COLORS.ostalo;
  const txt = (c.monogram as string) || initials(c);
  const fs = txt.length <= 2 ? 68 : txt.length === 3 ? 52 : 40;
  // Štit s monogramom; tekst koristi sistemske fontove (SVG u <img> ne vidi web fontove).
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" role="img" aria-label="${esc(c.shortName)}">
  <path d="M100 8 178 36v58c0 48-33 79-78 98C55 173 22 142 22 94V36L100 8Z" fill="${bg}"/>
  <path d="M100 22 164 45v49c0 39-26 65-64 82-38-17-64-43-64-82V45l64-23Z" fill="none" stroke="${fg}" stroke-opacity=".55" stroke-width="3"/>
  <text x="100" y="${108 + fs * 0.12}" text-anchor="middle" dominant-baseline="middle" font-family="Inter, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-weight="800" font-size="${fs}" letter-spacing="-1" fill="${fg}">${esc(txt)}</text>
</svg>
`;
}

async function findOriginal(slug: string): Promise<string | null> {
  if (!existsSync(ORIGINALS)) return null;
  const files = await readdir(ORIGINALS);
  const f = files.find((n) => n.replace(/\.(svg|png|jpe?g|webp)$/i, '') === slug);
  return f ? path.join(ORIGINALS, f) : null;
}

async function ogImage(title: string, subtitle: string, crestPath: string | null, out: string) {
  const W = 1200, H = 630;
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <pattern id="g" width="56" height="56" patternUnits="userSpaceOnUse"><path d="M56 0H0V56" fill="none" stroke="#ffffff" stroke-opacity=".05"/></pattern>
      <radialGradient id="r" cx="1" cy="0" r=".8"><stop offset="0" stop-color="#ffc22e" stop-opacity=".22"/><stop offset="1" stop-color="#ffc22e" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="#0b1324"/><rect width="100%" height="100%" fill="url(#g)"/><rect width="100%" height="100%" fill="url(#r)"/>
    <rect x="80" y="80" width="64" height="6" rx="3" fill="#ffc22e"/>
    <text x="80" y="140" font-family="Inter" font-weight="600" font-size="26" fill="#a9b3c7" letter-spacing="2">${esc(subtitle.toUpperCase())}</text>
    ${wrap(title, crestPath ? 18 : 26)
      .map((line, i) => `<text x="80" y="${250 + i * 82}" font-family="Inter Display, Inter" font-weight="800" font-size="72" fill="#ffffff">${esc(line)}</text>`)
      .join('')}
    <text x="80" y="560" font-family="Inter" font-weight="600" font-size="26" fill="#ffc22e">zsugds.hr</text>
    ${crestPath ? '<rect x="800" y="155" width="320" height="320" rx="40" fill="#ffffff"/>' : ''}
  </svg>`);
  const layers: OverlayOptions[] = [];
  if (crestPath) {
    const crest = await sharp(crestPath, { density: 300 }).resize(256, 256, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    layers.push({ input: crest, left: 832, top: 187 });
  }
  await sharp(bg).composite(layers).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
}

function wrap(text: string, max: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

async function main() {
  await mkdir(CRESTS, { recursive: true });
  await mkdir(OG, { recursive: true });
  const raw = JSON.parse(await readFile(CLUBS_FILE, 'utf8'));
  const clubs: Club[] = raw.clubs;
  const missing: Array<{ c: Club; reason: string }> = [];

  for (const c of clubs) {
    const orig = await findOriginal(c.slug);
    let usable = false;
    if (orig) {
      const meta = await sharp(orig).metadata();
      const isSvg = orig.endsWith('.svg');
      if (isSvg || Math.min(meta.width ?? 0, meta.height ?? 0) >= MIN_SIZE) {
        const ext = path.extname(orig).toLowerCase();
        await copyFile(orig, path.join(CRESTS, `${c.slug}${ext}`));
        await sharp(orig, { density: 300 })
          .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 }, withoutEnlargement: !isSvg })
          .webp({ quality: 86, effort: 6 })
          .toFile(path.join(CRESTS, `${c.slug}.webp`));
        c.crest = `/crests/${c.slug}${ext}`;
        c.crestWebp = `/crests/${c.slug}.webp`;
        c.crestIsPlaceholder = false;
        usable = true;
      } else {
        missing.push({ c, reason: `grb premale rezolucije (${meta.width}×${meta.height} px, min. ${MIN_SIZE})` });
      }
    } else {
      missing.push({ c, reason: 'grb nije pronađen' });
    }
    if (!usable) {
      await writeFile(path.join(CRESTS, `${c.slug}.svg`), monogramSvg(c));
      c.crest = `/crests/${c.slug}.svg`;
      delete c.crestWebp;
      c.crestIsPlaceholder = true;
    }
    const crestFile = path.join(PUB, c.crest);
    await ogImage(c.shortName, `${c.sport} · Dugo Selo`, crestFile, path.join(OG, `${c.slug}.jpg`));
  }

  await ogImage('Sport u Dugom Selu', 'Zajednica športskih udruga Grada Dugog Sela', null, path.join(OG, 'default.jpg'));

  // Favicon iz znaka Zajednice
  const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M20 2 36 8v12c0 9.5-6.6 15.6-16 18C10.6 35.6 4 29.5 4 20V8l16-6Z" fill="#ffc22e"/><path d="M13 13h14l-10.5 13H27" fill="none" stroke="#0b1324" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  await writeFile(path.join(PUB, 'favicon.svg'), mark);
  await sharp(Buffer.from(mark), { density: 400 }).resize(32, 32).png().toFile(path.join(PUB, 'favicon.ico'));
  const touch = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><rect width="180" height="180" fill="#0b1324"/><g transform="translate(30 28) scale(3)">${mark.replace(/<\/?svg[^>]*>/g, '')}</g></svg>`;
  await sharp(Buffer.from(touch)).resize(180, 180).png().toFile(path.join(PUB, 'apple-touch-icon.png'));

  raw.clubs = clubs;
  await writeFile(CLUBS_FILE, JSON.stringify(raw, null, 2) + '\n');

  // MISSING_ASSETS.md
  const md = [
    '# Nedostajući resursi',
    '',
    '> Generira `npm run assets`. Ne uređivati ručno; dostavite datoteke i ponovno pokrenite skriptu.',
    '',
    '## Grbovi klubova',
    '',
    'Za klubove u nastavku prikazan je privremeni **monogram** (SVG štit s inicijalima).',
    'Pravi grb spremite u `public/crests/originals/<slug>.svg` (poželjno) ili `.png` (min. 512×512 px, prozirna pozadina)',
    'i pokrenite `npm run assets` — skripta će izraditi WebP i ažurirati `clubs.json`.',
    '',
    '| Klub | Slug (naziv datoteke) | Razlog |',
    '| --- | --- | --- |',
    ...missing.map(({ c, reason }) => `| ${c.name} | \`${c.slug}\` | ${reason} |`),
    '',
    '## Ostalo',
    '',
    '- **Službeni logo Zajednice (ZŠUGDS)**: trenutno je u uporabi privremeni znak (`src/components/Logo.astro`, `public/favicon.svg`).',
    '- **Grb Grada Dugog Sela** (vektorski) radi preuzimanja točne naglasne boje (`--color-accent` u `src/styles/global.css`).',
    '- **Fotografije** za vijesti, galerije klubova i naslovne blokove (vlastite ili s dopuštenjem za objavu).',
    '- **Dokumenti** (PDF): statut, financijska izvješća, kriteriji financiranja, zapisnici → `public/docs/`.',
    '',
  ].join('\n');
  await writeFile(path.join(ROOT, 'MISSING_ASSETS.md'), md);
  console.log(`✓ ${clubs.length} klubova, ${missing.length} bez grba (monogram), OG slike i favicon izrađeni.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
