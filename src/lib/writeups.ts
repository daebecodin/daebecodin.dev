import { getCollection, type CollectionEntry } from 'astro:content';

export type Writeup = CollectionEntry<'writeups'>;

/** Published write-ups, newest first. */
export async function getWriteups(): Promise<Writeup[]> {
  const all = await getCollection('writeups', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Topics with counts, most used first. */
export function countTopics(posts: Writeup[]): { topic: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const { data } of posts) for (const t of data.topics) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts]
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic));
}

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export const readingMinutes = (body = '') =>
  Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 220));
