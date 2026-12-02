/**
 * Događanja: zasad ručni unos (CMS → src/content/events).
 * `source: 'auto'` je rezerviran za buduće automatske izvore (rasporedi saveza),
 * koji bi zapisivali u istu kolekciju ili u src/data/events.json.
 */
import type { CollectionEntry } from 'astro:content';
import { getEntries } from './content';
import type { Club } from './clubs';
import site from '@/data/site.json';
import { absoluteUrl } from './url';

export async function getUpcomingEvents(): Promise<CollectionEntry<'events'>[]> {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return (await getEntries('events'))
    .filter((e) => (e.data.endDate ?? e.data.date) >= startOfToday)
    .sort((a, b) => a.data.date.getTime() - b.data.date.getTime());
}

/** schema.org Event / SportsEvent */
export function eventJsonLd(e: CollectionEntry<'events'>, clubs: Map<string, Club>, siteUrl?: URL) {
  const club = e.data.club ? clubs.get(e.data.club) : undefined;
  return {
    '@context': 'https://schema.org',
    '@type': e.data.type === 'utakmica' || e.data.type === 'natjecanje' ? 'SportsEvent' : 'Event',
    name: e.data.title,
    startDate: e.data.date.toISOString(),
    endDate: e.data.endDate?.toISOString(),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: e.data.location || 'Dugo Selo', address: { '@type': 'PostalAddress', addressLocality: 'Dugo Selo', addressCountry: 'HR' } },
    organizer: club
      ? { '@type': 'SportsOrganization', name: club.name, url: absoluteUrl(`/klubovi/${club.slug}/`, siteUrl) }
      : { '@type': 'SportsOrganization', name: site.name, url: absoluteUrl('/', siteUrl) },
    url: e.data.url,
  };
}
