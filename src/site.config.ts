export interface SiteConfig {
  title: string;
  description: string;
  /** Source repository, linked with a GitHub icon at the end of the header nav. Omit to drop it. */
  repoUrl?: string;
}

export const siteConfig: SiteConfig = {
  title: 'Astro Mermaid Starter',
  description:
    'An Astro starter for Mermaid-heavy content sites with linted diagrams and zoomable rendering.',
  repoUrl: 'https://github.com/jasonworden/astro-mermaid-starter',
};
