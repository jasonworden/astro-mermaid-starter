# Demo site

This repository's own demo is live at <https://astro.mermaidlint.com>. This page is for the
template's maintainers: in a site made from the template, delete it, and see
[deploying.md](deploying.md) to set up your own deploy.

## How it deploys

The Cloudflare Pages project `astro-mermaid-starter` is connected to this repository through
[Cloudflare Pages' Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/).
On every push to `main`, Cloudflare clones the repository, runs `pnpm build` and publishes
`dist/`. Nothing in the repository configures it, and no Cloudflare token is stored in GitHub, so
sites made from the template inherit nothing.

Production follows `main`, which requires the `ci` check before a pull request can merge. Preview
deployments are different: by default, Cloudflare also builds every other branch and pull request
and publishes it at a public `*.astro-mermaid-starter.pages.dev` address, whether or not `ci`
passed.

It uses Cloudflare Pages rather than the Workers setup that [deploying.md](deploying.md) recommends
because Workers needs a committed `wrangler.jsonc`, which every site made from the template would
inherit. Pages builds from Git with no file in the repository. See
[Choosing a setup](deploying.md#choosing-a-setup).

## One-time setup

1. In the Cloudflare dashboard go to **Workers & Pages**, select **Create application**, then
   **Pages > Connect to Git**. Authorize the Cloudflare GitHub App for
   `jasonworden/astro-mermaid-starter` and select the repository.
2. Name the project `astro-mermaid-starter` and use these build settings:
   - Production branch: `main`
   - Framework preset: None
   - Build command: `pnpm build`
   - Build output directory: `dist`
   - Environment variables: `PNPM_VERSION` set to the version in `packageManager` in
     `package.json`, and `NODE_VERSION` set to the major version in `.node-version`

3. After the first build, open the project's **Custom domains** and add `astro.mermaidlint.com`.
   The `mermaidlint.com` zone is on the same Cloudflare account, so Cloudflare adds the DNS record.

To stop publishing untested previews, turn off preview deployments in the project's
**Settings > Builds**.

When `packageManager` or `.node-version` changes, update `PNPM_VERSION` or `NODE_VERSION` in the
project's **Settings > Variables and secrets** to match.
