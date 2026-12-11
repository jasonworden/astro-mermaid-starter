import { describe, expect, it } from 'vitest';
import { siteConfig } from '@/site.config';

describe('project scaffold', () => {
  it('loads Vitest with the @ alias and a defined environment', () => {
    expect(import.meta.env).toBeDefined();
    expect(siteConfig.title).toBe('Astro Mermaid Starter');
  });
});
