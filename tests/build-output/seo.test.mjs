import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { siteConfig } from '../../src/site.config.ts';
import { builtPages, decodeEntities, dist, readBuilt, readHead, readMetaTags } from './helpers.mjs';

const SITE_ORIGIN = new URL(siteConfig.url).origin;

const pages = builtPages().map((name) => {
  const html = readBuilt(name);
  return { name, html, meta: readMetaTags(html), ...readHead(html) };
});
const indexable = pages.filter(({ meta }) => !meta.robots?.includes('noindex'));

/** The address a built page is served at, as canonical links and the sitemap spell it. */
const urlFor = (name) => `${SITE_ORIGIN}/${name.replace(/(^|\/)index\.html$/, '$1')}`;

/** Every `<loc>` in a built XML file, given its URL on the site. */
const readLocs = (url) =>
  [...readBuilt(new URL(url).pathname).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc);

describe('readHead', () => {
  it('reads the title and the canonical address whatever the attribute order', () => {
    const html = `<title>A page</title><link href="https://example.com/a/" rel="canonical">`;
    expect(readHead(html)).toEqual({ title: 'A page', canonical: 'https://example.com/a/' });
  });
});

describe('canonical links', () => {
  it('finds the indexable pages', () => {
    expect(indexable.length).toBeGreaterThan(1);
  });

  it('gives every indexable page an absolute https canonical to itself, and a matching og:url', () => {
    const problems = indexable.flatMap(({ name, canonical, meta }) => {
      if (!canonical) return [`${name}: no canonical`];
      const url = new URL(canonical);
      if (url.protocol !== 'https:' || url.origin !== SITE_ORIGIN) {
        return [`${name}: canonical on ${url.origin}`];
      }
      if (canonical !== urlFor(name)) return [`${name}: canonical is ${canonical}`];
      return meta['og:url'] === canonical ? [] : [`${name}: og:url is ${meta['og:url']}`];
    });
    expect(problems).toEqual([]);
  });

  it('gives the 404 page no canonical, since it answers for any missing address', () => {
    const notFound = pages.find(({ name }) => name === '404.html');
    expect(notFound.canonical).toBeUndefined();
    expect(notFound.meta['og:url']).toBeUndefined();
  });
});

describe('titles', () => {
  it("names the site after every page's title but the home page's", () => {
    const problems = pages.flatMap(({ name, title, meta }) => {
      const expected =
        name === 'index.html'
          ? siteConfig.title
          : `${decodeEntities(meta['og:title'])} · ${siteConfig.title}`;
      return decodeEntities(title ?? '') === expected ? [] : [`${name}: ${title}`];
    });
    expect(problems).toEqual([]);
  });

  it('keeps og:title the bare page title', () => {
    const problems = pages
      .filter(({ name, meta }) => name !== 'index.html' && meta['og:title'].includes(' · '))
      .map(({ name }) => name);
    expect(problems).toEqual([]);
  });
});

describe('indexing', () => {
  it('marks only the 404 page noindex, follow', () => {
    const noindexed = pages
      .filter(({ meta }) => meta.robots)
      .map(({ name, meta }) => [name, meta.robots]);
    expect(noindexed).toEqual([['404.html', 'noindex, follow']]);
  });

  it('lists exactly the indexable pages in the sitemap', () => {
    const listed = readLocs(`${SITE_ORIGIN}/sitemap-index.xml`).flatMap(readLocs).sort();
    expect(listed).toEqual(indexable.map(({ name }) => urlFor(name)).sort());
  });

  it("allows every crawler in robots.txt and names the sitemap's absolute URL", () => {
    const robots = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
    expect(robots).toMatch(/^User-agent: \*$/m);
    expect(robots).not.toMatch(/^Disallow: \/\s*$/m);
    expect(robots).toMatch(new RegExp(`^Sitemap: ${SITE_ORIGIN}/sitemap-index\\.xml$`, 'm'));
  });
});

describe('descriptions', () => {
  it('keeps every description but the 404 page between 70 and 160 characters', () => {
    const problems = indexable.flatMap(({ name, meta }) => {
      const { length } = decodeEntities(meta.description ?? '');
      return length >= 70 && length <= 160 ? [] : [`${name}: ${length}`];
    });
    expect(problems).toEqual([]);
  });
});
