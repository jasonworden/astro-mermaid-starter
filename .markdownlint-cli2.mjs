import mermaid from '@mermaid-lint/markdownlint';

export default {
  globs: [
    'README.md',
    'docs/**/*.md',
    'src/content/**/*.md',
    'src/content/**/*.mdx',
    'AGENTS.md',
    'CLAUDE.md',
    'CODE_OF_CONDUCT.md',
    'CHANGELOG.md',
    'CONTRIBUTING.md',
    'SECURITY.md',
    '.github/**/*.md',
  ],
  ignores: ['node_modules/**', 'dist/**', '.astro/**'],
  customRules: mermaid,
  config: {
    default: true,
    MD013: false,
    // The changelog repeats Added/Fixed under each version, as Keep a Changelog does.
    MD024: { siblings_only: true },
    MD010: { code_blocks: false },
    MD033: false,
    MD041: false,
  },
};
