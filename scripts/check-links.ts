/**
 * npm run check-links (nakon `npm run build`)
 * Provjerava da svaka interna poveznica (href/src) u dist/ vodi na postojeću datoteku
 * i da svaki #sidro postoji na ciljnoj stranici. Vanjske poveznice se samo ispisuju.
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const DIST = path.resolve(import.meta.dirname, '../dist');
const BASE = (process.env.BASE || '/').replace(/\/$/, '');

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
const exists = (p: string) => stat(p).then(() => true, () => false);

async function resolve(urlPath: string): Promise<string | null> {
  let p = decodeURIComponent(urlPath.replace(/[?#].*$/, ''));
  if (BASE && p.startsWith(BASE)) p = p.slice(BASE.length) || '/';
  const f = path.join(DIST, p);
  if (p.endsWith('/')) return (await exists(path.join(f, 'index.html'))) ? path.join(f, 'index.html') : null;
  if (await exists(f)) return f;
  if (await exists(path.join(f, 'index.html'))) return path.join(f, 'index.html');
  return null;
}

const files = await walk(DIST);
const ids = new Map<string, Set<string>>();
for (const f of files) {
  const html = await readFile(f, 'utf8');
  ids.set(f, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
}

let broken = 0;
const external = new Set<string>();
for (const f of files) {
  const html = await readFile(f, 'utf8');
  const rel = '/' + path.relative(DIST, f).replace(/index\.html$/, '');
  for (const [, attr, raw] of html.matchAll(/\s(href|src|srcset)="([^"]+)"/g)) {
    const val = raw.split(/\s+/)[0].replace(/&amp;/g, '&');
    if (/^(mailto:|tel:|data:|javascript:)/.test(val)) continue;
    if (/^https?:\/\//.test(val)) { external.add(val); continue; }
    if (val.startsWith('#')) {
      if (val.length > 1 && !ids.get(f)!.has(val.slice(1))) { console.log(`✗ ${rel}: sidro ${val} ne postoji`); broken++; }
      continue;
    }
    if (!val.startsWith('/')) continue;
    if (BASE && !val.startsWith(BASE + '/')) { console.log(`✗ ${rel}: ${attr}="${val}" → nedostaje BASE (${BASE})`); broken++; continue; }
    const target = await resolve(val);
    if (!target) { console.log(`✗ ${rel}: ${attr}="${val}" → nema datoteke`); broken++; continue; }
    const hash = val.split('#')[1];
    if (hash && target.endsWith('.html') && !ids.get(target)?.has(hash)) { console.log(`✗ ${rel}: ${val} → sidro ne postoji`); broken++; }
  }
}
console.log(`\n${files.length} stranica provjereno, ${broken} neispravnih internih poveznica, ${external.size} vanjskih poveznica.`);
if (process.argv.includes('--external')) for (const e of external) console.log('  ↗', e);
process.exit(broken ? 1 : 0);
