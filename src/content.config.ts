/**
 * Kolekcije sadržaja (Astro Content Layer).
 *
 * - clubs      → src/data/clubs.json (jedna datoteka, uređuje se i kroz CMS)
 * - news       → src/content/news/*.md   (ručne vijesti, npr. klubovi bez weba)
 * - events     → src/content/events/*.md (događanja i utakmice)
 * - calls      → src/content/calls/*.md  (javni pozivi)
 * - documents  → src/content/documents/*.json (statut, izvješća, kriteriji…)
 *
 * Agregirane vijesti s klupskih webova NISU kolekcija: zapisuje ih
 * `npm run fetch-news` u src/data/news.json (vidi src/lib/news.ts).
 */
import { defineCollection, z } from 'astro:content';
import { file, glob } from 'astro/loaders';

/** Dopuštene kategorije sporta (filteri na tražilici klubova). */
export const CATEGORIES = ['momcadski', 'borilacki', 'individualni', 'ostalo'] as const;

const training = z.object({
  day: z.enum(['ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'subota', 'nedjelja']),
  start: z.string().regex(/^\d{2}:\d{2}$/),
  end: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  venue: z.string(),
  group: z.string(),
});

const clubs = defineCollection({
  loader: file('src/data/clubs.json', {
    // Datoteka ima oblik { clubs: [...] } kako bi je Decap CMS mogao uređivati.
    parser: (text) => (JSON.parse(text).clubs as Array<{ slug: string }>).map((c) => ({ id: c.slug, ...c })),
  }),
  schema: z.object({
    slug: z.string(),
    name: z.string(),
    shortName: z.string(),
    sport: z.string(),
    category: z.enum(CATEGORIES),
    founded: z.number().int().nullable().optional(),
    description: z.string().default(''),
    address: z.string().default(''),
    oib: z.string().default(''),
    contact: z.object({
      president: z.string().default(''),
      secretary: z.string().default(''),
      contactPerson: z.string().default(''),
      email: z.string().default(''),
      phone: z.string().default(''),
    }),
    website: z.string().default(''),
    hasWebsite: z.boolean().default(false),
    crest: z.string(),
    crestWebp: z.string().optional(),
    crestIsPlaceholder: z.boolean().default(true),
    color: z.string().default(''),
    feed: z
      .object({
        type: z.enum(['rss', 'wordpress']),
        url: z.string().url(),
      })
      .nullable()
      .default(null),
    trainings: z.array(training).default([]),
    coaches: z.array(z.object({ name: z.string(), role: z.string().optional(), email: z.string().optional(), phone: z.string().optional() })).default([]),
    sponsors: z.array(z.object({ name: z.string(), url: z.string().optional(), logo: z.string().optional() })).default([]),
    gallery: z.array(z.object({ src: z.string(), alt: z.string() })).default([]),
    results: z.array(z.object({ date: z.string(), competition: z.string(), match: z.string(), score: z.string() })).default([]),
    social: z.object({ facebook: z.string().default(''), instagram: z.string().default('') }).default({}),
    /** Ručno zadani inicijali za privremeni monogram (prazno = automatski) */
    monogram: z.string().default(''),
    sourceUrl: z.string().default(''),
    verified: z.boolean().default(true),
  }),
});

const news = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    club: z.string().optional(), // slug kluba; prazno = vijest Zajednice
    date: z.coerce.date(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    summary: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

const events = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/events' }),
  schema: z.object({
    title: z.string(),
    type: z.enum(['utakmica', 'natjecanje', 'dogadanje']).default('dogadanje'),
    date: z.coerce.date(),
    endDate: z.coerce.date().optional(),
    location: z.string().optional(),
    club: z.string().optional(),
    opponent: z.string().optional(),
    competition: z.string().optional(),
    url: z.string().optional(),
    /** 'manual' = CMS; 'auto' = rezervirano za buduće automatske izvore (savezi, HNS…) */
    source: z.enum(['manual', 'auto']).default('manual'),
  }),
});

const calls = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/calls' }),
  schema: z.object({
    title: z.string(),
    published: z.coerce.date(),
    deadline: z.coerce.date().optional(),
    summary: z.string().optional(),
    attachments: z.array(z.object({ title: z.string(), file: z.string() })).default([]),
  }),
});

const documents = defineCollection({
  loader: glob({ pattern: '**/[^_]*.json', base: './src/content/documents' }),
  schema: z.object({
    title: z.string(),
    category: z.enum(['statut', 'izvjesce', 'kriteriji', 'zapisnik', 'ostalo']),
    year: z.number().int().optional(),
    date: z.coerce.date().optional(),
    file: z.string(),
  }),
});

export const collections = { clubs, news, events, calls, documents };
