import { getCollection, type CollectionEntry } from 'astro:content';

export const MIN_ARTICLES_PER_TAG = 3;

// Повертає лише ті теги, під якими є достатньо опублікованих словникових статей.
// Гайди навмисно не рахуються: сторінки тегів показують лише dreams.
export async function getEligibleTags(): Promise<string[]> {
  const dreams = await getCollection(
    'dreams',
    ({ data }: CollectionEntry<'dreams'>) => !data.draft
  );

  const counts = new Map<string, number>();
  for (const entry of dreams) {
    for (const tag of new Set(entry.data.tags)) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .filter(([, n]) => n >= MIN_ARTICLES_PER_TAG)
    .map(([tag]) => tag);
}