/** @type {import("prettier").Config} */
export default {
  plugins: ['prettier-plugin-astro', '@mermaid-lint/prettier-plugin'],
  printWidth: 100,
  proseWrap: 'preserve',
  singleQuote: true,
  tabWidth: 2,
  useTabs: false,
  overrides: [
    {
      files: ['*.md', '**/*.md'],
      options: {
        singleQuote: false,
      },
    },
  ],
};
