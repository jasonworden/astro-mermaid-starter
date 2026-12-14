import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { getIcons } from '@iconify/utils';

type IconSet = NonNullable<ReturnType<typeof getIcons>>;

// Read from disk, not imported: Astro bundles its config, and an import would inline every icon
// in the set (megabytes of JSON) into that bundle.
const require = createRequire(import.meta.url);
const iconSet = (pkg: string): IconSet =>
  JSON.parse(readFileSync(require.resolve(`${pkg}/icons.json`), 'utf8')) as IconSet;

/** The icons diagrams use, by Iconify set. Only these are sent to the browser. */
export const DIAGRAM_ICONS = {
  'simple-icons': ['markdown', 'astro', 'mermaid'],
  mdi: ['check-decagram-outline', 'hammer-wrench', 'file-code-outline', 'cloud-upload-outline'],
} as const;

/**
 * Takes `names` from an Iconify icon set, and throws when one is missing, so a renamed or
 * misspelt icon fails the build instead of drawing Mermaid's "?" placeholder.
 */
export function pickIcons(set: IconSet, names: readonly string[]): IconSet {
  const icons = getIcons(set, [...names]);
  const missing = names.filter((name) => !icons?.icons[name]);
  if (!icons || missing.length) {
    throw new Error(`not in the ${set.prefix} icon set: ${missing.join(', ')}`);
  }
  return icons;
}

/** The `iconPacks` option for astro-mermaid-kit. */
export const ICON_PACKS = [
  {
    name: 'simple-icons',
    icons: pickIcons(iconSet('@iconify-json/simple-icons'), DIAGRAM_ICONS['simple-icons']),
  },
  { name: 'mdi', icons: pickIcons(iconSet('@iconify-json/mdi'), DIAGRAM_ICONS.mdi) },
];
