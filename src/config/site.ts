import type { ModuleName, HomeModule } from './modules';

/** Everything you are likely to change lives in this file. */
export const site = {
  name: 'dae',
  title: 'dae',
  description: 'Durand is a student at San Francisco State University who builds software projects and writes about programming and what he learns.',
  lang: 'en',
  /** Where the plot kit lives: public/plots/, or the address of your own hosted copy, ending in a slash. */
  plots: '/plots/',
};

/** The bulb (light/dark) is always added after these. */
export const nav = [
  { label: 'dae', href: '/' },
  { label: 'write-ups', href: '/write-ups/' },
  { label: 'fun', href: '/fun/' },
];

/** Shown by the home page's `elsewhere` module, which hides itself while this is empty. */
export const elsewhere: { label: string; href: string }[] = [
  { label: 'Email', href: 'mailto:duranddyer123@gmail.com' },
  { label: 'GitHub', href: 'https://github.com/daebecodin' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/daebecodin' },
  { label: 'X', href: 'https://x.com/daecantaim' },
  { label: 'YouTube', href: 'https://www.youtube.com/@DaeBeCodin' },
  { label: 'Résumé (PDF)', href: '/Resume.pdf' },
];

/**
 * Page layouts. Reorder, remove or add names to change a page.
 * A write-up can override `rail` and `footer` in its own frontmatter.
 */
export const layout: {
  home: HomeModule[];
  writeupsIndex: { rail: ModuleName[]; footer: ModuleName[] };
  writeup: { rail: ModuleName[]; footer: ModuleName[] };
} = {
  home: ['intro', 'fun', 'writeups', 'education', 'skills', 'elsewhere'],
  writeupsIndex: { rail: ['topics', 'feed'], footer: [] },
  writeup: { rail: ['contents', 'topics'], footer: ['prevnext', 'related'] },
};
