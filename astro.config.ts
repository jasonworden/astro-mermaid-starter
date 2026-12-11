import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import tailwind from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Astro 7 defaults to 'jsx', which removes whitespace at line breaks. That joins words in
  // .astro prose and flattens Mermaid source, so keep the lossless behavior.
  compressHTML: true,
  integrations: [mdx()],
  markdown: {
    // Task 2 registers the Mermaid plugin and friends here.
    processor: satteri({
      mdastPlugins: [],
      hastPlugins: [],
    }),
  },
  vite: {
    plugins: [tailwind()],
  },
});
