// The wordmark's drawing: "Astro Mermaid Starter" with each initial drawn as a small diagram
// (edges and nodes) and the rest of each word as text. SiteLogo.astro draws it in the header, with
// colours from the theme, and og-image.ts on the share card. To use your own logo, replace both:
// see "Logo and favicon" in docs/customizing.md.

/** One of the logo's three colours: the `--logo-*` variables in src/styles/global.css. */
export type LogoColor = 'pink' | 'green' | 'amber';

/** The light-theme `--logo-*` values, for drawings that can't read CSS variables. Keep in step. */
export const LOGO_COLORS: Record<LogoColor, string> = {
  pink: '#e23d78',
  green: '#0e9f8e',
  amber: '#f08c00',
};

interface Shape {
  tag: 'path' | 'rect' | 'circle';
  attrs: Record<string, string | number>;
  stroke?: LogoColor;
  fill?: LogoColor;
}

/** A word of the wordmark: its initial as a drawing, then the rest as text. */
interface LogoWord {
  /** Each initial keeps its place on one shared drawing; `viewBox` crops to it. */
  viewBox: string;
  shapes: Shape[];
  rest: string;
}

/** The drawing is 58 units tall for a 50-unit font, with the baseline 7 units above its bottom. */
export const LOGO_HEIGHT_EM = 58 / 50;

const edge = {
  fill: 'none',
  'stroke-width': 6.5,
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
};

export const LOGO_WORDS: LogoWord[] = [
  {
    viewBox: '0 4 44 58',
    rest: 'stro',
    shapes: [
      { tag: 'path', stroke: 'amber', attrs: { ...edge, d: 'M15 39H29', 'stroke-width': 4 } },
      { tag: 'path', stroke: 'pink', attrs: { ...edge, d: 'M8 52 22 16' } },
      { tag: 'path', stroke: 'green', attrs: { ...edge, d: 'M22 16 36 52' } },
      {
        tag: 'path',
        fill: 'amber',
        stroke: 'amber',
        attrs: { d: 'M22 8 30 16 22 24 14 16Z', 'stroke-width': 3, 'stroke-linejoin': 'round' },
      },
      { tag: 'rect', fill: 'green', attrs: { x: 1.5, y: 46, width: 13, height: 12, rx: 3.5 } },
      { tag: 'circle', fill: 'pink', attrs: { cx: 36, cy: 52, r: 6.5 } },
    ],
  },
  {
    viewBox: '158 4 53 58',
    rest: 'ermaid',
    shapes: [
      { tag: 'path', stroke: 'green', attrs: { ...edge, d: 'M166 52 172 16 184 38' } },
      { tag: 'path', stroke: 'amber', attrs: { ...edge, d: 'M184 38 196 16 201.5 48' } },
      {
        tag: 'path',
        fill: 'amber',
        stroke: 'amber',
        attrs: { d: 'M202 59 195 46H209Z', 'stroke-width': 2, 'stroke-linejoin': 'round' },
      },
      { tag: 'circle', fill: 'amber', attrs: { cx: 166, cy: 52, r: 6.5 } },
      {
        tag: 'path',
        fill: 'pink',
        stroke: 'pink',
        attrs: {
          d: 'M184 31 191 38 184 45 177 38Z',
          'stroke-width': 2.5,
          'stroke-linejoin': 'round',
        },
      },
    ],
  },
  {
    viewBox: '397 4 35 58',
    rest: 'tarter',
    shapes: [
      {
        tag: 'path',
        stroke: 'pink',
        attrs: {
          ...edge,
          d: 'M424 21C424 9 404 10 404 22 404 34 426 30 426 43 426 56 405 56 405 45',
        },
      },
      { tag: 'rect', fill: 'green', attrs: { x: 417.5, y: 15, width: 13, height: 12, rx: 3.5 } },
      { tag: 'circle', fill: 'amber', attrs: { cx: 405, cy: 45, r: 6.5 } },
    ],
  },
];

/** A word's initial as a standalone SVG document in fixed colours, e.g. for an `<img>`. */
export function logoInitialSvg({ viewBox, shapes }: LogoWord, colors = LOGO_COLORS): string {
  const body = shapes
    .map(({ tag, attrs, stroke, fill }) => {
      const paint = {
        ...(fill && { fill: colors[fill] }),
        ...(stroke && { stroke: colors[stroke] }),
      };
      const all = Object.entries({ ...attrs, ...paint }).map(([k, v]) => `${k}="${v}"`);
      return `<${tag} ${all.join(' ')}/>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>`;
}
