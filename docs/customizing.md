# Customizing

## Diagram palette

Light and dark colors live in `src/scripts/mermaid/palette.ts` as `LIGHT_PALETTE` and
`DARK_PALETTE`: about 25 named roles per mode, such as `text`, `node`, `accent` and `note`, plus
`series`, eight distinct hues for pie slices, git branches and xychart plots. Edit that file to
restyle every diagram. Use hex colors: Mermaid's theming engine cannot parse `oklch()`.

The Mermaid client code is in `src/scripts/mermaid/`, split so the palette is the only file you
need to touch:

| File                 | Holds                                                                     |
| -------------------- | ------------------------------------------------------------------------- |
| `palette.ts`         | This project's colors. The only file to edit.                             |
| `theme-variables.ts` | `themeVariables()`, which maps a palette to Mermaid's `themeVariables`.   |
| `theme.ts`           | The runtime: Mermaid config, rendering and re-rendering on theme changes. |
| `interactions.ts`    | The Enlarge lightbox.                                                     |

`theme-variables.ts` documents where each role is used and works around Mermaid 12's
`base` theme, which fixes some colors to light values whatever `darkMode` says (Gantt done and
critical tasks, notes) and derives others wrongly on a dark page (ER rows, git branches, timeline
sections). The other files hold no project colors, so you can copy the folder into another project
and give it its own palette; the folder's `README.md` says how.

Diagram labels are set to medium weight (500) through Mermaid's `themeCSS` option in the same file,
not in the page stylesheet: Mermaid measures labels before the SVG reaches the page, so a page rule
would apply too late and clip them. `themeCSS` needs real selectors, because Mermaid 12 parses it as
a stylesheet.

The surrounding page styles are in `src/styles/global.css`: the `pre.mermaid` layout, the cluster
title style, the caption and the `--mermaid-lightbox-*` variables for the enlarged view. They take
their colors from the palette: `MermaidRuntime.astro` writes each role out as a `--mermaid-*` CSS
variable for both themes at build time (`--mermaid-accent`, `--mermaid-line`, `--mermaid-series-0`
and so on), so editing the palette restyles them too. Keep the palette's `page` colors equal to the
page background in `src/layouts/Base.astro`.

`src/site.config.ts` holds the site title, description and address (`url`), and
`src/layouts/Base.astro` is the page shell to replace with your own layout.

## Home page hero

The top of the home page (the large heading with the wavy underline, the buttons and the drawing
beside them) is a hero for this template's demo site. It lives in `src/components/home-hero/` and
fills the `hero` slot of `DocPage`, which stands in for the plain heading and description. To
remove it, delete that folder and the two `HomeHero` lines in `src/pages/index.astro`; the home page
then opens with the `heading` and `description` it passes to `DocPage`, like every other page. To
keep it, change the heading, the links and the drawing in `HomeHero.astro`.

## Home page demo

The home page's "Try it" section is a demo of this template, not something your site needs. It
lives in `src/components/home-demo/`: `HomeDemo.astro` (markup, styles and script), `examples.ts`
(the three diagrams to try, and a file with one broken line and the lint finding for it) and a test
that runs the linter over them. To remove it, delete that folder and
`tests/e2e/home-demo.spec.ts`, then take the `HomeDemo` import and the "Try it" section out of
`src/pages/index.astro`.

## Share images

When a page's link is pasted into a chat app or a social site, the preview shows a share image (an
Open Graph card): the site's wordmark over the page's title and description, with a stripe in the
logo's colors along the bottom. The
build makes one PNG per doc (`og/docs/<id>.png`) and one site-wide card (`og/default.png`) for the
home, About and 404 pages, from `src/pages/og/[...key].png.ts`. `Base.astro` links the page's image
in its `og:image` tag; pass `ogImage={ogImagePath('…')}` to `Base` or `DocPage` to use another one.

Set `url` in `src/site.config.ts` to your site's address before you deploy. Astro's `site` comes
from it, and chat apps only load a share image from an absolute URL, so a wrong `url` gives every
link a broken preview. The card's layout and colors are in `src/lib/og-image.ts`; the text uses the
Nunito font from `@fontsource/nunito`, since the card is drawn at build time with no system fonts.
Chat apps cache previews, so a changed card can take a while to show for a link already shared.

