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
 * client), wrapped with its lightbox Enlarge button in a `.mermaid-figure`, and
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
 * The diagram type links to its Mermaid syntax docs (rendered as inline code)
 * and "Mermaid" links to the intro. Do not hand-write per-diagram captions.
 *
 * The links get `target`/`rel` from the external links plugin automatically.
 */
export function satteriMermaidPlugin(): MdastPluginDefinition {
  return {
    name: 'mermaid',
    code(node, ctx) {
      if (node.lang !== 'mermaid') return;
      const { label, docUrl } = diagramMeta(node.value);
      ctx.replaceNode(node, [
        element('div', { class: 'mermaid-figure not-prose' }, [
          element('pre', { class: 'mermaid', 'data-diagram': node.value }, [
            { type: 'mermaid-source', value: node.value },
          ]),
          element('button', enlargeButtonAttributes(label), []),
        ]),
        {
          type: 'paragraph',
          data: { hProperties: { className: ['mermaid-caption', 'not-prose'] } },
          children: [
            { type: 'text', value: 'A ' },
            { type: 'link', url: docUrl, children: [{ type: 'inlineCode', value: label }] },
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
