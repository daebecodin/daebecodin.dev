import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri, satteriHeadingIdsPlugin } from '@astrojs/markdown-satteri';
import { editor } from './src/editor/integration.ts';
import { math } from './src/lib/math.mjs';
import { headingHash } from './src/lib/heading-hash.mjs';

export default defineConfig({
  // RSS, sitemap and canonical links are built from this.
  site: 'https://daebecodin.dev',
  integrations: [mdx(), sitemap(), editor()],
  // Addresses from the previous site.
  redirects: {
    '/about': '/',
    '/experience': '/',
    '/projects': '/fun/',
    '/simulations/physix': '/fun/physix/',
    '/writing': '/write-ups/',
    '/blog': '/write-ups/',
    '/blog/cats-curiosity-and-debugging': '/write-ups/',
  },
  devToolbar: { enabled: false },
  markdown: {
    processor: satteri({ features: { math: true }, mdastPlugins: [math], hastPlugins: [satteriHeadingIdsPlugin(), headingHash] }),
    shikiConfig: { theme: 'css-variables' },
  },
});
