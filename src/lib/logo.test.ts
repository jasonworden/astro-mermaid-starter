import { describe, expect, it } from 'vitest';
import { LOGO_COLORS, LOGO_WORDS, logoInitialSvg } from './logo';

describe('logoInitialSvg', () => {
  it('draws an initial as a standalone SVG in the fixed colours', () => {
    const svg = logoInitialSvg(LOGO_WORDS[0]!);
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 4 44 58">/);
    expect(svg).toContain(`<circle cx="36" cy="52" r="6.5" fill="${LOGO_COLORS.pink}"/>`);
    // An edge keeps `fill="none"` and takes its colour as a stroke.
    expect(svg).toContain(`d="M8 52 22 16" stroke="${LOGO_COLORS.pink}"/>`);
    expect(svg).not.toContain('class=');
  });

  it('spells the wordmark', () => {
    expect(LOGO_WORDS.map(({ rest }) => rest)).toEqual(['stro', 'ermaid', 'tarter']);
  });
});
