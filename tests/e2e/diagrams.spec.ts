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

  // Mermaid writes the theme's colours into a <style> inside each SVG.
  const diagramStyle = page.locator('pre.mermaid > svg > style').first();
  await expect(diagramStyle).toContainText(LIGHT_PALETTE.text);

  await page.getByRole('switch', { name: 'Dark Theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(diagramStyle).toContainText(DARK_PALETTE.text);
  await expect(diagramStyle).not.toContainText(LIGHT_PALETTE.text);
  await expectDiagramsRendered(page);

  // The choice is saved, so the next page opens dark too.
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('pre.mermaid > svg > style').first()).toContainText(DARK_PALETTE.text);
});

test('the About diagram draws its icons, with no placeholder', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/about/');
  await expectDiagramsRendered(page);
  const diagram = page.locator('pre.mermaid > svg').first();
  // One <svg> per icon node, each a different icon.
  await expect(diagram.locator('svg')).toHaveCount(7);
  // Mermaid draws a missing icon as a blue box with "?".
  await expect(diagram.locator('rect[style*="#087ebf"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
