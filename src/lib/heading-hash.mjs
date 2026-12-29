/**
 * Puts an empty <a class="hash"> at the start of every Markdown heading, so the
 * "##" in front of it is a link to that section. CSS draws the hashes, which
 * keeps them out of the text the table of contents reads.
 */
export const headingHash = {
  name: 'heading-hash',
  element: {
    filter: ['h2', 'h3', 'h4', 'h5', 'h6'],
    visit(node, ctx) {
      const id = node.properties?.id;
      if (!id) return;
      ctx.prependChild(node, {
        type: 'element',
        tagName: 'a',
        properties: { className: ['hash'], href: `#${id}`, ariaHidden: 'true', tabIndex: -1 },
        children: [],
      });
    },
  },
};
