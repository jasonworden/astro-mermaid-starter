import { expect, test } from '@playwright/test';
import { DARK_PALETTE, LIGHT_PALETTE } from '../../src/scripts/mermaid/palette';
import { collectErrors, DIAGRAM_PAGES, expectDiagramsRendered } from './helpers';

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
