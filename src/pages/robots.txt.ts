import type { APIRoute } from 'astro';
import { withBase } from '@/lib/url';

// Lets every crawler in and points it at the sitemap that @astrojs/sitemap builds. Crawlers only
// read robots.txt at the root of a domain, so under a `base` subpath this file is ignored.
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL(withBase('sitemap-index.xml'), site).href;
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
