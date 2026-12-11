---
title: Getting started
description: Write a Mermaid diagram in Markdown and see how this template renders and lints it.
order: 1
---

This template renders Mermaid diagrams written as fenced code blocks. Add a block with the
`mermaid` language to any Markdown page under `src/content/docs/`:

````markdown
```mermaid
flowchart LR
    Write --> Lint --> Build --> Publish
```
````

## What happens to a diagram

At build time the fence becomes a figure with the diagram source and an enlarge button. In the
browser, Mermaid renders the source into SVG, follows the light or dark theme, and opens a zoomable
view when you select the enlarge button.

```mermaid
flowchart LR
    Source[Markdown fence] --> Figure[Figure markup at build time]
    Figure --> Render[Mermaid renders SVG in the browser]
    Render --> Zoom[Zoomable lightbox]
```

## Catch mistakes early

`pnpm lint:markdown` validates every Mermaid block in your content. A diagram with a syntax error
fails the lint step instead of showing a broken figure to readers.

## Next steps

- Browse the [diagram gallery](../diagram-gallery/) for one example of each supported type.
- See [MDX components](../mdx-components/) to render a diagram from a component.
