/**
 * Pomoćne funkcije za klubove: dohvat, oznake statusa, kategorije.
 */
import { getCollection, type CollectionEntry } from 'astro:content';

export type Club = CollectionEntry<'clubs'>['data'];
export type Category = Club['category'];

export const CATEGORY_LABELS: Record<Category, string> = {
  momcadski: 'Momčadski',
  borilacki: 'Borilački',
  individualni: 'Individualni',
  ostalo: 'Ostalo',
};

/** Svi klubovi, abecedno (hrvatska kolacija). */
export async function getClubs(): Promise<Club[]> {
  const all = await getCollection('clubs');
  return all.map((e) => e.data).sort((a, b) => a.shortName.localeCompare(b.shortName, 'hr'));
}

export async function getClubMap(): Promise<Map<string, Club>> {
  return new Map((await getClubs()).map((c) => [c.slug, c]));
}

export type ClubStatus = 'web' | 'portal' | 'soon';

/**
 * Oznaka na kartici kluba:
 *  - web:    klub ima vlastitu web stranicu
 *  - portal: nema web, ali ima popunjen profil na portalu (opis ili treninzi)
 *  - soon:   profil još nije popunjen
 */
export function clubStatus(c: Club): ClubStatus {
  if (c.hasWebsite && c.website) return 'web';
  if (c.description || c.trainings.length) return 'portal';
  return 'soon';
}

export const STATUS_LABELS: Record<ClubStatus, string> = {
  web: 'Web stranica',
  portal: 'Stranica na portalu',
  soon: 'Uskoro',
};

/** Statistika za hero brojače — sve izvedeno iz podataka, ništa fiksno. */
export function clubStats(clubs: Club[]) {
  return {
    clubs: clubs.length,
    sports: new Set(clubs.map((c) => c.sport.split(' ')[0].toLowerCase())).size,
    categories: new Set(clubs.map((c) => c.category)).size,
    online: clubs.filter((c) => c.hasWebsite).length,
  };
}

/** Normalizacija za pretragu (bez dijakritika, mala slova). */
export function searchKey(c: Club): string {
  return [c.name, c.shortName, c.sport, CATEGORY_LABELS[c.category]]
    .join(' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd');
}
