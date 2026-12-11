// The share image (Open Graph card) shown when a page's link is pasted into a chat app or social
// site: the site's wordmark over the page's title and description. Satori lays
// the card out from the element tree below, and sharp turns its SVG into a PNG at build time.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import satori from 'satori';
import sharp from 'sharp';
import { LOGO_COLORS, LOGO_HEIGHT_EM, LOGO_WORDS, logoInitialSvg } from '@/lib/logo';

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

/** The site path of a share image, for `ogImage` in `Base.astro`: `og/docs/getting-started.png`. */
export function ogImagePath(key: string): string {
  return `og/${key}.png`;
}

// The light-theme colours of the page.
const color = {
  heading: '#0f172a',
  text: '#475569',
  muted: '#64748b',
};

/** A Satori element: the shape of a React element, without React. */
interface Element {
  type: string;
  props: {
    style?: Record<string, string | number>;
    children?: Child | Child[] | undefined;
    [attr: string]: unknown;
  };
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

/** The header wordmark (src/lib/logo.ts): each drawn initial is an image, the rest is text. */
function wordmark(fontSize: number): Element {
  const height = fontSize * LOGO_HEIGHT_EM;
  const words = LOGO_WORDS.map((word) => {
    const [, , w = 0, h = 1] = word.viewBox.split(' ').map(Number);
    const svg = Buffer.from(logoInitialSvg(word)).toString('base64');
    const initial: Element = {
      type: 'img',
      props: {
        src: `data:image/svg+xml;base64,${svg}`,
        width: (height * w) / h,
        height,
        // Lines the drawing's baseline up with the text's, as `vertical-align` does in SiteLogo.
        style: { marginRight: fontSize * 0.04, marginBottom: -fontSize * 0.03 },
      },
    };
    return el({ alignItems: 'flex-end' }, [initial, el({ lineHeight: 1 }, word.rest)]);
  });
  return el({ gap: fontSize * 0.42, fontSize, fontWeight: 600, color: color.heading }, words);
}

/** A stripe along the bottom edge in the logo's three colours. */
const stripe = el({ position: 'absolute', left: 0, right: 0, bottom: 0, height: 14 }, [
  el({ flexGrow: 1, backgroundColor: LOGO_COLORS.green }),
  el({ flexGrow: 1, backgroundColor: LOGO_COLORS.pink }),
  el({ flexGrow: 1, backgroundColor: LOGO_COLORS.amber }),
]);

function card(title: string, description: string, host: string): Element {
  return el(
    {
      flexDirection: 'column',
      width: '100%',
      height: '100%',
      position: 'relative',
      padding: '60px 72px 80px',
      backgroundColor: '#ffffff',
      fontFamily: 'Nunito',
    },
    [
      el({ justifyContent: 'space-between', alignItems: 'center' }, [
        wordmark(44),
        el({ fontSize: 28, fontWeight: 600, color: color.muted }, host),
      ]),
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
      stripe,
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
