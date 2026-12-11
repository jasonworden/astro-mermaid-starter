import { defineConfig } from 'vitest/config';

// Checks the built site in dist/, so it runs after `pnpm build` rather than with
// the source-level tests in src/.
export default defineConfig({
  test: {
    include: ['tests/build-output/**/*.test.mjs'],
    passWithNoTests: true,
  },
});
