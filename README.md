# daebecodin.dev

Portfolio site built with [Astro](https://docs.astro.build) and [hack.css](https://hackcss.egoist.dev/).

```sh
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # static site in dist/
pnpm check    # type check
```

Needs Node 22.23.4 or newer.

## Writing

With `pnpm dev` running, open <http://localhost:4321/edit/>. It edits the files in
`src/content/writeups/` directly and shows the real page beside them. It exists only on
the dev server: `pnpm build` leaves it out. New write-ups start as `draft: true`.

## Math and plots


- **Math:** `$inline$` and `$$display$$` in `.md` or `.mdx`, rendered by KaTeX during the build. Shorthands are in `src/lib/math.mjs`.
- **Plots:** `<plot-embed name="name"></plot-embed>` in `.md` or `.mdx`. The files come from the separate plot kit; its `sync.sh` copies them to `public/plots/`. To load them from a hosted kit instead, change `plots` in `src/config/site.ts`.

## Where things are

| Path | What |
| --- | --- |
| `src/config/site.ts` | Name, links, and the order of sections on each page |
| `src/data/home/` | Text sections on the home page |
| `src/content/writeups/` | Write-ups, `.md` or `.mdx` |
| `src/content/fun/` | Projects, shown under fun |
| `src/pages/fun/` | Interactive projects with a page of their own; set `href: /fun/<name>/` on the project |
| `src/styles/tokens.css` | Colors, font, column widths |
| `src/components/modules/` | Rail and footer modules |
| `src/editor/` | The local editor; remove `editor()` from `astro.config.mjs` to drop it |
| `src/components/blocks/` | Blocks for `.mdx` files |
