import fs from 'node:fs';
import path from 'node:path';
import { test } from '@playwright/test';

const DOCS_SHOTS = path.resolve(process.cwd(), 'docs/assets/screenshots');
const PUB_SHOTS = path.resolve(process.cwd(), 'public/screenshots');

async function saveShot(page: import('@playwright/test').Page, name: string, fullPage = false) {
  fs.mkdirSync(DOCS_SHOTS, { recursive: true });
  fs.mkdirSync(PUB_SHOTS, { recursive: true });
  const target = path.join(DOCS_SHOTS, name);
  await page.screenshot({ path: target, fullPage });
  fs.copyFileSync(target, path.join(PUB_SHOTS, name));
}

test('capture real screenshots across desktop and mobile', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
  await page.waitForTimeout(300);
  await saveShot(page, 'home-desktop.png', false);

  await page.getByRole('button', { name: /Switch to dark mode/i }).click();
  await page.waitForTimeout(200);
  await saveShot(page, 'home-dark-desktop.png', false);
  await page.getByRole('button', { name: /Switch to light mode/i }).click();
  await page.waitForTimeout(150);

  for (const n of ['01', '02', '03', '04', '05', '06', '07', '08']) {
    await page.goto(`/labs/lab-${n}`);
    await page.waitForTimeout(250);
    await saveShot(page, `lab-${n}-desktop.png`, false);
  }

  await page.goto('/labs/lab-01');
  await page.getByRole('tab', { name: /Terminal Mode/i }).click();
  await page.getByRole('button', { name: 'ls -l', exact: true }).click();
  await page.waitForTimeout(200);
  await saveShot(page, 'lab-01-terminal-desktop.png', false);

  await page.goto('/assessment');
  await page.waitForTimeout(250);
  await saveShot(page, 'assessment-desktop.png', false);

  await page.goto('/dashboard');
  await page.waitForTimeout(450);
  await saveShot(page, 'dashboard-desktop.png', false);

  await page.goto('/docs');
  await page.waitForTimeout(250);
  await saveShot(page, 'docs-desktop.png', false);

  // Mobile screenshots
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.waitForTimeout(250);
  await saveShot(page, 'home-mobile.png', false);

  await page.goto('/labs/lab-07');
  await page.waitForTimeout(250);
  await saveShot(page, 'lab-07-mobile.png', false);
});
