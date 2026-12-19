import { expect, test } from '@playwright/test';
import { roseTeal } from '@merfolk-js/astro-mermaid-kit/palettes';
import { collectErrors, DIAGRAM_PAGES, expectDiagramsRendered } from './helpers';

// The site's palette is the kit's rose-teal preset; only its dark `page` is set in astro.config.ts.
const { light: LIGHT_PALETTE, dark: DARK_PALETTE } = roseTeal;

for (const path of DIAGRAM_PAGES) {
  test(`${path} renders every diagram without errors`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(path);
    await expectDiagramsRendered(page);
    expect(errors).toEqual([]);
  });
}

test('the theme toggle re-renders diagrams with the dark palette', async ({ page }) => {
  await page.goto('/docs/getting-started/');
  await expectDiagramsRendered(page);

  // Mermaid 13 writes the theme's colours into the SVG's own style attribute, as the fallback
  // values of its CSS variables.
  const diagram = page.locator('pre.mermaid > svg').first();
  await expect(diagram).toHaveAttribute('style', new RegExp(LIGHT_PALETTE.node));

  await page.getByRole('switch', { name: 'Dark Theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(diagram).toHaveAttribute('style', new RegExp(DARK_PALETTE.node));
  await expect(diagram).not.toHaveAttribute('style', new RegExp(LIGHT_PALETTE.node));
  await expectDiagramsRendered(page);

  // The choice is saved, so the next page opens dark too.
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('pre.mermaid > svg').first()).toHaveAttribute(
    'style',
    new RegExp(DARK_PALETTE.node),
  );
});

test('the About diagram draws its icons, with no placeholder', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/about/');
  await expectDiagramsRendered(page);
  const diagram = page.locator('pre.mermaid > svg').first();
  // One scaled group per icon node, each holding a different icon. A missing icon would repeat
  // Mermaid's placeholder.
  const icons = diagram.locator('g.node g[transform^="scale"]');
  await expect(icons).toHaveCount(7);
  const shapes = await icons.evaluateAll((groups) => groups.map((group) => group.innerHTML));
  expect(new Set(shapes).size).toBe(7);
  expect(errors).toEqual([]);
});
