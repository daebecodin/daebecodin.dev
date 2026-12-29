import katex from 'katex';

/** Shorthands usable in every equation. */
const macros = {
  '\\R': '\\mathbb{R}',
  '\\E': '\\mathbb{E}',
  '\\dd': '\\mathrm{d}',
};

/**
 * Renders $inline$ and $$display$$ math with KaTeX while the site builds, so
 * readers download no math script. A typo stops the build and names the equation.
 */
const render = (displayMode) => (node, ctx) => {
  try {
    const html = katex.renderToString(node.value, { displayMode, macros: { ...macros }, throwOnError: true, strict: 'ignore' });
    // MDX re-reads the result as Markdown, so hide the TeX that KaTeX keeps for screen readers from it.
    const raw = html.replace(/>([^<]+)</g, (_, text) => `>${text.replace(/[\\*_[\]`$~^{}|!#:.\n-]/g, (c) => `&#${c.charCodeAt(0)};`)}<`);
    return { raw, mdxExpressions: false };
  } catch (e) {
    const file = ctx.fileURL ? decodeURIComponent(ctx.fileURL.pathname.split('/').pop()) : 'math';
    throw new Error(`${file}: bad equation "${node.value}". ${e.message}`);
  }
};

export const math = { name: 'math', math: render(true), inlineMath: render(false) };
