// @vitest-environment node
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH, ogImagePath, renderOgImage } from './og-image';

describe('ogImagePath', () => {
  it('is a site path under og/', () => {
    expect(ogImagePath('docs/getting-started')).toBe('og/docs/getting-started.png');
  });
});

describe('renderOgImage', () => {
  it('renders a PNG at the declared size, even for long text', async () => {
    const png = await renderOgImage(
      'A very long page title that will not fit on a single line of the card '.repeat(3),
      'A description long enough to need clamping. '.repeat(10),
      new URL('https://example.com'),
    );
    const { format, width, height } = await sharp(png).metadata();
    expect({ format, width, height }).toEqual({
      format: 'png',
      width: OG_IMAGE_WIDTH,
      height: OG_IMAGE_HEIGHT,
    });
  });
});
