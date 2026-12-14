import { expect, test } from '@playwright/test';
import { expectDiagramsRendered } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/docs/getting-started/');
  await expectDiagramsRendered(page);
});

test('Enlarge opens the diagram in a dialog and the close button closes it', async ({ page }) => {
  const enlarge = page.locator('button.mermaid-enlarge').first();
  await enlarge.click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('svg').first()).toBeVisible();

  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toBeHidden();
});

test('Enlarge works from the keyboard and Escape returns focus', async ({ page }) => {
  const enlarge = page.locator('button.mermaid-enlarge').first();
  // The button stays hidden until the lightbox is set up, which astro-mermaid-kit does after
  // Mermaid has drawn the diagram; focusing it earlier focuses nothing.
  await expect(enlarge).toBeVisible();
  await enlarge.focus();
  await page.keyboard.press('Enter');

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(enlarge).toBeFocused();
});

test('The source button shows and hides the highlighted source under the diagram', async ({
  page,
}) => {
  const figure = page.locator('.mermaid-figure').first();
  const toggle = figure.locator('button.mermaid-source-toggle');
  const source = figure.locator('.mermaid-source');
  await expect(source).toBeHidden();

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(source).toBeVisible();
  await expect(source.locator('pre[data-language="mermaid"]')).toBeVisible();

  await toggle.click();
  await expect(source).toBeHidden();
});
