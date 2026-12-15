import { expect, test } from '@playwright/test';

test('one h1 and the four section anchors in order', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  const ids = await page.locator('main section[id]').evaluateAll((els) => els.map((e) => e.id));
  expect(ids.filter((id) => id !== 'top')).toEqual(['story', 'beans', 'menu', 'visit']);
});
