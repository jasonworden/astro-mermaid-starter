/**
 * Prefix a site path with Astro's `base`, so internal links keep working when
 * the site is deployed under a subpath (e.g. `base: '/docs-site'`).
 * `withBase('docs/getting-started/')` is `/docs/getting-started/` by default.
 */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  return base + path.replace(/^\//, '');
}
