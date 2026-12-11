# astro-mermaid-starter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a public Astro template that mirrors jasonworden.github.io's Mermaid rendering and hygiene tooling, with full docs, governance and CI.

**Architecture:** A fresh minimal Astro 7 site. Mermaid fences are rewritten at build time by a Sätteri mdast plugin into `<pre class="mermaid">` figures with captions, and rendered client-side by a lazily imported mermaid runtime with light/dark re-render and a `mermaid-lightbox` Enlarge dialog. Validation happens before build, in `markdownlint-cli2` with `@mermaid-lint/markdownlint`. One `pnpm verify` gate, mirrored by CI.

**Tech Stack:** Astro 7.5, `@astrojs/markdown-satteri`, `@astrojs/mdx`, Tailwind 4, mermaid 12, mermaid-lightbox, TypeScript, Vitest 4 + happy-dom, Prettier 3, ESLint 10 flat config, markdownlint-cli2, Husky, pnpm 10, Node 26, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-10-astro-mermaid-starter-design.md`

**Source to port from:** `/Users/maracuya/code/jw/jasonworden.github.io` at `e9cdb11` (called "the site" below). When a step says "port", copy the file, strip site-specific content (Cactus naming, posts, webmentions, search, OG, RSS, SEO tests), and keep behavior.

## Global Constraints

- Node `>=26` (`engines`, `.node-version` = `26`); `packageManager: pnpm@10.26.1`.
- Dependency versions match the site's `package.json` (e.g. `astro` 7.5.0, `@astrojs/mdx` 8.2.0, `mermaid` ^12.4.1, `mermaid-lightbox` ^0.2.0, `@mermaid-lint/markdownlint` and `@mermaid-lint/prettier-plugin` ^0.67.0, `markdownlint-cli2` ^0.24.0).
- Prettier options copied verbatim from the site's `prettier.config.mjs` (printWidth 100, singleQuote, Markdown double quotes, proseWrap preserve).
- `compressHTML: true` (keeps whitespace; flattening breaks Mermaid source).
- No Playwright, no deploy workflow, no secrets, no personal content, no astro-cactus files.
- MIT license, copyright "Jason Worden".
- Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- `pnpm verify` = `format:check && lint && check && test && build && test:build-output`, and it must pass at the end of every task from Task 1 on.

## Review Focus

1. Diagram source containing `<`, `>`, `&`, quotes → escaped in both `data-diagram` and element text, rendered correctly (Task 2 test).
2. Indentation-sensitive diagrams (mindmap) inside Markdown **and MDX** → indentation preserved through build (Task 2 + Task 5 tests).
3. Page with no diagrams → mermaid is never imported or initialized (Task 3 test, Task 5 build-output test).
4. A broken Mermaid fence in content → `pnpm lint:markdown` fails with `mermaid-syntax` (Task 4 test).
5. Theme toggle after render → diagrams re-render with the new palette and an open lightbox closes (Task 3 tests).

---

### Task 1: Project scaffold and hygiene tooling

**Files:**
- Create: `package.json`, `pnpm-workspace.yaml` (only `allowBuilds: { esbuild: true, sharp: true }`), `.node-version`, `.npmrc`, `.gitignore`, `.prettierignore`, `.editorconfig`, `.gitattributes` (`* text=auto eol=lf`), `astro.config.ts`, `tsconfig.json`, `prettier.config.mjs`, `eslint.config.mjs`, `.markdownlint-cli2.mjs`, `vitest.config.ts`, `vitest.build-output.config.mjs`, `src/env.d.ts`, `src/pages/index.astro`, `src/styles/global.css`, `.husky/pre-commit`
- Test: `src/smoke.test.ts`

**Interfaces:**
- Produces: scripts `dev`, `build`, `preview`, `check`, `format`, `format:check`, `lint`, `lint:code`, `lint:markdown`, `test` (vitest src), `test:build-output`, `verify`, `prepare` (husky). Path alias `@/*` → `src/*` in tsconfig and vitest. `astro.config.ts` exports a `markdown.processor: satteri({ mdastPlugins: [] , hastPlugins: [] })` ready for Task 2.

- [ ] **Step 1:** Write `src/smoke.test.ts` asserting `import.meta.env` exists (proves Vitest + alias config load). Run `pnpm test` → FAIL (no config/deps yet).
- [ ] **Step 2:** Create the files above. Configs port the site's, minus site-only ignores/globals. `.markdownlint-cli2.mjs` globs: `README.md`, `docs/**/*.md`, `src/content/**/*.md`, `src/content/**/*.mdx`, `CONTRIBUTING.md`, `SECURITY.md`; ignores `docs/superpowers/**`, `node_modules/**`, `dist/**`, `.astro/**`. `vitest.build-output.config.mjs` includes `tests/build-output/**/*.test.mjs`. Pre-commit runs `pnpm format:check && pnpm lint`.
- [ ] **Step 3:** `pnpm install`, then `pnpm verify` → all green (`test:build-output` uses `passWithNoTests: true` until Task 5).
- [ ] **Step 4:** Commit `chore: scaffold Astro project with hygiene tooling`.

### Task 2: Build-time Mermaid plugin and component

**Files:**
- Create: `src/lib/mermaid-meta.ts` (port), `src/plugins/mermaid.ts` (port), `src/components/MermaidDiagram.astro` (port)
- Modify: `astro.config.ts` (add `satteriMermaidPlugin()` and `satteriExternalLinksPlugin()` ported from the site's `src/plugins/satteri.ts`; nothing else from that file)
- Test: `src/plugins/mermaid.test.ts`

**Interfaces:**
- Produces: `diagramMeta(source: string): { label: string; docUrl: string }`, `enlargeButtonAttributes(label: string): Record<string, string>`, `DIAGRAM_TYPES`, `SYNTAX_REFERENCE_URL`, `satteriMermaidPlugin(): MdastPluginDefinition`, `satteriExternalLinksPlugin()`. Markup contract: `div.mermaid-figure > pre.mermaid[data-diagram] + button` then `p.mermaid-caption`.

- [ ] **Step 1:** Write `src/plugins/mermaid.test.ts` by porting the site's `scripts/__tests__/mermaid-caption.test.mjs` (all 7 cases: figure wrapper, Enlarge label, escaping, indentation, other code blocks untouched, type/intro links, unknown-type fallback) plus a case for `diagramMeta` on `mindmap` and `sequenceDiagram`. Run `pnpm test` → FAIL (module missing).
- [ ] **Step 2:** Port the three source files; register the plugins in `astro.config.ts`.
- [ ] **Step 3:** `pnpm test` → PASS; `pnpm verify` → green.
- [ ] **Step 4:** Commit `feat: render Mermaid fences as captioned figures`.

### Task 3: Client runtime, theme toggle and lightbox

**Files:**
- Create: `src/scripts/mermaid-theme.ts`, `src/scripts/mermaid-interactions.ts`, `src/scripts/theme-toggle.ts` (ports of the site's `src/layouts/mermaid-theme.ts`, `mermaid-interactions.ts`, `src/components/theme-toggle.ts`), `src/components/MermaidRuntime.astro`, `src/components/ThemeProvider.astro`, `src/components/ThemeToggle.astro`, `src/layouts/Base.astro`
- Modify: `src/pages/index.astro` (use `Base`)
- Test: `src/scripts/mermaid-theme.test.ts`, `src/scripts/mermaid-theme-render.test.ts`, `src/scripts/mermaid-interactions.test.ts`, `src/scripts/theme-toggle.test.ts`

**Interfaces:**
- Consumes: Task 2 markup contract.
- Produces: `sectionScale(bkg, label)`, `LIGHT_VARS`, `DARK_VARS`, `SUBGRAPH_TITLE_MARGIN`, `currentMode(): 'dark' | 'light'`; a `theme-change` event on `document` dispatched by the toggle; `Base.astro` props `{ title: string; description?: string }`, includes `ThemeProvider`, `ThemeToggle`, `MermaidRuntime` and a `<slot />`.

- [ ] **Step 1:** Port the four site test files (rename paths only). Run `pnpm test` → FAIL.
- [ ] **Step 2:** Port the sources. Rename "Cactus" palette comments to neutral; keep palette values. ThemeToggle drops site-specific classes but keeps `sr-only` label and sun/moon icons.
- [ ] **Step 3:** `pnpm test` → PASS (covers Review Focus 3 and 5); `pnpm verify` → green.
- [ ] **Step 4:** Commit `feat: client-side Mermaid runtime with theme re-render and lightbox`.

### Task 4: Sample content and the lint gate

**Files:**
- Create: `src/content.config.ts` (collection `docs`: `title: string`, `description: string`), `src/content/docs/getting-started.md`, `src/content/docs/diagram-gallery.md` (flowchart, sequence, class, state, ER, gantt, mindmap — the mindmap uses nested indentation and a label with `&` and `<`), `src/content/docs/mdx-components.mdx` (a fence and a `<MermaidDiagram code={...} />`), `src/layouts/DocPage.astro`, `src/pages/docs/[...slug].astro`
- Modify: `src/pages/index.astro` (list docs with links; one inline `MermaidDiagram`)
- Test: `tests/lint/markdownlint.test.mjs`, fixture `tests/lint/fixtures/broken-mermaid.md`

**Interfaces:**
- Consumes: `Base.astro`, `MermaidDiagram.astro`.
- Produces: routes `/`, `/docs/<slug>/`; `pnpm test` also runs `tests/lint/**` (extend `vitest.config.ts` include; environment `node` for that glob).

- [ ] **Step 1:** Write `tests/lint/markdownlint.test.mjs`: runs `markdownlint-cli2` via `execFileSync` on the fixture (a flowchart with `A -> B` missing a node bracket close) with `--config .markdownlint-cli2.mjs`, expects non-zero exit and stdout/stderr containing `mermaid-syntax`; second case runs it on `src/content/docs/diagram-gallery.md` and expects exit 0. Exclude `tests/lint/fixtures/**` from the repo-wide markdownlint globs and Prettier. Run → FAIL (gallery missing).
- [ ] **Step 2:** Write the content, collection, layout and routes.
- [ ] **Step 3:** `pnpm test` → PASS (Review Focus 4); `pnpm verify` → green.
- [ ] **Step 4:** Commit `feat: sample docs with Mermaid in Markdown and MDX`.

### Task 5: Build-output tests

**Files:**
- Create: `tests/build-output/helpers.mjs` (`readBuilt(path: string): string`, `builtPages(): string[]` over `dist/**/*.html`), `tests/build-output/mermaid-runtime.test.mjs`, `tests/build-output/markdown.test.mjs`, `tests/build-output/whitespace.test.mjs`, `tests/build-output/external-links.test.mjs`

**Interfaces:**
- Consumes: routes from Task 4.

- [ ] **Step 1:** Port the site's four matching tests, retargeted at starter pages. Required assertions: gallery page has one `pre.mermaid` per fence; the mindmap `data-diagram` keeps its newlines and leading spaces and the escaped `&amp;`/`&lt;` (Review Focus 1–2); the MDX page's fence **and** component both produce `div.mermaid-figure`; a page with no diagrams (add `src/pages/about.astro` with prose only) ships no `pre.mermaid` and no reference to the mermaid chunk; external links carry `target="_blank"` and `rel` with `noopener`. Remove `passWithNoTests` from the build-output config.
- [ ] **Step 2:** `pnpm build && pnpm test:build-output` → PASS; `pnpm verify` → green.
- [ ] **Step 3:** Commit `test: check Mermaid markup in the built site`.

### Task 6: CI, CodeQL and Dependabot

**Files:**
- Create: `.github/workflows/ci.yml`, `.github/workflows/codeql.yml`, `.github/dependabot.yml`

- [ ] **Step 1:** `ci.yml` ports the site's `test.yml`: triggers `push: main` and `pull_request`; `permissions: contents: read`; `concurrency` cancels superseded PR runs; jobs `hygiene` (format:check, lint, check), `site` (build, test:build-output), `tests` (test), each with checkout@v7, pnpm/action-setup@v6, setup-node@v6 (node 26, pnpm cache), `pnpm install --frozen-lockfile`; final job `ci` with `needs: [hygiene, site, tests]`, `if: always()`, failing unless all three succeeded.
- [ ] **Step 2:** `codeql.yml`: `github/codeql-action` v4, language `javascript-typescript`, on PR, push to main and weekly cron.
- [ ] **Step 3:** `dependabot.yml`: ecosystems `npm` (/) and `github-actions` (/), weekly; npm groups `astro` (`astro`, `@astrojs/*`), `mermaid` (`mermaid`, `mermaid-lightbox`, `@mermaid-lint/*`, `markdownlint-cli2`), `lint` (`eslint*`, `@eslint/*`, `typescript-eslint`, `prettier*`), `test` (`vitest`, `happy-dom`).
- [ ] **Step 4:** Validate with `pnpm dlx @action-validator/cli .github/workflows/ci.yml` (and codeql.yml) → no errors. `pnpm format:check` → green.
- [ ] **Step 5:** Commit `ci: add CI, CodeQL and Dependabot`.

### Task 7: Docs and governance

**Files:**
- Create: `README.md` (replace), `docs/architecture.md`, `docs/customizing.md`, `AGENTS.md`, `CLAUDE.md` (one line: `See [AGENTS.md](AGENTS.md).`), `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md` (Contributor Covenant 2.1, contact via GitHub private reporting/maintainer profile — no email), `SECURITY.md`, `CHANGELOG.md` (Keep a Changelog, `## [0.1.0] - <merge date>`), `.github/ISSUE_TEMPLATE/bug_report.yml`, `.github/ISSUE_TEMPLATE/feature_request.yml`, `.github/ISSUE_TEMPLATE/config.yml` (blank issues off; contact link to mermaid-lint issues for linter bugs), `.github/PULL_REQUEST_TEMPLATE.md` (summary, test plan with `pnpm verify` checkbox), `.github/CODEOWNERS` (`* @jasonworden`), `.vscode/extensions.json` (mermaid-lint extension id from the mermaid-lint repo's `packages/vscode/package.json` publisher.name, `astro-build.astro-vscode`, `dbaeumer.vscode-eslint`, `esbenp.prettier-vscode`, `DavidAnson.vscode-markdownlint`)
- Modify: `package.json` (`description`, `repository`, `license`, `version: 0.1.0`)

- [ ] **Step 1:** README sections: what it is (one paragraph + a Mermaid diagram of the fence→figure→render flow), Use this template / `pnpm create astro --template jasonworden/astro-mermaid-starter`, what's included, scripts table, adding a diagram, editor setup, deploying `dist/` (Cloudflare Pages, Netlify, GitHub Pages links), relationship to mermaid-lint, license. `docs/architecture.md` explains build-time plugin, client runtime and where validation happens; `docs/customizing.md` covers palette, captions, removing lightbox, markdownlint rules, `mermaid-lint` config file.
- [ ] **Step 2:** `pnpm verify` → green (the new Markdown, including the README diagram, passes markdownlint and Prettier).
- [ ] **Step 3:** Commit `docs: add README, guides and governance files`.

### Task 8: Open the PR and finish repo setup

- [ ] **Step 1:** Push `initial-starter`, open PR to `main` titled `feat: initial Astro + Mermaid starter` (body: summary, test plan, closes nothing — #95 lives in mermaid-lint). Confirm `ci` and CodeQL pass.
- [ ] **Step 2:** After the user merges: add `required_status_checks` (`context: ci`, strict) to ruleset `29249474`; tag `v0.1.0` and create a GitHub release from the CHANGELOG entry.
- [ ] **Step 3:** Verify "Use this template" works: `gh repo create <scratch> --template jasonworden/astro-mermaid-starter --private --clone` into the scratchpad, `pnpm install && pnpm verify` → green, then ask the user before deleting the scratch repo.
- [ ] **Step 4 (needs user OK, public repo):** mermaid-lint PR replacing the starter bullet in `docs/integrations/astro.md` with a link; draft a closing comment for mermaid-lint#95.
