# Demo site

This repository's own demo is live at <https://astro.mermaidlint.com>. It is for maintainers. To
deploy a site made from the template, see [Deploying](../README.md#deploying) in the README
instead.

## How it deploys

The Cloudflare Pages project `astro-mermaid-starter` is connected to this repository through
Cloudflare's Git integration. On every push to `main`, Cloudflare clones the repository, runs
`pnpm build` and publishes `dist/`. Nothing in the repository configures it, and no Cloudflare token
is stored in GitHub, so sites made from the template inherit nothing.

`main` only takes pull requests that pass the `ci` check, so the demo only builds commits that
passed it.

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

Preview deployments for other branches and pull requests are optional: turn them off in the
project's **Settings > Builds** if they are not wanted.

When `packageManager` or `.node-version` changes, update `PNPM_VERSION` or `NODE_VERSION` in the
project's **Settings > Variables and secrets** to match.
