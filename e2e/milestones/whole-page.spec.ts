import { expect, test, type Page } from '@playwright/test';

// The finished page read from top to bottom, jumping between sections with the header links.
// Reduced motion turns off the smooth scroll, so each jump has ended before its screenshot.
test.use({ reducedMotion: 'reduce' });

// What each section must show, named so that replacing the sample facts in src/content/ keeps this passing.
const sections = [
  { link: 'Our story', id: 'story', shows: /kiln room/ },
  { link: 'Beans', id: 'beans', shows: /at the counter/ },
  { link: 'Menu', id: 'menu', shows: /\$\d+\.\d\d/ },
  { link: 'Find us', id: 'visit', shows: /Get directions/ },
];

async function screenshot(page: Page, caption: string, fullPage = false) {
  await test.info().attach(caption, { body: await page.screenshot({ fullPage }), contentType: 'image/png' });
}

for (const { device, ...viewport } of [
  { device: 'phone', width: 390, height: 844 },
  { device: 'desktop', width: 1440, height: 900 },
]) {
  test.describe(`${device}, ${viewport.width}px`, () => {
    test.use({ viewport });

    test('the whole page, section by section through the header links', async ({ page }) => {
      await page.goto('/');
      const header = page.getByRole('banner');
      await expect(page.getByRole('link', { name: 'Visit the café' })).toBeInViewport({ ratio: 1 });
      await screenshot(page, `Opening section, ${device}`);

      for (const { link, id, shows } of sections) {
        await header.getByRole('link', { name: link, exact: true }).click();
        await expect(page).toHaveURL(new RegExp(`#${id}$`));
        const section = page.locator(`#${id}`);
        const heading = section.getByRole('heading', { level: 2 });
        await expect(heading).toBeInViewport({ ratio: 1 });
        const headerBox = (await header.boundingBox())!;
        expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(headerBox.y + headerBox.height);
        await expect(section).toContainText(shows);
        await screenshot(page, `“${link}” in the header lands on ${await heading.innerText()}, ${device}`);
      }

      // Scroll every photo into view first, so the lazy ones have loaded before the full-page picture.
      for (const photo of await page.locator('img').all()) {
        await photo.scrollIntoViewIfNeeded();
        await expect(photo).not.toHaveJSProperty('naturalWidth', 0);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      const { content, visible } = await page.evaluate(() => ({
        content: document.documentElement.scrollWidth,
        visible: document.documentElement.clientWidth,
      }));
      expect(content, 'no sideways scroll').toBeLessThanOrEqual(visible);
      await expect(page.locator('footer')).toBeVisible();
      await screenshot(page, `The whole page from top to bottom, ${device}`, true);
    });
  });
}
