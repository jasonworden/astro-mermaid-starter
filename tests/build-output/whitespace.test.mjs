import { describe, expect, it } from 'vitest';
import { readBuilt } from './helpers.mjs';

// compressHTML is on, and it must not remove the space at a line break in .astro markup.
describe('built whitespace', () => {
  it('keeps spaces at line breaks in page copy', () => {
    expect(readBuilt('about/index.html')).toMatch(
      /Read more in the\s+<a class="underline" href="[^"]*\/docs\/getting-started\/">/,
    );
  });
});

// The MermaidDiagram component builds the caption link in .astro markup. Whitespace
// just inside the link would be underlined with it, past the keyword.
describe('built MermaidDiagram captions', () => {
  it.each(['index.html', 'docs/mdx-components/index.html'])(
    '%s has no space just inside the caption links',
    (file) => {
      const captions = readBuilt(file).match(/<p class="mermaid-caption[^"]*">.*?<\/p>/gs) ?? [];
      expect(captions.length).toBeGreaterThan(0);
      for (const caption of captions) {
        expect(caption).not.toMatch(/<a [^>]*>\s|\s<\/a>/);
      }
    },
  );
});
