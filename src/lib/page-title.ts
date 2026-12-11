import { siteConfig } from '@/site.config';

/** Goes between a page's title and the site's in `<title>`. */
const TITLE_SEPARATOR = ' · ';

/**
 * A page's `<title>`: its own title, then the site's, so a tab or a search result names the site.
 * A page titled with the site's own title, as the home page is, keeps that title alone.
 */
export function pageTitle(title: string): string {
  return title === siteConfig.title ? title : `${title}${TITLE_SEPARATOR}${siteConfig.title}`;
}
