# Customizing

## Diagram palette

Light and dark colors live in `src/scripts/mermaid-theme.ts` as `LIGHT_VARS` and `DARK_VARS`. They
are Mermaid `themeVariables` for the `base` theme. Use hex colors: Mermaid's theming engine cannot
parse `oklch()`. Timeline and journey diagrams use `cScale0` to `cScale11`, which `sectionScale()`
pins to one surface and label pair so sections stay legible in dark mode. Pie slices and git
branches take their colors from `seriesColours()`, one set of eight distinct hues per theme.

Diagram labels are set to medium weight (500) through Mermaid's `themeCSS` option in the same file,
not in the page stylesheet: Mermaid measures labels before the SVG reaches the page, so a page rule
would apply too late and clip them. `themeCSS` needs real selectors, because Mermaid 12 parses it as
a stylesheet.

The surrounding page styles are in `src/styles/global.css`: the `pre.mermaid` layout, the cluster
title style, the caption and the `--mermaid-lightbox-*` variables for the enlarged view. Change
those colors alongside the palette so the figure, caption and lightbox stay consistent.

`src/site.config.ts` holds the site title and description, and `src/layouts/Base.astro` is the page
shell to replace with your own layout.

## Navigation

The header links Home, then every doc in the docs collection, then About. Adding a doc adds its
link; set `order` in its frontmatter to place it (docs without one come last, by file name), and
the home page's doc list (`src/components/DocList.astro`) follows the same order. The fixed links
live in the `links` array in `src/components/SiteHeader.astro`; pass each href through
`withBase()`. A GitHub icon link ends the nav (the word "GitHub" in the narrow-screen menu); set
`repoUrl` in `src/site.config.ts` to your repository, or remove it to drop the link. The current
page's link gets `aria-current="page"` (`navCurrent()` in
`src/lib/nav.ts`). Below the `lg` breakpoint
`src/scripts/site-menu.ts` folds the links behind a hamburger menu button; without JavaScript they stay
visible as a list.

Doc pages get an "On this page" nav from the headings `render()` returns. `tocHeadings()` in
`src/lib/nav.ts` keeps `h2` and `h3`; change it to list other levels. `src/layouts/DocPage.astro`
shows the list as a sticky sidebar from `lg` up, letting the content use the full page width only
then, and as a collapsed
`<details>` above the content below that. A doc with no `h2` or `h3` gets neither, and keeps the
narrow layout.

## Captions

Captions are generated, not authored, so every diagram is described the same way. To change the
wording or markup, edit the paragraph the plugin builds in `src/plugins/mermaid.ts` and the matching
`<p class="mermaid-caption not-prose">` in `src/components/MermaidDiagram.astro`. Keep them in sync
so Markdown and component diagrams read the same, and update the tests that check the caption. The
figure and caption carry `not-prose` so the Tailwind Typography styles on Markdown pages leave them
alone; keep that class if you change the markup.

Each caption shows the diagram's exact keyword from the source as code, with descriptive words
around it inside one link: "A `kanban` board in Mermaid", "A user `journey` in Mermaid", "An
`erDiagram` in Mermaid". Inline code, in captions and prose, uses a boxy dotted outline
(`src/styles/global.css`), and code inside a link is underlined with the rest of the link.

To change a caption's words or its documentation link, or to support a new diagram type, edit
`DIAGRAM_TYPES` in `src/lib/mermaid-meta.ts`: `before` and `after` are the words around the
keyword, `label` is the spoken name used for the Enlarge button, and `article` overrides "A"/"An"
when the first letter misleads (as with "user" or `xychart`). To remove captions, delete the caption node from the plugin
and from `MermaidDiagram.astro`, and update the tests that look for `.mermaid-caption`.

## Removing the lightbox

The Enlarge button and zoomable view come from `mermaid-lightbox`. To remove them:

1. Delete `src/scripts/mermaid-interactions.ts` and its test, and remove its import from
   `src/components/MermaidRuntime.astro`.
2. Remove the `@import 'mermaid-lightbox/style.css'` line and the `--mermaid-lightbox-*` variables
   from `src/styles/global.css`.
3. Remove the button from `src/plugins/mermaid.ts` and `src/components/MermaidDiagram.astro`, and
   `enlargeButtonAttributes` from `src/lib/mermaid-meta.ts`.
4. Run `pnpm remove mermaid-lightbox`, then `pnpm verify` to find any test that still expects the
   button.

The `cursor: zoom-in` on `pre.mermaid` in `global.css` also hints at the lightbox, so drop it too.

## markdownlint rules

Everything is configured in `.markdownlint-cli2.mjs`:

- `globs` lists the files to lint: `README.md`, `docs/**/*.md`, `src/content/**/*.md`,
  `src/content/**/*.mdx`, `AGENTS.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, `SECURITY.md` and
  `.github/**/*.md`. Add a path here to cover more Markdown.
- `config` holds the markdownlint rule settings. The template turns off line length (`MD013`),
  inline HTML (`MD033`) and first-line heading (`MD041`), allows hard tabs in code blocks
  (`MD010`), and allows repeated headings in different sections (`MD024`), as the changelog needs.
- `customRules: mermaid` registers the `recommended` Mermaid rules from
  `@mermaid-lint/markdownlint`. To enable every check, including the off-by-default ones such as
  `mermaid-no-orphan-nodes` and `mermaid-format`, import the named `all` export instead:

  ```js
  import { all } from "@mermaid-lint/markdownlint";

  export default {
    customRules: [...all],
    // ...
  };
  ```

- To turn one Mermaid check off, set it to `false` under `config`, for example
  `'mermaid-no-self-loop': false`, or disable it inline with
  `<!-- markdownlint-disable mermaid-no-self-loop -->`.

markdownlint has no severity levels: a registered rule reports as an error. See the
[`@mermaid-lint/markdownlint` README](https://github.com/jasonworden/mermaid-lint/tree/main/packages/markdownlint)
for the rule list.

## mermaid-lint config file

mermaid-lint reads an optional config file from the project root, and the Prettier plugin and the
standalone CLI use it. Supported names include `.mermaidlintrc.json`, `mermaid-lint.config.js` and a
`"mermaidLint"` field in `package.json`. The template ships without one, so the defaults apply.

The most useful setting for this template is the diagram indentation, which the Prettier plugin
reads from `fmt.indent` rather than Prettier's `tabWidth`:

```json
{
  "fmt": { "indent": 2 }
}
```

Save that as `.mermaidlintrc.json`, then run `pnpm format` to reformat existing diagrams. A
JavaScript config is not executed by the Prettier plugin unless you set
`mermaidLintAllowJsConfig: true` in `prettier.config.mjs`; prefer a JSON config. The full list of
options is in the
[mermaid-lint configuration docs](https://github.com/jasonworden/mermaid-lint#configuration).

## Formatting rules

`prettier.config.mjs` sets a 100-column width, single quotes (double quotes in Markdown) and
`proseWrap: 'preserve'`, so your Markdown line breaks stay as written. `.prettierignore` excludes
build output, the lockfile and the lint fixture.
