// The share image (Open Graph card) shown when a page's link is pasted into a chat app or social
// site: the page's title and description over a small diagram in the logo's colours. Satori lays
// the card out from the element tree below, and sharp turns its SVG into a PNG at build time.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import satori from 'satori';
import sharp from 'sharp';
import { siteConfig } from '@/site.config';

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

/** The site path of a share image, for `ogImage` in `Base.astro`: `og/docs/getting-started.png`. */
export function ogImagePath(key: string): string {
  return `og/${key}.png`;
}

// The light-theme colours of the logo (`--logo-*` in src/styles/global.css) and of the page.
const color = {
  pink: '#e23d78',
  green: '#0e9f8e',
  amber: '#f08c00',
  heading: '#0f172a',
  text: '#475569',
  muted: '#64748b',
  rule: '#e2e8f0',
  edge: '#cbd5e1',
};

/** A Satori element: the shape of a React element, without React. */
interface Element {
  type: string;
  props: { style?: Record<string, string | number>; children?: Child | Child[] | undefined };
}
type Child = Element | string;

function el(style: Record<string, string | number>, children?: Child | Child[]): Element {
  return { type: 'div', props: { style: { display: 'flex', ...style }, children } };
}

// Nunito is the rounded face the logo falls back to; Satori needs the font files themselves.
const require = createRequire(import.meta.url);
const font = (weight: 600 | 800, file: string) => ({
  name: 'Nunito',
  weight,
  style: 'normal' as const,
  data: readFileSync(file),
});
const fonts = [
  font(600, require.resolve('@fontsource/nunito/files/nunito-latin-600-normal.woff')),
  font(800, require.resolve('@fontsource/nunito/files/nunito-latin-800-normal.woff')),
];

const edge = el({ width: 64, height: 6, borderRadius: 3, backgroundColor: color.edge });

/** A four-node flowchart, like the logo's initials: box, diamond, circle, stadium. */
const diagram = el({ alignItems: 'center', gap: 16 }, [
  el({ width: 44, height: 40, borderRadius: 10, backgroundColor: color.green }),
  edge,
  el({
    width: 34,
    height: 34,
    borderRadius: 6,
    backgroundColor: color.pink,
    transform: 'rotate(45deg)',
  }),
  edge,
  el({ width: 42, height: 42, borderRadius: 21, backgroundColor: color.amber }),
  edge,
  el({ width: 72, height: 40, borderRadius: 20, backgroundColor: color.green }),
]);

function card(title: string, description: string, host: string): Element {
  return el(
    {
      flexDirection: 'column',
      width: '100%',
      height: '100%',
      padding: '64px 72px 48px',
      backgroundColor: '#ffffff',
      fontFamily: 'Nunito',
    },
    [
      diagram,
      el({ flexDirection: 'column', flexGrow: 1, justifyContent: 'center', gap: 24 }, [
        el(
          { fontSize: 72, fontWeight: 800, lineHeight: 1.1, color: color.heading, lineClamp: 2 },
          title,
        ),
        el(
          { fontSize: 34, fontWeight: 600, lineHeight: 1.35, color: color.text, lineClamp: 3 },
          description,
        ),
      ]),
      el(
        {
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: 28,
          borderTop: `3px solid ${color.rule}`,
          fontSize: 28,
          fontWeight: 600,
          color: color.muted,
        },
        [el({ color: color.heading }, siteConfig.title), host],
      ),
    ],
  );
}

/** Renders a page's share image as a PNG. `site` is Astro's `site` URL, shown as the host. */
export async function renderOgImage(
  title: string,
  description: string,
  site: URL,
): Promise<Buffer> {
  const svg = await satori(card(title, description, site.host), {
    width: OG_IMAGE_WIDTH,
    height: OG_IMAGE_HEIGHT,
    fonts,
  });
  return sharp(Buffer.from(svg)).png().toBuffer();
}
