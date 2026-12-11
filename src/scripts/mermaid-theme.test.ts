import { afterEach, describe, expect, it, vi } from 'vitest';

// Mock mermaid before any import so module side-effects don't call real mermaid.
vi.mock('mermaid', () => ({
  default: {
    initialize: vi.fn(),
    run: vi.fn().mockResolvedValue(undefined),
  },
}));

import {
  currentMode,
  DARK_SERIES,
  DARK_VARS,
  LIGHT_SERIES,
  LIGHT_VARS,
  sectionScale,
} from './mermaid-theme';

afterEach(() => {
  document.documentElement.removeAttribute('data-theme');
});

describe('sectionScale', () => {
  it('produces 12 cScale entries', () => {
    const result = sectionScale('#fff', '#000');
    for (let i = 0; i < 12; i++) {
      expect(result[`cScale${i}`]).toBe('#fff');
    }
  });

  it('produces 12 cScaleLabel entries', () => {
    const result = sectionScale('#fff', '#000');
    for (let i = 0; i < 12; i++) {
      expect(result[`cScaleLabel${i}`]).toBe('#000');
    }
  });

  it('returns exactly 24 keys', () => {
    expect(Object.keys(sectionScale('#a', '#b'))).toHaveLength(24);
  });
});

describe('LIGHT_VARS', () => {
  it('has required mermaid theming keys', () => {
    const required = [
      'background',
      'primaryColor',
      'primaryBorderColor',
      'primaryTextColor',
      'textColor',
      'lineColor',
    ];
    for (const key of required) {
      expect(LIGHT_VARS, `missing key: ${key}`).toHaveProperty(key);
    }
  });
});

describe('Gantt colours', () => {
  // Mermaid derives Gantt section bands, grid and task text from other
  // variables; in dark mode that gives a light-grey band and low-contrast text,
  // so both palettes set them explicitly.
  const ganttKeys = [
    'sectionBkgColor',
    'altSectionBkgColor',
    'sectionBkgColor2',
    'gridColor',
    'taskBkgColor',
    'taskBorderColor',
    'taskTextColor',
    'taskTextLightColor',
    'taskTextDarkColor',
    'taskTextOutsideColor',
  ];

  it.each([
    ['LIGHT_VARS', LIGHT_VARS],
    ['DARK_VARS', DARK_VARS],
  ])('%s sets every Gantt colour', (_name, vars) => {
    for (const key of ganttKeys) {
      expect(vars, `missing key: ${key}`).toHaveProperty(key);
    }
  });

  it('keeps dark Gantt task text the same light colour as other diagram text', () => {
    for (const key of [
      'taskTextColor',
      'taskTextLightColor',
      'taskTextDarkColor',
      'taskTextOutsideColor',
    ]) {
      expect(DARK_VARS[key]).toBe(DARK_VARS.textColor);
    }
  });
});

