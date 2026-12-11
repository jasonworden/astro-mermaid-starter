import mermaid from '@mermaid-lint/markdownlint';

export default {
  globs: [
    'README.md',
    'docs/**/*.md',
    'src/content/**/*.md',
    'src/content/**/*.mdx',
    'CONTRIBUTING.md',
    'SECURITY.md',
    '!tests/lint/fixtures/**',
  ],
  ignores: ['docs/superpowers/**', 'node_modules/**', 'dist/**', '.astro/**'],
  customRules: mermaid,
  config: {
    default: true,
    MD013: false,
    MD010: { code_blocks: false },
    MD033: false,
    MD041: false,
  },
};
