---
title: Diagram gallery
description: One example of each common Mermaid diagram type, all validated by the lint step.
---

Each diagram below is a plain fenced code block. They all pass `pnpm lint:markdown`.

## Flowchart

```mermaid
flowchart TD
    Start([Start]) --> Check{Valid?}
    Check -->|Yes| Done([Publish])
    Check -->|No| Fix[Fix the diagram]
    Fix --> Check
```

## Sequence diagram

```mermaid
sequenceDiagram
    participant Author
    participant Linter
    participant Site
    Author->>Linter: Run lint
    Linter-->>Author: Report syntax errors
    Author->>Site: Build and publish
```

## Class diagram

```mermaid
classDiagram
    class Page {
        +String title
        +String description
        +render()
    }
    class Diagram {
        +String source
    }
    Page "1" --> "*" Diagram : contains
```

## State diagram

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Review
    Review --> Draft : Changes requested
    Review --> Published : Approved
    Published --> [*]
```

## Entity relationship diagram

```mermaid
erDiagram
    AUTHOR ||--o{ PAGE : writes
    PAGE ||--o{ DIAGRAM : contains
    AUTHOR {
        string name
    }
    PAGE {
        string title
        string description
    }
```

## Gantt chart

```mermaid
gantt
  title Documentation release
  dateFormat YYYY-MM-DD
  axisFormat %b %d
  section Writing
    Draft pages   :a1, 2026-01-05, 5d
    Add diagrams  :a2, after a1, 3d
  section Release
    Lint and build :a3, after a2, 2d
    Publish        :after a3, 1d
```

## Mindmap

Indentation is syntax in a mindmap, and labels in quotes can contain characters such as `&` and
`<`.

```mermaid
mindmap
  root((Docs))
    Authoring
      Markdown
      "MDX & components"
    Checks
      "Lint < build"
      Tests
```
