import { getCollection, type CollectionEntry } from 'astro:content';

export async function getDreamCount(): Promise<number>{
  const allDreams = await getCollection(
  'dreams',
  ({ data }: CollectionEntry<'dreams'>) => !data.draft
);
return allDreams.length;
}

export async function getGuideCount(): Promise<number>{
  const allGuides = await getCollection(
  'guides',
  ({ data }: CollectionEntry<'guides'>) => !data.draft
);
return allGuides.length;
}