import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const dist = fileURLToPath(new URL('../../dist/', import.meta.url));

/** Reads a file from the built site, e.g. `readBuilt('docs/diagram-gallery/index.html')`. */
export function readBuilt(file) {
  return fs.readFileSync(path.join(dist, file), 'utf8');
}

/** Every built HTML page, as a path relative to dist/. */
export function builtPages() {
  return fs
    .readdirSync(dist, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.html'))
    .sort();
}

/** Counts matches of a global regular expression in `text`. */
export function count(text, pattern) {
  return (text.match(pattern) ?? []).length;
}

/** The raw `data-diagram` attribute values of a page's `pre.mermaid` elements, still HTML-escaped. */
export function diagramAttributes(html) {
  return [...html.matchAll(/<pre class="mermaid" data-diagram="([^"]*)"/g)].map(
    ([, value]) => value,
  );
}
