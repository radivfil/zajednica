# ZŠUGDS: sportski portal Dugog Sela

Web stranica **Zajednice športskih udruga Grada Dugog Sela**: središnje mjesto sporta u Dugom Selu.
Sadrži popis klubova s terminima treninga, agregirane vijesti klubova, događanja, javne pozive i dokumente.

- **Tehnologija:** Astro 5 (statički izlaz) · TypeScript · Tailwind CSS 4 · Decap CMS
- **Bez teških biblioteka:** ~2 kB JavaScripta (filteri, izbornik, karta na klik), CSS je ugrađen u stranicu
- **Lighthouse (mobilni profil):** 96–100 u sve četiri kategorije na svim stranicama, CLS 0

---

## Pokretanje

Potreban je Node.js 22 (`.nvmrc`).

```bash
npm install
npm run dev          # razvojni poslužitelj → http://localhost:4321
npm run build        # provjera tipova + izgradnja u dist/
npm run preview      # pregled izgrađene stranice
```

| Naredba | Opis |
| --- | --- |
| `npm run dev` | razvojni poslužitelj |
| `npm run build` | `astro check` + statička izgradnja u `dist/` |
| `npm run build:deploy` | dohvat vijesti pa izgradnja (za CI / Cloudflare) |
| `npm run assets` | grbovi (WebP / monogrami), OG slike, favicon, `MISSING_ASSETS.md` |
| `npm run fetch-news` | dohvat vijesti iz feedova klubova → `src/data/news.json` |
| `npm run check-links` | provjera internih poveznica i sidara u `dist/` (nakon builda) |

## Struktura

```
src/
  data/
    clubs.json          ← SVI klubovi (jedini izvor podataka o klubovima)
    site.json           ← podaci o Zajednici (OIB, kontakt, predsjednik, studio…)
    news.json           ← agregirane vijesti (generira fetch-news, ne uređivati ručno)
  content/
    news/*.md           ← ručne vijesti (CMS), npr. za klubove bez weba
    events/*.md         ← događanja i utakmice
    calls/*.md          ← javni pozivi
    documents/*.json    ← statut, izvješća, kriteriji…
    (datoteke koje počinju s "_" su predlošci i ne objavljuju se)
  components/           ← Header, Hero, ClubCard, ClubFilter, NewsCard, DocList, Footer…
  layouts/BaseLayout.astro  ← <head>, SEO, Open Graph, JSON-LD
  pages/                ← rute (klubovi/[slug], vijesti, dogadanja, javni-pozivi…)
  lib/                  ← pomoćne funkcije (klubovi, vijesti, događanja, URL, formatiranje)
  i18n/ui.ts            ← prijevodi UI nizova (hr, en)
  styles/global.css     ← dizajnerski sustav (boje, tipografija, komponente)
public/
  crests/               ← grbovi (originals/ = izvorne datoteke)
  og/                   ← Open Graph slike (generira npm run assets)
  docs/                 ← PDF/DOCX dokumenti za preuzimanje
  admin/                ← Decap CMS
scripts/
  generate-assets.ts    ← grbovi, OG slike, favicon
  fetch-news.ts         ← agregacija vijesti
  news/adapters/        ← izvori vijesti (RSS, WordPress, lokalni portal)
  check-links.ts        ← provjera poveznica
```

---

## Kako dodati klub

1. U `src/data/clubs.json` dodajte novi objekt u niz `clubs` (ili kroz CMS: **Klubovi → Svi klubovi**).
   Obavezno: `slug` (mala slova, crtice, bez dijakritika), `name`, `shortName`, `sport`, `category`
   (`momcadski` | `borilacki` | `individualni` | `ostalo`). Sve ostalo može ostati prazno.
   **Ne upisujte nagađane podatke**: prazno polje se jednostavno ne prikazuje.
2. Grb spremite u `public/crests/originals/<slug>.svg` (ili `.png`, min. 512×512 px, prozirna pozadina).
3. Pokrenite `npm run assets`: izradit će WebP grb (ili monogram ako grba nema) i OG sliku kluba.
4. Stranica kluba automatski nastaje na `/klubovi/<slug>/`.

**Raspored treninga** (polje `trainings`):

```json
"trainings": [
  { "day": "ponedjeljak", "start": "17:00", "end": "18:30", "venue": "Sportska dvorana", "group": "U-11" }
]
```

**Oznaka na kartici** se računa automatski: *Web stranica* (ima `website` + `hasWebsite: true`),
*Stranica na portalu* (ima opis ili treninge), inače *Uskoro*.

## Kako dodati vijest

- **Klub ima web stranicu:** u `clubs.json` upišite feed i vijesti stižu automatski:
  ```json
  "feed": { "type": "wordpress", "url": "https://klub.hr/" }
  "feed": { "type": "rss", "url": "https://klub.hr/feed/" }
  ```
- **Klub nema web stranicu / vijest Zajednice:** CMS → **Vijesti → Nova vijest**, ili ručno
  dodajte `src/content/news/2026-12-05-naslov.md` (predložak: `src/content/news/_PREDLOZAK.md`).

