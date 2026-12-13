# AGENTS.md

Guidance for AI agents and contributors working in this repository.

## What this is

`astro-mermaid-starter` is a public GitHub template for Astro 7 content sites with many Mermaid
diagrams. It shows one recommended setup: a build-time plugin that turns `mermaid` fences into
captioned figures, a client runtime that renders them (light and dark, with a lightbox), and
Mermaid validation and formatting in the lint and Prettier steps. It is a template, so keep it
small, generic and free of personal content, themes, analytics and deploy configuration.

## Layout

- `src/plugins/`: Sätteri plugins. `mermaid.ts` turns fences into figures, `external-links.ts`
  opens outside links in a new tab. Registered in `astro.config.ts`.
- `src/lib/mermaid-meta.ts`: diagram type to caption label and docs URL; Enlarge button attributes.
  `src/lib/mermaid-grammar.mjs`: Shiki's Mermaid grammar plus the diagram types it leaves plain,
  for the highlighted source under each diagram.
  `src/lib/url.ts`: `withBase()` for internal links, so they honor Astro's `base`.
  `src/lib/og-image.ts`: the share image (Open Graph card), built per page by
  `src/pages/og/[...key].png.ts`. `src/lib/logo.ts`: the wordmark's drawing, for `SiteLogo.astro`
  and the share image. `src/lib/page-title.ts`: `pageTitle()`, the `<title>` with the site's name.
- `src/pages/robots.txt.ts`: `robots.txt`, naming the sitemap that `@astrojs/sitemap` builds.
- `src/components/`: `MermaidDiagram.astro` (component form of a figure), `MermaidRuntime.astro`
  (client scripts), `ThemeProvider.astro`, `ThemeToggle.astro` and `SiteLogo.astro` (the header
  wordmark; the favicon is `public/favicon.svg`).
- `src/components/home-hero/`: the home page's hero, in `DocPage`'s `hero` slot, kept in one folder
  so a site built from the template can delete it.
- `src/components/home-demo/`: the home page's "Try it" demo, kept in one folder so a site built
  from the template can delete it (`docs/customizing.md` lists the steps).
- `src/scripts/mermaid/`: client code for Mermaid rendering (`theme.ts`), diagram colors
  (`palette.ts`), the mapping to Mermaid's theme variables (`theme-variables.ts`) and the lightbox
  (`interactions.ts`). Its `README.md` explains each file. `src/scripts/` also holds the theme
  toggle (`theme-toggle.ts`) and the site menu.
- `src/content/docs/`: sample Markdown and MDX pages, a content collection (`src/content.config.ts`).
- `src/layouts/`, `src/pages/`, `src/styles/global.css`, `src/site.config.ts`: the minimal site.
- `tests/build-output/`: Vitest checks against the built `dist/`. `tests/e2e/`: Playwright smoke
  tests in Chromium against `astro preview`, for what only runs in a browser. `tests/lint/`: proves the
  Mermaid lint gate fails on a broken diagram.
- `docs/`: `architecture.md`, `customizing.md` and `deploying.md` (Cloudflare and GitHub Pages
  steps; the template itself ships no deploy config).

## Commands

Node 22.23.4+, 24.16+ or 26.3+ (26 is the default, in `.node-version`) and pnpm 10 are required;
CI's `compat` job checks 22 and 24. typos, lychee, actionlint and zizmor are not on npm:
`brew bundle` installs them from the `Brewfile`. Run
`pnpm exec playwright install chromium` once for the browser tests.

