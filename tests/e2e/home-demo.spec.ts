import { expect, test } from '@playwright/test';
import { expectDiagramsRendered } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expectDiagramsRendered(page);
});

test('the buttons above the figure press the real controls', async ({ page }) => {
  const demo = page.locator('.home-demo');
  const panel = demo.locator('[data-panel="flowchart"]');

  await demo.getByRole('button', { name: 'View source' }).click();
  await expect(panel.locator('.mermaid-source')).toBeVisible();

  const theme = await page.locator('html').getAttribute('data-theme');
  await demo.getByRole('button', { name: 'Switch theme' }).click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', theme ?? '');
  await expectDiagramsRendered(page);

  await demo.getByRole('button', { name: /^Enlarge Opens/ }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('svg').first()).toBeVisible();
});

test('a tab brings its diagram into view, and Enlarge then opens that one', async ({ page }) => {
  const demo = page.locator('.home-demo');
  await demo.locator('[data-tab="sequence"]').click();

  await expect(demo.locator('[data-panel]:not([inert])')).toHaveCount(1);
  await expect(demo.locator('[data-panel="sequence"]')).not.toHaveAttribute('inert');

  await demo.getByRole('button', { name: /^Enlarge Opens/ }).click();
  await expect(page.getByRole('dialog').getByText('Pre-commit hook').first()).toBeVisible();
});

test('the broken file sits beside its lint finding', async ({ page }) => {
  const demo = page.locator('.home-demo');
  await expect(demo.locator('.line.bad')).toContainText('Lint ->|broken|');
  await expect(demo.getByText('docs/publishing.md:7:8')).toBeVisible();
});
