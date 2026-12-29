import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { writeupSchema } from '@/lib/writeup-schema';

const writeups = defineCollection({
  loader: glob({ base: './src/content/writeups', pattern: '**/*.{md,mdx}' }),
  schema: writeupSchema,
});

/** Projects. The `/fun/` section and the home page list these. */
const fun = defineCollection({
  loader: glob({ base: './src/content/fun', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** Lower numbers come first. */
    order: z.number().default(100),
    /** Shown under the title on the project's page. */
    status: z.string().optional(),
    tech: z.array(z.string()).default([]),
    links: z.array(z.object({ label: z.string(), href: z.string() })).default([]),
    /** For a project with a page of its own, such as src/pages/fun/physix.astro. */
    href: z.string().optional(),
  }),
});

export const collections = { writeups, fun };
