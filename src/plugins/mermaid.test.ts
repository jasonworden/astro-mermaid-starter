import { markdownToHtml } from 'satteri';
import { describe, expect, it } from 'vitest';
import { diagramMeta } from '../lib/mermaid-meta';
import { satteriMermaidPlugin } from './mermaid';

/**
 * Unit-tests the Mermaid plugin's auto-generated captions. Every Mermaid
 * diagram gets a generic, type-based caption ("A <type> in Mermaid") where the
 * type links to its Mermaid syntax docs and "Mermaid" links to the intro.
 */

/** Run the plugin through Sätteri over a single mermaid code block; return the HTML. */
async function transform(mermaidSource: string): Promise<string> {
  const { html } = await markdownToHtml(`\`\`\`mermaid\n${mermaidSource}\n\`\`\``, {
    mdastPlugins: [satteriMermaidPlugin()],
  });
  return html;
}

/** Extract the caption's text and its two links from the HTML. */
function caption(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const paragraph = doc.querySelector('p.mermaid-caption');
  if (!paragraph) throw new Error('No caption found in the HTML');
  const [typeLink, mermaidLink] = [...paragraph.querySelectorAll('a')].map((link) => ({
    url: link.getAttribute('href') ?? '',
    text: link.textContent ?? '',
  }));
  return { text: paragraph.textContent ?? '', typeLink, mermaidLink };
}

describe('Mermaid auto-captions', () => {
  it('wraps the diagram <pre> and its Enlarge button in a figure, then adds a caption', async () => {
    const html = await transform('flowchart LR\n  A --> B');
    expect(html).toMatch(
      /^<div class="mermaid-figure not-prose"><pre class="mermaid" data-diagram="[^"]*">[^<]*<\/pre><button [^>]*class="mermaid-enlarge"[^>]*><\/button><\/div>\s*<p class="mermaid-caption not-prose">/,
    );
  });

  it("names the Enlarge button after the diagram's type", async () => {
    const html = await transform('sequenceDiagram\n  A->>B: hi');
    const button = html.match(/<button [^>]*>/)?.[0];
    expect(button).toContain('type="button"');
    expect(button).toContain('aria-label="Enlarge sequence diagram"');
    expect(button).toContain('aria-haspopup="dialog"');
    expect(button).toContain('data-label="sequence diagram"');
  });

  // Sätteri escapes the values: `&` and `"` in attributes, `&`, `<` and `>` in text.
  it('escapes the source in the attribute and the element', async () => {
    const html = await transform('sequenceDiagram\n  A->>B: "hi" & <b>');
    expect(html).toContain('data-diagram="sequenceDiagram\n  A->>B: &quot;hi&quot; &amp; <b>"');
    expect(html).toContain('>sequenceDiagram\n  A-&gt;&gt;B: "hi" &amp; &lt;b&gt;</pre>');
  });

  // Indentation is syntax in some diagram types, such as mindmaps.
  it('keeps the indentation of the source in the attribute and the element', async () => {
    const source = 'mindmap\n  root\n    child';
    const html = await transform(source);
    expect(html).toContain(`data-diagram="${source}"`);
    expect(html).toContain(`>${source}</pre>`);
  });

  it('leaves other code blocks alone', async () => {
    const { html } = await markdownToHtml('```js\nconst a = 1;\n```', {
      mdastPlugins: [satteriMermaidPlugin()],
    });
    expect(html).not.toContain('mermaid');
  });

  it('links the type to its syntax page and Mermaid to the intro page', async () => {
    const cap = caption(await transform('flowchart LR\n  A --> B'));
    expect(cap.text).toBe('A flowchart in Mermaid');
    expect(cap.typeLink).toEqual({
      url: 'https://mermaid.js.org/syntax/flowchart.html',
      text: 'flowchart',
    });
    expect(cap.mermaidLink).toEqual({
      url: 'https://mermaid.js.org/intro/',
      text: 'Mermaid',
    });
  });

  // text + the type's syntax doc URL, across diagram types.
  it.each([
    ['flowchart LR\n  A --> B', 'A flowchart in Mermaid', 'flowchart'],
    ['graph TD\n  A --> B', 'A flowchart in Mermaid', 'flowchart'],
    ['sequenceDiagram\n  A->>B: hi', 'A sequence diagram in Mermaid', 'sequenceDiagram'],
    ['stateDiagram-v2\n  [*] --> S', 'A state diagram in Mermaid', 'stateDiagram'],
    ['classDiagram\n  class A', 'A class diagram in Mermaid', 'classDiagram'],
    [
      'erDiagram\n  A ||--o{ B : has',
      'A entity-relationship diagram in Mermaid',
      'entityRelationshipDiagram',
    ],
    ['gantt\n  title T', 'A Gantt chart in Mermaid', 'gantt'],
    ['pie\n  "A": 1', 'A pie chart in Mermaid', 'pie'],
    ['journey\n  title J', 'A user journey in Mermaid', 'userJourney'],
    ['gitGraph\n  commit', 'A Git graph in Mermaid', 'gitgraph'],
    ['mindmap\n  root', 'A mindmap in Mermaid', 'mindmap'],
    ['timeline\n  title T', 'A timeline in Mermaid', 'timeline'],
    ['quadrantChart\n  title Q', 'A quadrant chart in Mermaid', 'quadrantChart'],
    [
      'requirementDiagram\n  requirement r {}',
      'A requirement diagram in Mermaid',
      'requirementDiagram',
    ],
    ['C4Context\n  title C', 'A C4 diagram in Mermaid', 'c4'],
    ['sankey-beta\n  a,b,1', 'A Sankey diagram in Mermaid', 'sankey'],
    ['xychart-beta\n  title X', 'A XY chart in Mermaid', 'xyChart'],
    ['block-beta\n  a', 'A block diagram in Mermaid', 'block'],
    ['kanban\n  col', 'A Kanban board in Mermaid', 'kanban'],
    [
      '%%{init: {"theme":"base"}}%%\nflowchart LR\n  A --> B',
      'A flowchart in Mermaid',
      'flowchart',
    ],
  ])('captions %j', async (source, expectedText, expectedSlug) => {
    const cap = caption(await transform(source));
    expect(cap.text).toBe(expectedText);
    expect(cap.typeLink?.url).toBe(`https://mermaid.js.org/syntax/${expectedSlug}.html`);
  });

  it('falls back to a generic label and the syntax reference for an unknown type', async () => {
    const cap = caption(await transform('totallyMadeUpDiagram\n  x'));
    expect(cap.text).toBe('A diagram in Mermaid');
    expect(cap.typeLink?.url).toBe('https://mermaid.js.org/intro/syntax-reference.html');
  });
});

describe('diagramMeta', () => {
  it('resolves a mindmap', () => {
    expect(diagramMeta('mindmap\n  root')).toEqual({
      label: 'mindmap',
      docUrl: 'https://mermaid.js.org/syntax/mindmap.html',
    });
  });

  it('resolves a sequence diagram', () => {
    expect(diagramMeta('sequenceDiagram\n  A->>B: hi')).toEqual({
      label: 'sequence diagram',
      docUrl: 'https://mermaid.js.org/syntax/sequenceDiagram.html',
    });
  });
});