| Command                  | Purpose                                                                                        |
| ------------------------ | ---------------------------------------------------------------------------------------------- |
| `pnpm dev`               | Dev server.                                                                                    |
| `pnpm build`             | Build to `dist/`.                                                                              |
| `pnpm format`            | Format everything, diagram source included.                                                    |
| `pnpm lint`              | ESLint, Stylelint, markdownlint (with Mermaid validation), typos, knip, actionlint and zizmor. |
| `pnpm lint:links`        | lychee over `dist/` and the docs; run `pnpm build` first.                                      |
| `pnpm check`             | `astro check`.                                                                                 |
| `pnpm test`              | Unit tests.                                                                                    |
| `pnpm test:build-output` | Tests against `dist/`; run `pnpm build` first.                                                 |
| `pnpm test:e2e`          | Browser smoke tests (Playwright, Chromium) against `astro preview`; run `pnpm build` first.    |
| `pnpm verify`            | Everything CI runs. Run it before opening a PR.                                                |

For a quick loop, run one test file with `pnpm exec vitest run path/to/file.test.ts`.

## Conventions

- Run `pnpm verify` before a pull request. CI runs the same checks and `ci` is the required status
  check.
- Mermaid validation lives in markdownlint (`@mermaid-lint/markdownlint`), not in the Astro build or
  in custom scripts. Do not add a second validator. New Markdown outside the folders in
  `.markdownlint-cli2.mjs` `globs` needs a glob added.
- Do not hand-write diagram captions. The plugin and `MermaidDiagram` generate them from
  `src/lib/mermaid-meta.ts`; change them there. It is the single place labels and docs links live, used by both the
  Markdown plugin and `MermaidDiagram.astro`.
- Let Prettier lay out diagram source: run `pnpm format` instead of re-indenting by hand.
- Keep `compressHTML: true` in `astro.config.ts`. Astro 7's default breaks diagram source and prose
  whitespace.
- Pin Mermaid's layout, look and flowchart sizing in `mermaid/theme.ts`; the palette is tuned for
  them.
- ESLint uses type-aware typescript-eslint rules for TS. Fix a `no-floating-promises` or
  `no-unsafe-*` report with a type or an `await` rather than disabling the rule.
- Add a real word that typos flags to `[default.extend-words]` in `_typos.toml`.
- Prettier settings are in `prettier.config.mjs` (single quotes, 100 columns, double quotes in
  Markdown). Do not reformat unrelated files.
- Write tests for behavior changes. Plugin and script tests sit next to the code; rendered-HTML
  checks go in `tests/build-output/`, and checks that need scripts to run (rendering, the toggle,
  Enlarge, the menu) in `tests/e2e/`. Keep the browser suite a small smoke test in Chromium: the
  lightbox's own cross-browser tests live in mermaid-lightbox.
- Workflow actions are pinned to commit SHAs with a version comment; Dependabot bumps both. The
  versions of typos, actionlint, zizmor and lychee in `ci.yml` are bumped by hand. Shared setup
  (pnpm, Node from `.node-version`, install) lives in `.github/actions/setup`.
- CI's `scaffold` job creates a site with `pnpm create astro --template` from the commit under test
  and runs the npm-based checks in it. create-astro renames the package, drops `"private": true`,
  `CHANGELOG.md` and the final newline of `package.json`; keep the template working despite that
  (it is why Prettier ignores `package.json`).
- knip fails on unused files, dependencies and exports: delete them, or un-export a value used only
  in its own module.
- Update `CHANGELOG.md` under Unreleased for user-visible changes. Never add email addresses or
  secrets to the repository.
- Dependency versions track the maintainer's site; bump them through Dependabot PRs rather than by
  hand unless asked.

## Adding a diagram

1. Add a fence with the `mermaid` language to a page in `src/content/docs/`:

   ````markdown
   ```mermaid
   flowchart LR
       A --> B
   ```
   ````

2. Run `pnpm format`, then `pnpm lint:markdown`. Fix any reported syntax error: it is reported
   with line and column.
3. Run `pnpm dev` and check the diagram in both themes, and that Enlarge works.
4. Run `pnpm verify`. The caption is generated; do not add one. To render a diagram from code in an
   MDX or `.astro` page, use `<MermaidDiagram code={...} />` instead.
5. To support a new diagram type's caption, add it to `DIAGRAM_TYPES` in `src/lib/mermaid-meta.ts`
   and a test for it.
