import { z } from 'astro/zod';
import { moduleNames } from '../config/modules.ts';

/** Write-up frontmatter. Used by the build and by the editor, so both agree on what is valid. */
export const writeupSchema = z.object({
  title: z.string().min(1),
  description: z.string(),
  date: z.coerce.date(),
  updated: z.coerce.date().optional(),
  topics: z.array(z.string().regex(/^[a-z0-9-]+$/, 'use lowercase-with-dashes')).default([]),
  /** The project this is about: a file name in src/content/fun, without its extension. */
  project: z.string().optional(),
  /** Drafts show in `pnpm dev` only. */
  draft: z.boolean().default(false),
  /** Override the default modules for this one write-up. */
  rail: z.array(z.enum(moduleNames)).optional(),
  footer: z.array(z.enum(moduleNames)).optional(),
});
