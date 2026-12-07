import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ROUTES = [
  '/',
  '/essays/',
  '/essays/welcome-to-own-your-intelligence/',
  '/papers/',
  '/privacy/',
];

for (const route of ROUTES) {
  test(`route ${route} renders cleanly, passes WCAG 2.2 AA, and omits GA4 on plain builds`, async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const externalRequests: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith('http://127.0.0.1:4321') && !url.startsWith('data:')) {
        externalRequests.push(url);
      }
    });

    const response = await page.goto(route, { waitUntil: 'networkidle' });
    expect(response?.status()).toBe(200);
    expect(consoleErrors).toEqual([]);
    expect(externalRequests).toEqual([]);

    const html = await page.content();
    expect(html).not.toContain('googletagmanager.com');
    expect(html).not.toContain('/ga-init.js');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });
}

test('essay pages include an Edit this page on GitHub link', async ({ page }) => {
  await page.goto('/essays/welcome-to-own-your-intelligence/');
  const editLink = page.getByRole('link', { name: 'Edit this page on GitHub' });
  await expect(editLink).toBeVisible();
  await expect(editLink).toHaveAttribute(
    'href',
    'https://github.com/Kim-Thurdekoos-Technologies/ownyourintelligence.ai/edit/main/src/content/essays/welcome-to-own-your-intelligence.md',
  );
});

test('unknown routes serve branded 404 with noindex', async ({ page }) => {
  const response = await page.goto('/does-not-exist/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: /Page not found/i })).toBeVisible();
  const robotsMeta = page.locator('meta[name="robots"]');
  await expect(robotsMeta).toHaveAttribute('content', /noindex/);
});
