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
  await enlarge.focus();
  await page.keyboard.press('Enter');

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(enlarge).toBeFocused();
});
