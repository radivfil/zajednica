/**
 * Omotač oko getCollection: prazne kolekcije (npr. još nema javnih poziva)
 * vraćaju [] bez Astrovih upozorenja u zapisniku izgradnje.
 */
import { getCollection, type CollectionEntry, type CollectionKey } from 'astro:content';

const present: Record<string, number> = {
  news: Object.keys(import.meta.glob(['/src/content/news/**/*.md', '!**/_*'])).length,
  events: Object.keys(import.meta.glob(['/src/content/events/**/*.md', '!**/_*'])).length,
  calls: Object.keys(import.meta.glob(['/src/content/calls/**/*.md', '!**/_*'])).length,
  documents: Object.keys(import.meta.glob(['/src/content/documents/**/*.json', '!**/_*'])).length,
};

export async function getEntries<C extends CollectionKey>(
  name: C,
  filter?: (entry: CollectionEntry<C>) => boolean,
): Promise<CollectionEntry<C>[]> {
  if (name in present && present[name] === 0) return [];
  return filter ? getCollection(name, filter) : getCollection(name);
}
