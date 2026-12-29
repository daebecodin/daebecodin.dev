import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { site } from '@/config/site';
import { getWriteups } from '@/lib/writeups';

export async function GET(context: APIContext) {
  return rss({
    title: site.title,
    description: site.description,
    site: context.site!,
    items: (await getWriteups()).map(({ id, data }) => ({
      title: data.title,
      description: data.description,
      pubDate: data.date,
      categories: data.topics,
      link: `/write-ups/${id}/`,
    })),
  });
}
