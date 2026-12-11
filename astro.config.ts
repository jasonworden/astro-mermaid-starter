import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwind from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { satteriExternalLinksPlugin } from './src/plugins/external-links';
import { satteriMermaidPlugin } from './src/plugins/mermaid';
import { siteConfig } from './src/site.config';

// https://astro.build/config
export default defineConfig({
  site: siteConfig.url,
  // Astro 7 defaults to 'jsx', which removes whitespace at line breaks. That joins words in
  // .astro prose and flattens Mermaid source, so keep the lossless behavior.
  compressHTML: true,
  // The sitemap lists every page but the 404 page, from `site`; src/pages/robots.txt.ts links it.
  integrations: [mdx(), sitemap()],
  markdown: {
    processor: satteri({
      mdastPlugins: [satteriMermaidPlugin()],
      hastPlugins: [satteriExternalLinksPlugin()],
    }),
  },
  vite: {
    plugins: [tailwind()],
  },
});
