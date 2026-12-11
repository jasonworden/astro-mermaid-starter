import { describe, expect, it } from 'vitest';

import { DARK_PALETTE, LIGHT_PALETTE } from './mermaid-palette';

// Checks on this project's colours, which catch a palette edit that would make
// diagrams unreadable. How the colours reach Mermaid is tested in
// mermaid-theme-variables.test.ts.

const palettes = [
  ['LIGHT_PALETTE', LIGHT_PALETTE],
  ['DARK_PALETTE', DARK_PALETTE],
] as const;

describe('palettes', () => {
  // Mermaid's colour engine (khroma) cannot parse oklch() or CSS variables.
  it.each(palettes)('%s uses six-digit hex colours throughout', (_name, palette) => {
    for (const [role, value] of Object.entries(palette)) {
      for (const colour of [value].flat()) {
        expect(colour, role).toMatch(/^#[0-9a-f]{6}$/);
      }
    }
  });

  it.each(palettes)('%s has eight different series colours', (_name, palette) => {
    expect(palette.series).toHaveLength(8);
    expect(new Set(palette.series).size).toBe(8);
  });

  it('keeps dark surfaces dark, under the light text', () => {
    const { node, done, critical, note, rowOdd, rowEven, band, bandAlt } = DARK_PALETTE;
    for (const colour of [node, done, critical, note, rowOdd, rowEven, band, bandAlt]) {
      expect(colour).toMatch(/^#[1-4][0-9a-f]{5}$/);
    }
  });
});
