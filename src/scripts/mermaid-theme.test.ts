import { afterEach, describe, expect, it, vi } from 'vitest';

// Mock mermaid before any import so module side-effects don't call real mermaid.
vi.mock('mermaid', () => ({
  default: {
    initialize: vi.fn(),
    run: vi.fn().mockResolvedValue(undefined),
  },
}));

import { DARK_PALETTE, LIGHT_PALETTE } from './mermaid-palette';
import { currentMode, DARK_VARS, LIGHT_VARS } from './mermaid-theme';
import { themeVariables } from './mermaid-theme-variables';

// Rendering is tested in mermaid-theme-render.test.ts, the variables in
// mermaid-theme-variables.test.ts and the colours in mermaid-palette.test.ts.

afterEach(() => {
  document.documentElement.removeAttribute('data-theme');
});

describe('theme variables', () => {
  it("builds each mode's variables from this project's palette", () => {
    expect(LIGHT_VARS).toEqual(themeVariables(LIGHT_PALETTE, 'light'));
    expect(DARK_VARS).toEqual(themeVariables(DARK_PALETTE, 'dark'));
  });
});

describe('currentMode', () => {
  it("returns 'light' when data-theme is absent", () => {
    expect(currentMode()).toBe('light');
  });

  it("returns 'dark' when data-theme is 'dark'", () => {
    document.documentElement.setAttribute('data-theme', 'dark');
    expect(currentMode()).toBe('dark');
  });

  it("returns 'light' when data-theme is 'light'", () => {
    document.documentElement.setAttribute('data-theme', 'light');
    expect(currentMode()).toBe('light');
  });
});
