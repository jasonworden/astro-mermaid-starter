import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { DIAGRAM_ICONS, ICON_PACKS, pickIcons } from './mermaid-icons';

// Every `set:name` icon a diagram on this site uses. Only the About page has icons today; a page
// that adds some must add them to DIAGRAM_ICONS, or they draw as Mermaid's "?" placeholder.
function iconsUsed(): string[] {
  const about = readFileSync(join(process.cwd(), 'src/pages/about.astro'), 'utf8');
  return [...about.matchAll(/icon:\s*"([a-z0-9-]+:[a-z0-9-]+)"/g)].map((match) => match[1]!);
}

describe('diagram icons', () => {
  it('has every icon the About diagram uses, and no other', () => {
    const used = new Set(iconsUsed());
    expect(used.size).toBeGreaterThan(0);
    const listed = Object.entries(DIAGRAM_ICONS).flatMap(([set, names]) =>
      names.map((name) => `${set}:${name}`),
    );
    expect([...used].sort()).toEqual([...listed].sort());
  });

  it('sends only the listed icons, each found in its set', () => {
    for (const pack of ICON_PACKS) {
      const names = DIAGRAM_ICONS[pack.name as keyof typeof DIAGRAM_ICONS];
      expect(Object.keys(pack.icons.icons).sort()).toEqual([...names].sort());
    }
  });

  it('fails on an icon the set does not have', () => {
    const set = { prefix: 'demo', icons: { a: { body: '<path/>' } } };
    expect(() => pickIcons(set, ['a', 'b'])).toThrow('not in the demo icon set: b');
  });
});
