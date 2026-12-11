import { defineConfig, devices } from '@playwright/test';

// Not 4321, so a running `pnpm dev` (or a preview of an older build) is never reused by mistake.
const port = 4322;

// Browser smoke tests for the client-side wiring: diagram rendering, the theme toggle, Enlarge and
// the narrow-screen menu. They run against `astro preview`, so run `pnpm build` first.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    // Start every test in the light theme, whatever the machine's setting.
    colorScheme: 'light',
    trace: 'on-first-retry',
  },
  webServer: {
    // Astro 7 moves `astro preview` to the background when it detects a coding agent, which makes
    // the command exit at once. `--ignore-lock` keeps it in the foreground, where Playwright can
    // stop it when the run ends.
    command: `pnpm preview --port ${port} --ignore-lock`,
    url: `http://localhost:${port}/`,
    reuseExistingServer: !process.env.CI,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
