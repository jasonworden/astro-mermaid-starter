import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import tailwind from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { satteriExternalLinksPlugin } from './src/plugins/external-links';
import { satteriMermaidPlugin } from './src/plugins/mermaid';

// https://astro.build/config
export default defineConfig({
  // Astro 7 defaults to 'jsx', which removes whitespace at line breaks. That joins words in
  // .astro prose and flattens Mermaid source, so keep the lossless behavior.
  compressHTML: true,
  integrations: [mdx()],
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
