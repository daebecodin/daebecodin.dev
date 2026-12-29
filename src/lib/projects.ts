import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'fun'>;

export const getProjects = async (): Promise<Project[]> =>
  (await getCollection('fun')).sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));

export const projectUrl = (p: Project) => p.data.href ?? `/fun/${p.id}/`;
