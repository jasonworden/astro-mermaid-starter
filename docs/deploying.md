# Deploying

`pnpm build` writes a plain static site to `dist/`, so any static host can serve it. The template
ships no deploy workflow or host config, so you add the files for the host you pick. This page
covers Cloudflare and GitHub Pages; for other hosts see Astro's
[deploy guides](https://docs.astro.build/en/guides/deploy/).

Both hosts need the same two things from your project:

- **Node 26.** The template requires it, and `.node-version` pins it. Most build images default to
  an older Node, so check that yours reads `.node-version` or set the version yourself.
- **pnpm 10.** `package.json` names the exact version in `packageManager`, and `pnpm-lock.yaml`
  must be committed.

## Cloudflare

Cloudflare recommends Workers with static assets for new projects, rather than Pages. A static
Astro site needs no adapter.

1. Add Wrangler as a dev dependency:

   ```bash
   pnpm add -D wrangler
   ```

2. Add `wrangler.jsonc` at the repository root. Set `name` to your project and
   `compatibility_date` to the day you first deploy:

   ```jsonc
   {
     "name": "my-site",
     "compatibility_date": "2026-12-10",
     "assets": {
       "directory": "./dist",
       "not_found_handling": "404-page",
     },
   }
   ```

   `not_found_handling` serves `dist/404.html` for unknown paths when your site has a
   `src/pages/404.astro`; leave it out otherwise.

3. Try it locally, then deploy from your machine:

   ```bash
   pnpm build && pnpm exec wrangler dev
   ```

   ```bash
   pnpm build && pnpm exec wrangler deploy
   ```

To deploy on every push instead, connect the repository with Workers Builds: in the Cloudflare
dashboard go to **Compute > Workers & Pages**, select **Create application**, then
**Import a repository**. Set the **Build command** to `pnpm build` and the **Deploy command** to
`pnpm exec wrangler deploy`. The output directory comes from `assets.directory` in
`wrangler.jsonc`.

The Workers Builds image reads `.node-version`, so it builds with Node 26, and it takes the pnpm
version from `packageManager`. To pin Node another way, set a `NODE_VERSION` build variable.

The site is served from the root of its `workers.dev` address or your custom domain, so leave
`base` unset. Set Astro's [`site`](https://docs.astro.build/en/reference/configuration-reference/#site)
to the final URL if you add anything that needs absolute URLs, such as a sitemap or canonical links.

## GitHub Pages

GitHub Pages builds the site with GitHub Actions and Astro's
[`withastro/action`](https://github.com/withastro/action).

1. Set `site`, and `base` if needed, in `astro.config.ts` for the address you will serve from:

   | Where the site lives                               | `site`                       | `base`      |
   | -------------------------------------------------- | ---------------------------- | ----------- |
   | Project site, `https://<user>.github.io/<repo>/`   | `'https://<user>.github.io'` | `'/<repo>'` |
   | User or organization site, repo `<user>.github.io` | `'https://<user>.github.io'` | leave unset |
   | Custom domain, such as `https://docs.example.com`  | `'https://docs.example.com'` | leave unset |

   For a project site:

   ```ts
   export default defineConfig({
     site: "https://<user>.github.io",
     base: "/<repo>",
     // ...the rest of the existing config
   });
   ```

   Internal links honor `base`: pages build them with `withBase()` from `src/lib/url.ts`, and
   Markdown content uses relative links. Use `withBase()` for any link you add in a page or
   component, too. The template's tests only build with the default base, so check a base-path
   build yourself with `pnpm build && pnpm preview`, which serves it under the base.

   For a custom domain, also add `public/CNAME` containing the domain, such as
   `docs.example.com`, and point your DNS at GitHub Pages.

2. Add `.github/workflows/deploy.yml`:

   ```yaml
   name: Deploy to GitHub Pages

   on:
     push:
       branches: [main]
     workflow_dispatch:

   permissions:
     contents: read
     pages: write
     id-token: write

   concurrency:
     group: pages
     cancel-in-progress: false

   jobs:
     build:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v7
         - uses: withastro/action@v6
           with:
             node-version: 26
             package-manager: pnpm@10

     deploy:
       needs: build
       runs-on: ubuntu-latest
       environment:
         name: github-pages
         url: ${{ steps.deployment.outputs.page_url }}
       steps:
         - id: deployment
           uses: actions/deploy-pages@v5
   ```

   `withastro/action` defaults to Node 24 and the latest pnpm, so the workflow sets both.

3. In the repository on GitHub, open **Settings > Pages** and set **Source** to
   **GitHub Actions**.

Push to `main`, or run the workflow from the **Actions** tab, and the site appears at the address
from step 1. The deploy does not wait for the template's `ci` workflow, so require the `ci` check
on `main` to keep failing changes from being published.
