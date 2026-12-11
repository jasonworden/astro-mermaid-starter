import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { siteConfig } from '../../src/site.config.ts';
import { builtPages, dist, readBuilt } from './helpers.mjs';

const SITE_ORIGIN = new URL(siteConfig.url).origin;
const PNG_SIGNATURE = '89504e470d0a1a0a';

/** Every `<meta>` tag's `content`, keyed by its `property` or `name`, whatever the attribute order. */
function readMetaTags(html) {
  const tags = {};
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gs)) {
    // Match up to the quote the attribute opened with, so a value can hold the other quote.
    const key = tag.match(/\b(?:property|name)=(["'])(.+?)\1/)?.[2];
    const value = tag.match(/\bcontent=(["'])(.*?)\1/)?.[2];
    if (key && value !== undefined) tags[key] ??= value;
  }
  return tags;
}

const pages = builtPages().map((name) => {
  const html = readBuilt(name);
  return { name, html, meta: readMetaTags(html) };
});

/** Every file under dist/og/, as a site path such as `/og/default.png`. */
const builtImages = fs
  .readdirSync(path.join(dist, 'og'), { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.png'))
  .map((file) => `/og/${file.split(path.sep).join('/')}`);

describe('readMetaTags', () => {
  it('reads attributes in any order and keeps quotes inside values', () => {
    const html = [
      `<meta content="Cloudflare's options" name="description">`,
      `<meta property='og:title' content='A "quoted" title'>`,
    ].join('');
    expect(readMetaTags(html)).toEqual({
      description: "Cloudflare's options",
      'og:title': 'A "quoted" title',
    });
  });
});

describe('share images', () => {
  it('finds the built pages and images', () => {
    expect(pages.length).toBeGreaterThan(0);
    expect(builtImages.length).toBeGreaterThan(0);
  });

  it('gives every page an og:image on the site that is a PNG at its declared size', () => {
    const problems = pages.flatMap(({ name, meta }) => {
      if (!meta['og:image']) return [`${name}: no og:image`];
      const url = new URL(meta['og:image']);
      if (url.origin !== SITE_ORIGIN) return [`${name}: og:image on ${url.origin}`];

      const file = path.join(dist, url.pathname);
      if (!fs.existsSync(file)) return [`${name}: ${url.pathname} is not in the build`];
      const png = fs.readFileSync(file);
      // The whole signature, so a failed render can't pass with an empty or broken file.
      if (png.subarray(0, 8).toString('hex') !== PNG_SIGNATURE) {
        return [`${name}: ${url.pathname} is not a PNG`];
      }
      const built = `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
      const declared = `${meta['og:image:width']}x${meta['og:image:height']}`;
      return built === declared
        ? []
        : [`${name}: ${url.pathname} is ${built}, declared ${declared}`];
    });
    expect(problems).toEqual([]);
  });

  it('gives every page social metadata and an image description', () => {
    const required = ['og:type', 'og:title', 'og:description', 'og:image:alt', 'twitter:card'];
    const problems = pages.flatMap(({ name, meta }) =>
      required.filter((key) => !meta[key]?.trim()).map((key) => `${name}: no ${key}`),
    );
    expect(problems).toEqual([]);
  });

  it('declares Twitter tags with name, not property', () => {
    const problems = pages
      .filter(({ html }) => /<meta\b[^>]*\bproperty=["']twitter:/.test(html))
      .map(({ name }) => name);
    expect(problems).toEqual([]);
  });

  it('gives each doc its own card and other pages the site-wide one', () => {
    const image = (name) => new URL(pages.find((page) => page.name === name).meta['og:image']);
    expect(image('docs/getting-started/index.html').pathname).toBe('/og/docs/getting-started.png');
    expect(image('index.html').pathname).toBe('/og/default.png');
  });

  it('builds only the images that pages link to', () => {
    // An extra one means the image route and the pages disagree on a card's name.
    const linked = new Set(pages.map(({ meta }) => new URL(meta['og:image']).pathname));
    expect(builtImages.filter((image) => !linked.has(image))).toEqual([]);
  });
});
