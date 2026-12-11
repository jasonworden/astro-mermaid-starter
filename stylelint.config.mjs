/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-recommended'],
  // Stylelint does not read .gitignore.
  ignoreFiles: ['dist/**', '.astro/**', '.worktrees/**'],
  rules: {
    // Tailwind 4 directives.
    'at-rule-no-unknown': [
      true,
      {
        ignoreAtRules: [
          'theme',
          'plugin',
          'custom-variant',
          'utility',
          'variant',
          'apply',
          'source',
        ],
      },
    ],
  },
};
