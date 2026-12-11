import type { Custom, MdastPluginDefinition } from 'satteri';
import { diagramMeta, enlargeButtonAttributes } from '../lib/mermaid-meta';

/** A Sätteri node that renders as `<tag ...attributes>` around its children. */
const element = (tag: string, attributes: Record<string, string>, children: Custom[]): Custom => ({
  type: `mermaid-${tag}`,
  data: { hName: tag, hProperties: attributes },
  children,
});

/**
 * Convert ```mermaid fenced code blocks into a `<pre class="mermaid">` (so
 * code highlighters leave the source alone and mermaid.js renders it on the
 * client), wrapped with its lightbox Enlarge button and a hidden, highlighted
 * copy of its source (for the lightbox's source button) in a `.mermaid-figure`, and
 * followed by a generic, type-based caption paragraph. Both carry `not-prose`
 * so the typography plugin leaves the diagram and caption styles alone. The raw source is
 * stashed in `data-diagram` so the theme toggle can re-render diagrams without
 * a reload.
 *
 * The markup is built from Sätteri nodes rather than an HTML string, so Sätteri
 * escapes the source in both places. The source goes in a leaf node with a
 * `value`, which keeps its indentation: a `text` node would lose it, and
 * indentation is syntax in diagrams such as mindmaps.
 *
 * Captions are intentionally generic ("A flowchart in Mermaid", etc.) and
 * generated here so every diagram is captioned consistently.
 * The diagram type links to its Mermaid syntax docs, with the exact keyword
 * from the source as inline code, and "Mermaid" links to the intro. Do not hand-write per-diagram captions.
 *
 * The links get `target`/`rel` from the external links plugin automatically.
 */
export function satteriMermaidPlugin(): MdastPluginDefinition {
  return {
    name: 'mermaid',
    code(node, ctx) {
      if (node.lang !== 'mermaid') return;
      const { label, docUrl, article, before, keyword, after } = diagramMeta(node.value);
      // "A user `journey`", "A `kanban` board": the exact keyword is code, the
      // words around it keep the caption descriptive. Unknown types read "A diagram".
      const typeText: Custom[] = keyword
        ? [
            ...(before ? [{ type: 'text', value: before }] : []),
            { type: 'inlineCode', value: keyword },
            ...(after ? [{ type: 'text', value: after }] : []),
          ]
        : [{ type: 'text', value: label }];
      ctx.replaceNode(node, [
        element('div', { class: 'mermaid-figure not-prose' }, [
          element('pre', { class: 'mermaid', 'data-diagram': node.value }, [
            { type: 'mermaid-source', value: node.value },
          ]),
          element('button', enlargeButtonAttributes(label), []),
          // The source, shown and hidden by mermaid-lightbox's `</>` button. A
          // `pre > code.language-mermaid` here is highlighted by Astro's Shiki
          // step like any other code block.
          element('div', { class: 'mermaid-source', hidden: '' }, [
            element('pre', {}, [
              {
                type: 'mermaid-code',
                // An array, as the highlighter reads `className` to find the language.
                data: { hName: 'code', hProperties: { className: ['language-mermaid'] } },
                children: [{ type: 'mermaid-source', value: node.value }],
              },
            ]),
          ]),
        ]),
        {
          type: 'paragraph',
          data: { hProperties: { className: ['mermaid-caption', 'not-prose'] } },
          children: [
            { type: 'text', value: `${article} ` },
            { type: 'link', url: docUrl, children: typeText },
            { type: 'text', value: ' in ' },
            {
              type: 'link',
              url: 'https://mermaid.js.org/intro/',
              children: [{ type: 'text', value: 'Mermaid' }],
            },
          ],
        },
      ]);
    },
  };
}
