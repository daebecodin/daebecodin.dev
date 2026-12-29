/** Names usable in a write-up page's rail or footer. */
export const moduleNames = ['contents', 'topics', 'feed', 'prevnext', 'related'] as const;
export type ModuleName = (typeof moduleNames)[number];

/** Built-in home page sections, or the name of any Markdown file in src/data/home/. */
export type HomeModule = 'writeups' | 'fun' | 'elsewhere' | (string & {});
