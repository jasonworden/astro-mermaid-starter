// Pre-commit checks on staged files only. Each glob's commands run in order; the globs do not
// overlap, because lint-staged runs separate globs at the same time.
/** @type {import('lint-staged').Configuration} */
export default {
  // `astro sync` generates the types (astro:content, import.meta.env) that type-aware ESLint reads.
  '*.{js,mjs,ts,astro}': [() => 'astro sync', 'eslint --fix', 'prettier --write'],
  '*.css': ['stylelint --fix', 'prettier --write'],
  // Mermaid validation reads the markdownlint-cli2 globs, so run it over the whole set.
  '*.{md,mdx}': ['prettier --write', () => 'markdownlint-cli2'],
  '!*.{js,mjs,ts,astro,css,md,mdx}': 'prettier --write --ignore-unknown',
};
