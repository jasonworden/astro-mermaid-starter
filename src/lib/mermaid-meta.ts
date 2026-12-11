/**
 * Map a mermaid diagram's leading keyword to a caption label and its Mermaid
 * syntax-reference page slug (https://mermaid.js.org/syntax/<slug>.html).
 * Labels are lowercase (proper nouns aside) to read in "A <label> in Mermaid".
 *
 * Shared by the Mermaid Markdown plugin (Markdown content) and the MermaidDiagram
 * component (hand-authored .astro pages) so both produce identical captions.
 */
export const DIAGRAM_TYPES: Record<string, { label: string; slug: string }> = {
  flowchart: { label: 'flowchart', slug: 'flowchart' },
  graph: { label: 'flowchart', slug: 'flowchart' },
  sequencediagram: { label: 'sequence diagram', slug: 'sequenceDiagram' },
  classdiagram: { label: 'class diagram', slug: 'classDiagram' },
  statediagram: { label: 'state diagram', slug: 'stateDiagram' },
  erdiagram: { label: 'entity-relationship diagram', slug: 'entityRelationshipDiagram' },
  journey: { label: 'user journey', slug: 'userJourney' },
  gantt: { label: 'Gantt chart', slug: 'gantt' },
  pie: { label: 'pie chart', slug: 'pie' },
  quadrantchart: { label: 'quadrant chart', slug: 'quadrantChart' },
  requirementdiagram: { label: 'requirement diagram', slug: 'requirementDiagram' },
  gitgraph: { label: 'Git graph', slug: 'gitgraph' },
  c4context: { label: 'C4 diagram', slug: 'c4' },
  c4container: { label: 'C4 diagram', slug: 'c4' },
  c4component: { label: 'C4 diagram', slug: 'c4' },
  c4dynamic: { label: 'C4 diagram', slug: 'c4' },
  c4deployment: { label: 'C4 diagram', slug: 'c4' },
  mindmap: { label: 'mindmap', slug: 'mindmap' },
  timeline: { label: 'timeline', slug: 'timeline' },
  zenuml: { label: 'ZenUML sequence diagram', slug: 'zenuml' },
  sankey: { label: 'Sankey diagram', slug: 'sankey' },
  xychart: { label: 'XY chart', slug: 'xyChart' },
  block: { label: 'block diagram', slug: 'block' },
  packet: { label: 'packet diagram', slug: 'packet' },
  kanban: { label: 'Kanban board', slug: 'kanban' },
  architecture: { label: 'architecture diagram', slug: 'architecture' },
  radar: { label: 'radar chart', slug: 'radar' },
  treemap: { label: 'treemap', slug: 'treemap' },
};

export const SYNTAX_REFERENCE_URL = 'https://mermaid.js.org/intro/syntax-reference.html';

/** Resolve a caption label and doc URL from mermaid source's first real line. */
export function diagramMeta(source: string): { label: string; docUrl: string } {
  for (const raw of source.split('\n')) {
    const line = raw.trim();
    // Skip blank lines and `%%{init}%%` directives / `%%` comments.
    if (!line || line.startsWith('%%')) continue;
    const token = line.split(/[\s({:-]/)[0]?.toLowerCase() ?? '';
    const type = DIAGRAM_TYPES[token];
    return type
      ? { label: type.label, docUrl: `https://mermaid.js.org/syntax/${type.slug}.html` }
      : { label: 'diagram', docUrl: SYNTAX_REFERENCE_URL };
  }
  return { label: 'diagram', docUrl: SYNTAX_REFERENCE_URL };
}

/**
 * Attributes of the button that opens a diagram in the lightbox (see
 * src/scripts/mermaid-interactions.ts), named after the diagram's type. The button sits in
 * the diagram's top-right corner and stays hidden until Mermaid has drawn the
 * diagram; its icon comes from CSS. Plain attribute names, so the Mermaid
 * Markdown plugin can pass them to Sätteri as `hProperties` and the
 * MermaidDiagram component can spread them onto a `<button>`. Both escape the
 * values themselves.
 */
export function enlargeButtonAttributes(label: string): Record<string, string> {
  return {
    type: 'button',
    class: 'mermaid-enlarge',
    'aria-haspopup': 'dialog',
    'data-label': label,
    'aria-label': `Enlarge ${label}`,
  };
}