describe('ER attribute rows', () => {
  // Mermaid lightens one of the alternating attribute rows from mainBkg; in
  // dark mode that is a near-white row under light text, so set them.
  const rowKeys = [
    'rowOdd',
    'rowEven',
    'attributeBackgroundColorOdd',
    'attributeBackgroundColorEven',
  ];

  it.each([
    ['LIGHT_VARS', LIGHT_VARS],
    ['DARK_VARS', DARK_VARS],
  ])('%s sets every attribute row colour', (_name, vars) => {
    for (const key of rowKeys) {
      expect(vars, `missing key: ${key}`).toHaveProperty(key);
    }
  });

  it('keeps dark attribute rows dark, like the entity header', () => {
    for (const key of rowKeys) {
      expect(DARK_VARS[key]).toMatch(/^#[12][0-9a-f]{5}$/);
    }
  });
});

describe('series colours (pie slices, git branches)', () => {
  // Mermaid derives these from the node colours, which are deliberately close
  // together, so slices and branches came out indistinguishable (and black in
  // dark mode). Both palettes set one distinct series instead.
  it.each([
    ['LIGHT_VARS', LIGHT_VARS],
    ['DARK_VARS', DARK_VARS],
  ])('%s gives every pie slice and git branch a colour', (_name, vars) => {
    for (let i = 1; i <= 12; i++) expect(vars, `pie${i}`).toHaveProperty(`pie${i}`);
    for (let i = 0; i < 8; i++) {
      expect(vars, `git${i}`).toHaveProperty(`git${i}`);
      expect(vars, `gitBranchLabel${i}`).toHaveProperty(`gitBranchLabel${i}`);
      expect(vars, `gitInv${i}`).toHaveProperty(`gitInv${i}`);
    }
  });

  it.each([
    ['LIGHT_VARS', LIGHT_VARS],
    ['DARK_VARS', DARK_VARS],
  ])('%s uses eight different colours for the first eight series', (_name, vars) => {
    const pies = Array.from({ length: 8 }, (_, i) => vars[`pie${i + 1}`]);
    const branches = Array.from({ length: 8 }, (_, i) => vars[`git${i}`]);
    expect(new Set(pies).size).toBe(8);
    expect(new Set(branches).size).toBe(8);
  });
});

describe('DARK_VARS', () => {
  it('has required mermaid theming keys', () => {
    const required = [
      'background',
      'primaryColor',
      'primaryBorderColor',
      'primaryTextColor',
      'textColor',
      'lineColor',
    ];
    for (const key of required) {
      expect(DARK_VARS, `missing key: ${key}`).toHaveProperty(key);
    }
  });

  it('includes sectionScale entries (cScale0..11 and cScaleLabel0..11)', () => {
    for (let i = 0; i < 12; i++) {
      expect(DARK_VARS).toHaveProperty(`cScale${i}`);
      expect(DARK_VARS).toHaveProperty(`cScaleLabel${i}`);
    }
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

describe('darkMode', () => {
  // Mermaid's base theme derives unset colours (ER rows, git branches, …) from
  // this flag, so it must match the mode each map is used for.
  it('is on for DARK_VARS and off for LIGHT_VARS', () => {
    expect(DARK_VARS.darkMode).toBe(true);
    expect(LIGHT_VARS.darkMode).toBe(false);
  });
});

describe('colours Mermaid would otherwise fix to light defaults', () => {
  // Mermaid's base theme hard-codes these whatever darkMode says: grey done
  // tasks and excluded days, pure red critical tasks, a light yellow note.
  const keys = [
    'doneTaskBkgColor',
    'doneTaskBorderColor',
    'activeTaskBkgColor',
    'activeTaskBorderColor',
    'critBkgColor',
    'critBorderColor',
    'excludeBkgColor',
    'todayLineColor',
    'vertLineColor',
    'noteBkgColor',
    'noteBorderColor',
    'noteTextColor',
  ];

  it.each([
    ['LIGHT_VARS', LIGHT_VARS],
    ['DARK_VARS', DARK_VARS],
  ])('%s sets every one', (_name, vars) => {
    for (const key of keys) {
      expect(vars[key], `missing key: ${key}`).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('keeps dark task and note surfaces dark, under the light text', () => {
    for (const key of ['doneTaskBkgColor', 'activeTaskBkgColor', 'critBkgColor', 'noteBkgColor']) {
      expect(DARK_VARS[key], key).toMatch(/^#[1-4][0-9a-f]{5}$/);
    }
    expect(DARK_VARS.noteTextColor).toBe(DARK_VARS.textColor);
  });

  it('colours xychart plots from the same series as pie and git', () => {
    expect(LIGHT_VARS.xyChart).toEqual({ plotColorPalette: LIGHT_SERIES.join(', ') });
    expect(DARK_VARS.xyChart).toEqual({ plotColorPalette: DARK_SERIES.join(', ') });
  });
});
