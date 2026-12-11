import { describe, expect, it } from 'vitest';
import { siteConfig } from '@/site.config';
import { pageTitle } from './page-title';

describe('pageTitle', () => {
  it("adds the site's title after a page's", () => {
    expect(pageTitle('Getting started')).toBe(`Getting started · ${siteConfig.title}`);
  });

  it("keeps the site's own title alone", () => {
    expect(pageTitle(siteConfig.title)).toBe(siteConfig.title);
  });
});
