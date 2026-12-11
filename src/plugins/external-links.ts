import type { HastPluginDefinition } from 'satteri';

/** Whether an href points at another site: an absolute http(s) or protocol-relative URL. */
function isExternalHref(href: string): boolean {
  return /^(https?:)?\/\//i.test(href);
}

/** Open external links in a new tab, without a referrer. */
export function satteriExternalLinksPlugin(): HastPluginDefinition {
  return {
    name: 'external-links',
    element: {
      filter: ['a'],
      visit(node, ctx) {
        const href = node.properties?.href;
        if (typeof href !== 'string' || !isExternalHref(href)) return;
        ctx.setProperty(node, 'rel', ['noreferrer', 'noopener']);
        ctx.setProperty(node, 'target', '_blank');
      },
    },
  };
}
