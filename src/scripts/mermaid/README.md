# Mermaid client code

Renders the page's `pre.mermaid` diagrams in the light or dark theme, and adds the Enlarge
lightbox. `MermaidRuntime.astro` imports `theme.ts` and `interactions.ts`.

| File                 | What it does                                                                                  |
| -------------------- | --------------------------------------------------------------------------------------------- |
| `palette.ts`         | This project's diagram colors: named roles per mode, such as `text` and `note`.               |
| `palette-css.ts`     | `paletteCss()`: writes the palette as `--mermaid-*` CSS variables for page styles.            |
| `theme-variables.ts` | `themeVariables()`: maps a palette to Mermaid's theme variables, with workarounds.            |
| `theme.ts`           | Renders diagrams with Mermaid and re-renders them when `data-theme` changes.                  |
| `interactions.ts`    | Adds the mermaid-lightbox dialog behind each diagram's Enlarge button, and its source button. |

Each file has a test beside it.

## Restyling diagrams

Edit `palette.ts`. The comments in `theme-variables.ts` say where each color is used. The palette
also reaches the page CSS: `MermaidRuntime.astro` inlines `paletteCss()` at build time, so styles
around the diagrams can use `var(--mermaid-accent)` and the like instead of repeating colors. Use hex
colors: Mermaid's theming engine cannot parse `oklch()` or CSS custom properties.

## Copying to another project

Every file here except `palette.ts` and `palette.test.ts` holds no project-specific values. Copy
the folder, write that project's colors in `palette.ts`, and import `theme.ts` and
`interactions.ts` on pages with diagrams. To keep two projects in step, change the shared files in
both, and keep them byte-identical.
