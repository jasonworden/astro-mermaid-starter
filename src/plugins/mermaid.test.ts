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
    code: link.querySelector('code')?.textContent ?? null,
  }));
  return { text: paragraph.textContent ?? '', typeLink, mermaidLink };
}

describe('Mermaid auto-captions', () => {
  it('wraps the diagram <pre> and its Enlarge button in a figure, then adds a caption', async () => {
    const html = await transform('flowchart LR\n  A --> B');
    expect(html).toMatch(
      /^<div class="mermaid-figure not-prose"><pre class="mermaid" data-diagram="[^"]*">[^<]*<\/pre><button [^>]*class="mermaid-enlarge"[^>]*><\/button><div class="mermaid-source" hidden[^>]*><pre><code class="language-mermaid">[^<]*<\/code><\/pre><\/div><\/div>\s*<p class="mermaid-caption not-prose">/,
    );
  });

  it('puts a hidden copy of the source in the figure, as a mermaid code block', async () => {
    const source = 'mindmap\n  root\n    "a" & <b>';
    const html = await transform(source);
    const block = new DOMParser()
      .parseFromString(html, 'text/html')
      .querySelector('.mermaid-figure > .mermaid-source');
    expect(block?.hasAttribute('hidden')).toBe(true);
    expect(block?.querySelector('pre > code.language-mermaid')?.textContent).toBe(source);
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
      code: 'flowchart',
    });
    expect(cap.mermaidLink).toEqual({
      url: 'https://mermaid.js.org/intro/',
      text: 'Mermaid',
      code: null,
    });
  });

  // The exact keyword from the source is code; words around it keep the caption
  // descriptive. Columns: source, caption text, doc slug, code in the type link.
  it.each([
    ['flowchart LR\n  A --> B', 'A flowchart in Mermaid', 'flowchart', 'flowchart'],
    ['graph TD\n  A --> B', 'A graph flowchart in Mermaid', 'flowchart', 'graph'],
    [
      'sequenceDiagram\n  A->>B: hi',
      'A sequenceDiagram in Mermaid',
      'sequenceDiagram',
      'sequenceDiagram',
    ],
    [
      'stateDiagram-v2\n  [*] --> S',
      'A stateDiagram-v2 in Mermaid',
      'stateDiagram',
      'stateDiagram-v2',
    ],
    ['classDiagram\n  class A', 'A classDiagram in Mermaid', 'classDiagram', 'classDiagram'],
    [
      'erDiagram\n  A ||--o{ B : has',
      'An erDiagram in Mermaid',
      'entityRelationshipDiagram',
      'erDiagram',
    ],
    ['gantt\n  title T', 'A gantt chart in Mermaid', 'gantt', 'gantt'],
    ['pie\n  "A": 1', 'A pie chart in Mermaid', 'pie', 'pie'],
    ['journey\n  title J', 'A user journey in Mermaid', 'userJourney', 'journey'],
    ['gitGraph\n  commit', 'A gitGraph in Mermaid', 'gitgraph', 'gitGraph'],
    ['mindmap\n  root', 'A mindmap in Mermaid', 'mindmap', 'mindmap'],
    ['timeline\n  title T', 'A timeline in Mermaid', 'timeline', 'timeline'],
    ['quadrantChart\n  title Q', 'A quadrantChart in Mermaid', 'quadrantChart', 'quadrantChart'],
    [
      'requirementDiagram\n  requirement r {}',
      'A requirementDiagram in Mermaid',
      'requirementDiagram',
      'requirementDiagram',
    ],
    ['C4Context\n  title C', 'A C4Context diagram in Mermaid', 'c4', 'C4Context'],
    ['sankey-beta\n  a,b,1', 'A sankey-beta diagram in Mermaid', 'sankey', 'sankey-beta'],
    ['xychart-beta\n  title X', 'An xychart-beta chart in Mermaid', 'xyChart', 'xychart-beta'],
    ['block-beta\n  a', 'A block-beta diagram in Mermaid', 'block', 'block-beta'],
    ['kanban\n  col', 'A kanban board in Mermaid', 'kanban', 'kanban'],
    [
      '%%{init: {"theme":"base"}}%%\nflowchart LR\n  A --> B',
      'A flowchart in Mermaid',
      'flowchart',
      'flowchart',
    ],
  ])('captions %j', async (source, expectedText, expectedSlug, expectedCode) => {
    const cap = caption(await transform(source));
    expect(cap.text).toBe(expectedText);
    expect(cap.typeLink?.url).toBe(`https://mermaid.js.org/syntax/${expectedSlug}.html`);
    expect(cap.typeLink?.code).toBe(expectedCode);
  });

  it('falls back to a generic label and the syntax reference for an unknown type', async () => {
    const cap = caption(await transform('totallyMadeUpDiagram\n  x'));
    expect(cap.text).toBe('A diagram in Mermaid');
    expect(cap.typeLink?.url).toBe('https://mermaid.js.org/intro/syntax-reference.html');
    expect(cap.typeLink?.code).toBeNull();
  });
});

describe('diagramMeta', () => {
  it('resolves a mindmap', () => {
    expect(diagramMeta('mindmap\n  root')).toEqual({
      label: 'mindmap',
      docUrl: 'https://mermaid.js.org/syntax/mindmap.html',
      article: 'A',
      before: '',
      keyword: 'mindmap',
      after: '',
    });
  });

  it('resolves a sequence diagram', () => {
    expect(diagramMeta('sequenceDiagram\n  A->>B: hi')).toEqual({
      label: 'sequence diagram',
      docUrl: 'https://mermaid.js.org/syntax/sequenceDiagram.html',
      article: 'A',
      before: '',
      keyword: 'sequenceDiagram',
      after: '',
    });
  });

  it('keeps the exact keyword and adds descriptive words around it', () => {
    expect(diagramMeta('kanban\n  todo')).toMatchObject({
      label: 'kanban board',
      keyword: 'kanban',
      after: ' board',
    });
    expect(diagramMeta('journey\n  title J')).toMatchObject({
      before: 'user ',
      keyword: 'journey',
    });
  });

  it('uses "An" before a vowel sound', () => {
    expect(diagramMeta('erDiagram\n  A ||--o{ B : x').article).toBe('An');
    expect(diagramMeta('journey\n  title J').article).toBe('A');
  });

  it('has no keyword for an unknown type', () => {
    expect(diagramMeta('madeUp\n  x')).toMatchObject({ label: 'diagram', keyword: '' });
  });
});
