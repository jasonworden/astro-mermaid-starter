import { expect, test } from '@playwright/test';

// Below Tailwind's `lg` breakpoint (1024px) the site nav folds behind a menu button and
// "On this page" moves into a <details> above the content.
test.use({ viewport: { width: 390, height: 844 } });

test('the menu button opens and closes the site nav', async ({ page }) => {
  await page.goto('/docs/getting-started/');
  const nav = page.getByRole('navigation', { name: 'Site' });
  const menu = page.getByRole('button', { name: 'Menu' });

  await expect(nav).toBeHidden();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');

  await menu.click();
  await expect(nav).toBeVisible();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(nav.getByRole('link', { name: 'MDX components' })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(nav).toBeHidden();
  await expect(menu).toBeFocused();
});

test('"On this page" links jump to their headings', async ({ page }) => {
  await page.goto('/docs/getting-started/');
  await page.locator('summary', { hasText: 'On this page' }).click();

  const toc = page.getByRole('navigation', { name: 'On this page' });
  const link = toc.getByRole('link').last();
  const hash = await link.getAttribute('href');
  expect(hash).toMatch(/^#./);

  await link.click();
  await expect(page).toHaveURL(new RegExp(`${hash}$`));
  await expect(page.locator(`[id="${hash?.slice(1)}"]`)).toBeInViewport();
});
