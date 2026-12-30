import { expect, test } from '@playwright/test';

test('mobile layout stacks cleanly with working Instructions/Activity switch', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const overflowHome = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1
  );
  expect(overflowHome).toBe(false);

  await page.goto('/labs/lab-01');
  await page.getByRole('button', { name: 'Instructions' }).click();
  await expect(page.getByText(/What you will learn/i)).toBeVisible();
  await page.getByRole('button', { name: /Lab Activity/i }).click();
  await expect(page.getByTestId('open-file-secret.txt')).toBeVisible();

  const overflowLab = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1
  );
  expect(overflowLab).toBe(false);
});
