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
