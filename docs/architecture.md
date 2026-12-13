# Architecture

A diagram goes through four stages: authoring and validation, a build-time transform, client-side
rendering and the zoomable view. The server never runs Mermaid. The build emits the diagram source
as HTML, and the browser draws it.

```mermaid
flowchart TB
    subgraph Authoring
        Fence["mermaid fence in .md or .mdx"] --> Gate["pnpm lint:markdown and pnpm format:check"]
    end
    subgraph Build ["Build (astro build)"]
        Plugin["satteriMermaidPlugin"] --> Figure["div.mermaid-figure with pre.mermaid and Enlarge button"]
        Plugin --> Caption["p.mermaid-caption"]
    end
    subgraph Browser
        Runtime["MermaidRuntime scripts"] --> Svg["Mermaid replaces the pre contents with SVG"]
        Svg --> Lightbox["mermaid-lightbox opens the Enlarge view"]
    end
    Gate --> Plugin
    Figure --> Runtime
```

## Build-time plugin

`astro.config.ts` sets Astro's Markdown processor to `@astrojs/markdown-satteri` and registers two
plugins:

- `satteriMermaidPlugin` (`src/plugins/mermaid.ts`) visits every code block whose language is
  `mermaid` and replaces it with:
  - a `div.mermaid-figure` holding `pre.mermaid`, an Enlarge `button` and a hidden
    `div.mermaid-source` with the same source as a `mermaid` code block, which Shiki highlights, and
  - a `p.mermaid-caption` after it, such as "A flowchart in Mermaid", with links to the Mermaid
    docs for the diagram type and to the Mermaid intro.

  Shiki's own Mermaid grammar has no rule for some diagram types, such as `timeline` and `kanban`,
  and leaves their source one color. `src/lib/mermaid-grammar.mjs` is that grammar plus a rule for
  `timeline` and a looser one for any type without a rule of its own. `astro.config.ts` registers
  it as `mermaid` in `markdown.shikiConfig.langs`, and `MermaidDiagram.astro` passes it to `<Code>`.

  Both carry `not-prose`, so the Tailwind Typography `prose` styles on Markdown pages
  (`src/layouts/DocPage.astro`) leave the diagram and caption alone.

- `satteriExternalLinksPlugin` (`src/plugins/external-links.ts`) adds `target="_blank"` and
  `rel="noreferrer noopener"` to links that point at other sites, including the caption links.

Because the figure is built from Sätteri nodes instead of an HTML string, Sätteri escapes the
diagram source. The source goes into a leaf node with a `value`, which keeps its indentation, and
indentation is syntax in diagrams such as mindmaps. The same source is copied into the `pre`'s
`data-diagram` attribute so the client can re-render it later.

The `pre.mermaid` form also keeps code highlighters from touching the source. The caption label and
documentation link come from `src/lib/mermaid-meta.ts`, which maps a diagram's first keyword
(`flowchart`, `sequenceDiagram`, `mindmap` and so on) to a label and a page on mermaid.js.org. An
unrecognized keyword gets the label "diagram" and a link to the syntax reference.

`src/components/MermaidDiagram.astro` emits the same markup for `.astro` and MDX pages, using the
same `mermaid-meta.ts` helpers, so both paths produce identical figures and captions. Use it when
the diagram source comes from code. MDX pages also accept plain fences.

Astro 7's default `compressHTML` setting removes whitespace at line breaks, which flattens diagram
source and joins words in prose. `astro.config.ts` sets `compressHTML: true` to keep the lossless
behavior, and the build-output tests check that diagram source survives.

## Client runtime

`src/layouts/Base.astro` includes `MermaidRuntime.astro` on every page. It loads two scripts:

- `src/scripts/mermaid/theme.ts` renders all `pre.mermaid` elements with Mermaid, using theme
  variables that `theme-variables.ts` builds from the colors in `palette.ts`. It
  watches `data-theme` on `<html>` with a
  `MutationObserver`, and when the mode changes it restores each diagram's source from
  `data-diagram` and renders again, so a theme change never needs a reload. Renders run one at
  a time, and a request that arrives mid-render is applied afterwards. The `mermaid` package is
  imported only when the page has a diagram.
- `src/scripts/mermaid/interactions.ts` enables mermaid-lightbox on `pre.mermaid`. The Enlarge
  button is already in the markup, and the library's stylesheet hides it until Mermaid has drawn the
  diagram. The library adds a `</>` button beside Enlarge that shows and hides the figure's
  `div.mermaid-source`. The library is also imported only on pages with a diagram.

The theme itself comes from `ThemeProvider.astro`, which sets `data-theme` on `<html>` before first
paint from `localStorage` or `prefers-color-scheme`, and again when the OS theme changes or the page
is restored from the back/forward cache. `ThemeToggle.astro` and `src/scripts/theme-toggle.ts`
dispatch a `theme-change` event; `ThemeProvider` sets `data-theme` and saves the choice, and the
lightbox closes, because its copy keeps the previous theme's colors. Because diagrams and the
toggle's `aria-checked` follow the `data-theme` attribute rather than the event, they update for
every one of those changes, and a toggle click renders once.

The mermaid initialization pins `layout: 'dagre'` and `look: 'classic'` and sets flowchart sizing
values. Mermaid 12 changed those defaults, and the template's palette and spacing were tuned for
the previous ones.

## Where validation happens

Nothing in the Astro build validates diagram syntax. A bad diagram reaches the browser, where
Mermaid fails to render it and the source stays visible. The checks run earlier:

| Check                    | Where                                                 | What it catches                                                                              |
| ------------------------ | ----------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `pnpm lint:markdown`     | `markdownlint-cli2` with `@mermaid-lint/markdownlint` | Mermaid syntax errors, with line and column, in `.md` and `.mdx` fences.                     |
| `pnpm format:check`      | Prettier with `@mermaid-lint/prettier-plugin`         | Diagram source that is not laid out in mermaid-lint's format.                                |
| `pnpm test`              | Vitest and happy-dom                                  | The Markdown plugin, the caption helper, the theme render, theme toggle and lightbox hookup. |
| `pnpm test:build-output` | Vitest against `dist/`                                | Figure markup, runtime scripts, external links, and preserved diagram source.                |
| `pnpm test:e2e`          | Playwright, Chromium, against `astro preview`         | Diagrams that fail to render, console errors, the theme switch, Enlarge, the menu and TOC.   |

`tests/lint/markdownlint.test.mjs` proves the gate works: it lints a deliberately broken diagram in
`tests/lint/fixtures/` and expects a `mermaid-syntax` failure. The unit tests mock Mermaid and the
build-output tests read HTML before any script runs, so `tests/e2e/` checks the client side in a
real browser: every diagram on every docs page becomes an SVG, the toggle re-renders it in the dark
palette, and Enlarge and the narrow-screen menu work. It is a Chromium-only smoke test; the
lightbox is tested across browsers in mermaid-lightbox.

`pnpm verify` runs all of these, and CI runs them as parallel jobs (hygiene, site, tests and e2e, plus compat on older Node)
behind a single required `ci` check.
