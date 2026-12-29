/** Blocks any .mdx file can use without importing them. */
import Callout from './Callout.astro';
import Columns from './Columns.astro';
import Figure from './Figure.astro';

export const blocks = { Callout, Columns, Figure };
