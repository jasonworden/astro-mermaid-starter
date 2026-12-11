import { afterEach, describe, expect, it, vi } from 'vitest';
import { withBase } from './url';

describe('withBase', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('leaves paths root-relative with the default base', () => {
    expect(withBase('')).toBe('/');
    expect(withBase('docs/getting-started/')).toBe('/docs/getting-started/');
  });

  it('prefixes a subpath base, with or without its trailing slash', () => {
    vi.stubEnv('BASE_URL', '/site');
    expect(withBase('docs/')).toBe('/site/docs/');
    vi.stubEnv('BASE_URL', '/site/');
    expect(withBase('/docs/')).toBe('/site/docs/');
  });
});
