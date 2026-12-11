// @vitest-environment node
import sharp from 'sharp';
import { beforeAll, describe, expect, it } from 'vitest';
import { LOGO_COLORS } from './logo';
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH, ogImagePath, renderOgImage } from './og-image';

/** Raw pixels of a region of a PNG, and a counter of pixels that are exactly `#rrggbb`. */
async function pixels(
  png: Buffer,
  region?: { left: number; top: number; width: number; height: number },
) {
  const image = region ? sharp(png).extract(region) : sharp(png);
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  const at = (x: number, y: number) => {
    const offset = (y * info.width + x) * info.channels;
    return `#${[...data.subarray(offset, offset + 3)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  };
  const count = (hex: string) => {
    let n = 0;
    for (let x = 0; x < info.width; x++)
      for (let y = 0; y < info.height; y++) n += +(at(x, y) === hex);
    return n;
  };
  return { at, count };
}

describe('ogImagePath', () => {
  it('is a site path under og/', () => {
    expect(ogImagePath('docs/getting-started')).toBe('og/docs/getting-started.png');
  });
});

describe('renderOgImage', () => {
  let png: Buffer;
  beforeAll(async () => {
    png = await renderOgImage(
      'Getting started',
      'A short description.',
      new URL('https://example.com'),
    );
  });

  it('draws on a white card', async () => {
    const { at } = await pixels(png);
    expect(at(0, 0)).toBe('#ffffff');
    expect(at(OG_IMAGE_WIDTH - 1, 0)).toBe('#ffffff');
  });

  // The initials are images inside the card's SVG. If the PNG step ever dropped them, the card would
  // lose them silently, so look for each logo colour where the wordmark is drawn.
  it.each(Object.entries(LOGO_COLORS))('draws the wordmark’s %s parts', async (_, hex) => {
    const { count } = await pixels(png, { left: 0, top: 0, width: 700, height: 150 });
    expect(count(hex)).toBeGreaterThan(150);
  });

  it('runs a stripe in the logo colours along the bottom edge', async () => {
    const { at } = await pixels(png);
    const y = OG_IMAGE_HEIGHT - 1;
    expect([at(100, y), at(600, y), at(1100, y)]).toEqual([
      LOGO_COLORS.green,
      LOGO_COLORS.pink,
      LOGO_COLORS.amber,
    ]);
  });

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