## Search engines

`src/layouts/Base.astro` gives every page the basics search engines look for:

- A `<title>` of the page's title, a middle dot and the site's `title` ("Getting started · Astro
  Mermaid Starter"). The home page passes the site's title, so it keeps that alone. `og:title` stays
  the bare page title. `pageTitle()` in `src/lib/page-title.ts` holds the separator.
- An absolute canonical link and a matching `og:url`, built from the page's path and Astro's `site`.
- A meta description. Keep each between 70 and 160 characters, so search results show it whole;
  the build-output tests fail outside that range.
- `<meta name="robots" content="noindex, follow">` on the 404 page, which passes `noindex` to
  `Base`. Pass it on any page you want kept out of search results; it also drops the canonical link.

`@astrojs/sitemap` writes `sitemap-index.xml` and `sitemap-0.xml` with every page but the 404 page,
and `src/pages/robots.txt.ts` serves a `robots.txt` that allows every crawler and names the sitemap.
A page you mark `noindex` is still in the sitemap until you add a `filter` to `sitemap()` in
`astro.config.ts`.

All of these are absolute URLs on the `url` in `src/site.config.ts`, so set it to your real domain
before you deploy: with the template's address, search engines would treat your pages as copies of
the demo site's. Change the matching `exclude` entry in `lychee.toml` too, so the link check
doesn't test your deployed site for pages that aren't live yet. Crawlers read `robots.txt` only at the root of a domain, so a site served under a
`base` subpath needs the domain's own `robots.txt` to name its sitemap.

## Logo and favicon

The header shows `src/components/SiteLogo.astro`, a wordmark that spells "Astro Mermaid Starter"
with each initial drawn as a small diagram. The drawing is in `src/lib/logo.ts`, which the share
images use too. It does not follow `title` in `src/site.config.ts`, so replace it for your own
site: put your logo in that component, or swap `<SiteLogo />` in `src/components/SiteHeader.astro`
for `{siteConfig.title}` to show the title as plain text. Then change `wordmark()` in
`src/lib/og-image.ts` to match, so share images don't keep the template's logo. The
logo's colors are the `--logo-*` variables at the top of the component's styles, one set per theme.
The rest of each word is live text in the system's rounded font where there is one, so nothing is
downloaded.

The favicon is `public/favicon.svg`, linked from `src/layouts/Base.astro`. Replace the file to
change it.

## Navigation

The header links Home, then every doc in the docs collection; About is linked from the footer.
Adding a doc adds its link; set `order` in its frontmatter to place it (docs without one come last,
by file name), and the home page's doc list (`src/components/DocList.astro`) follows the same order.
The fixed links live in the `links` array in `src/components/SiteHeader.astro`; pass each href
through `withBase()`. A GitHub icon link ends the nav (the word "GitHub" in the narrow-screen menu);
set `repoUrl` in `src/site.config.ts` to your repository, or remove it to drop the link. The current
page's link gets `aria-current="page"` (`navCurrent()` in `src/lib/nav.ts`). Below the `lg`
breakpoint `src/scripts/site-menu.ts` folds the links behind a hamburger menu button; without
JavaScript they stay visible as a list.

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

The Enlarge button, the source button and the zoomable view come from `mermaid-lightbox`. To keep
the lightbox but drop the source button, pass `source: false` to `enhanceMermaid()` in
`interactions.ts` and remove the `div.mermaid-source` from the plugin and the component. To remove
the lightbox:

1. Delete `src/scripts/mermaid/interactions.ts` and its test, and remove its import from
   `src/components/MermaidRuntime.astro`.
2. Remove the `@import 'mermaid-lightbox/style.css'` line and the `--mermaid-lightbox-*` variables
   from `src/styles/global.css`.
3. Remove the button and the `div.mermaid-source` from `src/plugins/mermaid.ts` and
   `src/components/MermaidDiagram.astro`, the `.mermaid-source` rules from `global.css`, and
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
