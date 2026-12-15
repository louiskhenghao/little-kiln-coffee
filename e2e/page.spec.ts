import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('one h1 and the four section anchors in order', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  const ids = await page.locator('main section[id]').evaluateAll((els) => els.map((e) => e.id));
  expect(ids.filter((id) => id !== 'top')).toEqual(['story', 'beans', 'menu', 'visit']);
});

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  test.describe(`whole page at ${viewport.width}px`, () => {
    test.use({ viewport });

    test('no serious or critical accessibility problems', async ({ page }) => {
      await page.goto('/');
      const { violations } = await new AxeBuilder({ page }).analyze();
      const blocking = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(blocking.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    });

    test('no sideways scroll', async ({ page }) => {
      await page.goto('/');
      const { content, visible } = await page.evaluate(() => ({
        content: document.documentElement.scrollWidth,
        visible: document.documentElement.clientWidth,
      }));
      expect(content).toBeLessThanOrEqual(visible);
    });

    test('every photo loads, and nothing is requested from another site', async ({ page, baseURL }) => {
      const requests: string[] = [];
      page.on('request', (request) => requests.push(request.url()));
      await page.goto('/');
      // Scrolling to each photo makes the lazy ones load, so their requests count too.
      for (const photo of await page.locator('img').all()) {
        await photo.scrollIntoViewIfNeeded();
        await expect(photo).not.toHaveJSProperty('naturalWidth', 0);
      }
      const origin = new URL(baseURL!).origin;
      expect(requests.filter((url) => /^https?:/.test(url) && new URL(url).origin !== origin)).toEqual([]);
    });
  });
}
