# astro-mermaid-starter — design

Date: 2026-12-10 · Tracks jasonworden/mermaid-lint#95 (issue text is outdated; this doc supersedes it)

## Intent

A public GitHub template that shows the recommended Astro setup for Mermaid-heavy
content sites, mirroring what jasonworden.github.io does today (main @ e9cdb11).
The mermaid-lint Astro guide links to it as the concrete, copyable example.

## Goals

- Mirror the site's Mermaid rendering and hygiene tooling in a small, generic project.
- One `pnpm verify` gate; CI runs the same checks.
- Solid open-source docs, governance and repo settings so it is safe to use as a template.

## Non-goals / anti-goals

- Not a fork of the site: no personal content, no astro-cactus theme, no search,
  OG images, RSS, webmentions, analytics or Cloudflare deploy.
- No Playwright (the site doesn't use it; build-output Vitest tests cover rendered HTML).
- Not a published npm package or Astro integration (separate future idea).

## Approaches

1. **Fresh minimal Astro 7 project + port the site's Mermaid pipeline and tooling** (picked).
2. Fork the site and strip it down: drags in theme/licensing and personal history.
3. Stock create-astro + lint config only: doesn't show how diagrams render.

## What's in it

**Stack (matches site):** Astro 7.5, Node 26 (`.node-version`, `engines`), pnpm 10
(`packageManager`), TypeScript, MDX, Tailwind 4 (light styling only).

**Mermaid rendering (ported from the site):**
- `@astrojs/markdown-satteri` processor with `satteriMermaidPlugin` → `<pre class="mermaid" data-diagram>` + generated caption.
- `src/lib/mermaid-meta.ts`, `MermaidRuntime.astro`, `MermaidDiagram.astro` (component use in `.astro`/MDX).
- Theme-aware re-render (light/dark toggle) and `mermaid-lightbox` Enlarge button.
- Sample content: a few Markdown/MDX pages covering flowchart, sequence, class, state, mindmap, etc.

**Hygiene:**
- Prettier (+ `prettier-plugin-astro`, `@mermaid-lint/prettier-plugin`), same options as the site.
- ESLint flat config (js, typescript-eslint, eslint-plugin-astro, eslint-config-prettier).
- `markdownlint-cli2` + `@mermaid-lint/markdownlint` with the site's rule config.
- `astro check`.
- Vitest: src unit tests (happy-dom) for the plugin/theme/interactions, and build-output tests
  (Mermaid runtime present, markdown, whitespace preserved in diagram source).
- Scripts: `dev`, `build`, `check`, `format(:check)`, `lint(:code|:markdown)`, `test`, `test:build-output`, `verify`.
- Husky pre-commit running a fast subset (format check + lint-staged equivalent).

**CI (`.github/workflows/`):** (the required `ci` check is added to the ruleset once this workflow exists on main)
- `ci.yml`: the site's three parallel jobs (hygiene / build + build-output / tests) on Node 26 with pnpm cache,
  plus a final `ci` job that needs all three — the single required status check.
- `codeql.yml`: JS/TS analysis on PRs and weekly.
- `dependabot.yml`: npm + github-actions, weekly, grouped (astro, mermaid/mermaid-lint, lint tooling, actions).
- Actions pinned to major tags; any step with secrets would be SHA-pinned (none in the template).

**Docs:**
- `README.md`: what it is, "Use this template" quickstart, what's included, `pnpm verify`, editor setup,
  how to add a diagram, deploy notes (static `dist/` → any host; links for Cloudflare Pages, Netlify, GitHub Pages), links to mermaid-lint.
- `docs/architecture.md`: how a ```mermaid fence becomes a rendered diagram, and where validation happens.
- `docs/customizing.md`: theming, captions, turning off lightbox, adding lint rules.
- `AGENTS.md` (+ `CLAUDE.md` pointing to it): commands, conventions, "run `pnpm verify` before PR".
- `.vscode/extensions.json`: mermaid-lint, Astro, ESLint, Prettier, markdownlint.

**Governance:**
- `LICENSE` (MIT), `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md` (Contributor Covenant 2.1),
  `SECURITY.md` (GitHub private vulnerability reporting), `CHANGELOG.md` (Keep a Changelog) + semver tags.
- `.github/ISSUE_TEMPLATE/` (bug, feature, config.yml), `PULL_REQUEST_TEMPLATE.md`, `CODEOWNERS` (`* @jasonworden`).
- `.editorconfig`, `.gitattributes`, `.npmrc`, `.gitignore`.

**Repo settings:** public, template repo, topics, wiki off, squash-merge only, delete branch on merge,
private vulnerability reporting + Dependabot alerts/security updates on, default-branch ruleset like
mermaid-lint (no deletion, no force push, PR required with 0 approvals, required check `ci`, squash only).

## Follow-ups (need separate OK — public repos)

- mermaid-lint: link the starter from `docs/integrations/astro.md` (replace the "Future follow-up" bullet).
- Close mermaid-lint#95 with a comment linking the repo.

## Left to the builder

Exact sample content, Tailwind styling, which site unit tests port 1:1 vs. are trimmed to the starter's scope.