Isto vrijedi za događanja (`src/content/events/`), javne pozive (`src/content/calls/`)
i dokumente (`src/content/documents/` + datoteka u `public/docs/`).

## Kako dohvatiti vijesti

```bash
npm run fetch-news
```

- Čita `feed` svakog kluba (RSS/Atom ili WordPress REST API) i zapisuje u `src/data/news.json`
  normalizirane stavke: `id, title, summary, url, image, date, clubSlug`.
- Prikazuje se **samo naslov, kratki sažetak (≤ 220 znakova), slika i poveznica na izvor**;
  cijeli tekst se ne kopira.
- Ako feed kluba privremeno ne radi, zadržavaju se njegove prethodne vijesti.
- Ograničenja: 10 vijesti po klubu, 150 ukupno, ne starije od 365 dana.
- **Budući izvori:** `scripts/news/adapters/local-portal.ts` je gotov primjer adaptera za lokalni
  news portal, isključen prema zadanim postavkama (`enabled: false`). Novi izvor = implementacija
  sučelja `NewsAdapter` (`scripts/news/types.ts`) + upis u `scripts/news/adapters/index.ts`.

GitHub Action ponovno gradi stranicu **svakih 6 sati** (`.github/workflows/deploy.yml`), pa se
vijesti, status javnih poziva (otvoren/zatvoren) i nadolazeća događanja osvježavaju sami.

---

## Deploy

### GitHub Pages (uključeno)

1. Repozitorij → **Settings → Pages → Source: GitHub Actions**.
2. Za vlastitu domenu (`zsugds.hr`): dodajte domenu u Pages postavkama i DNS zapis kod registrara.
   Bez domene: **Settings → Variables → Actions** postavite `SITE=https://<korisnik>.github.io` i `BASE=/zajednica`.
3. Svaki push u `main` i svakih 6 sati → izgradnja i objava (`deploy.yml`).

### Cloudflare Pages (alternativa)

1. Cloudflare → Pages → *Connect to Git* → odaberite repozitorij.
2. Build command: `npm run build:deploy` · Output: `dist` · Varijabla `NODE_VERSION=22`.
3. Za osvježavanje svakih 6 sati: Pages → Settings → Builds → *Deploy hooks* → izradite hook i spremite ga
   kao GitHub tajnu `CF_DEPLOY_HOOK` (koristi ga `scheduled-rebuild-cloudflare.yml`). Tada isključite `deploy.yml`.

## Uređivač sadržaja (CMS)

Decap CMS je na `/admin/`. Tajnik uređuje vijesti, događanja, pozive, dokumente, klubove i podatke o Zajednici
bez kôda; svaka promjena je commit u repozitorij koji pokreće novu izgradnju.

- **Lokalno:** `npx decap-server` u jednom terminalu, `npm run dev` u drugom, zatim `http://localhost:4321/admin/`.
- **Produkcija:** Decap s GitHub backendom treba OAuth posrednika. Najjednostavnije je mali Cloudflare Worker
  (gotova rješenja postoje pod nazivom „decap-proxy”): izradite GitHub OAuth App, postavite Worker
  i upišite njegov URL u `public/admin/config.yml` (`backend.base_url`). Urednicima dodijelite pristup repozitoriju.
- `publish_mode: editorial_workflow`: promjene idu kroz skicu → pregled → objavu.

## Dizajnerski sustav

- Boje i tipografija: `src/styles/global.css` (`@theme`). Naglasna boja `--color-accent` je **privremena**
  (vidi `TODO.md`) i mijenja se na jednom mjestu.
- Fontovi: Sora (naslovi) i Inter (tekst), self-hosted, samo latin + latin-ext.
- Grbovi se uvijek prikazuju na neutralnoj pločici (`.crest-tile`) jednake veličine.
- Animacije: samo CSS (scroll-driven `.reveal`, traka grbova); sve se isključuje uz `prefers-reduced-motion`.
  Traka grbova ima gumb za pauzu i zaustavlja se na hover/fokus.

## SEO i privatnost

- `sitemap-index.xml`, `robots.txt`, canonical URL-ovi, Open Graph slika po klubu.
- JSON-LD: `SportsOrganization` (Zajednica na svakoj stranici + svaki klub), `Event`/`SportsEvent`,
  `BreadcrumbList`, `ItemList`, `FAQPage`, `NewsArticle`.
- Analitika: isključena. Za Plausible upišite domenu u `site.json → plausibleDomain`
  (bez kolačića, pa banner za kolačiće nije potreban).
- Karta se učitava s OpenStreetMapa tek na klik (bez vanjskih zahtjeva pri učitavanju stranice).

## Engleski jezik (i18n)

Struktura je spremna: `astro.config.mjs` (`i18n`: `hr` zadani bez prefiksa, `en` pod `/en/`),
`src/i18n/ui.ts` (prijevodi UI nizova). Za uključivanje: popuniti prijevode, izraditi stranice pod
`src/pages/en/`, dodati jezični izbornik u `Header.astro` i `hreflang="en"` u `BaseLayout.astro`.
