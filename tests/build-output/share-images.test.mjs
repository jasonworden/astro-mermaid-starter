import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { builtPages, dist, readBuilt } from './helpers.mjs';

/** The `content` of a page's `<meta property="…">` (or `name="…"`) tag. */
function meta(html, key) {
  return html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`))?.[1];
}

/** Width and height from a PNG's IHDR chunk. */
function pngSize(file) {
  const bytes = fs.readFileSync(file);
  expect(bytes.subarray(1, 4).toString('latin1')).toBe('PNG');
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

describe('share images', () => {
  it('every page has an absolute og:image that is built at its declared size', () => {
    for (const page of builtPages()) {
      const html = readBuilt(page);
      const image = new URL(meta(html, 'og:image'));
      expect(image.protocol, page).toBe('https:');
      expect(meta(html, 'og:image:alt'), page).toBeTruthy();
      expect(meta(html, 'twitter:card'), page).toBe('summary_large_image');
      expect(pngSize(path.join(dist, image.pathname)), page).toEqual({
        width: Number(meta(html, 'og:image:width')),
        height: Number(meta(html, 'og:image:height')),
      });
    }
  });

  it('gives each doc its own card and other pages the site-wide one', () => {
    expect(meta(readBuilt('docs/getting-started/index.html'), 'og:image')).toMatch(
      /\/og\/docs\/getting-started\.png$/,
    );
    expect(meta(readBuilt('index.html'), 'og:image')).toMatch(/\/og\/default\.png$/);
  });
});
