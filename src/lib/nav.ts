import type { MarkdownHeading } from 'astro';

/** The fields of a docs collection entry that decide its place in lists. */
interface Orderable {
  id: string;
  data: { order?: number | undefined };
}

/**
 * Sort comparator for docs: by frontmatter `order`, then by id. Docs without
 * an `order` come after those with one, so a new doc never jumps the queue.
 */
export function byDocOrder(a: Orderable, b: Orderable): number {
  const rank = (doc: Orderable) => doc.data.order ?? Number.POSITIVE_INFINITY;
  return rank(a) - rank(b) || a.id.localeCompare(b.id);
}

/** One entry in the "On this page" list. */
export interface TocItem {
  depth: number;
  slug: string;
  text: string;
}

/**
 * The headings to list in a doc's "On this page" nav: `h2` and `h3` only,
 * in document order. Headings without an id (empty slug) can't be linked to,
 * so they are dropped.
 */
export function tocHeadings(headings: readonly MarkdownHeading[]): TocItem[] {
  return headings
    .filter(({ depth, slug }) => depth >= 2 && depth <= 3 && slug !== '')
    .map(({ depth, slug, text }) => ({ depth, slug, text }));
}

/** Drops a trailing `index.html` and makes sure the path ends in `/`. */
function normalizePath(path: string): string {
  return path.replace(/index\.html$/, '').replace(/\/?$/, '/');
}

/**
 * The `aria-current` value for a site nav link, given the current page's
 * pathname (`Astro.url.pathname`) and the link's href (from `withBase()`).
 *
 * - `'page'` when the link is the current page.
 * - `'true'` when the current page sits inside the link's section, such as a
 *   doc page under the Docs link. The home link never has a section, or it
 *   would match every page.
 * - `undefined` otherwise, so the attribute is left off.
 */
export function navCurrent(pathname: string, href: string): 'page' | 'true' | undefined {
  const current = normalizePath(pathname);
  const target = normalizePath(href);
  if (current === target) return 'page';
  const isHome = target === normalizePath(import.meta.env.BASE_URL);
  if (!isHome && current.startsWith(target)) return 'true';
  return undefined;
}
