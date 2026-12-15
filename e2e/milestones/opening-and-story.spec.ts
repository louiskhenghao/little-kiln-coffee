import { expect, test, type Page } from '@playwright/test';

// The page must work without JavaScript, so the whole walk-through runs with it off.
test.use({ javaScriptEnabled: false });

async function screenshot(page: Page, caption: string) {
  await test.info().attach(caption, { body: await page.screenshot(), contentType: 'image/png' });
}

for (const { device, ...viewport } of [
  { device: 'phone', width: 390, height: 844 },
  { device: 'desktop', width: 1440, height: 900 },
]) {
  test.describe(`${device}, ${viewport.width}px`, () => {
    test.use({ viewport });

    test('opening section: wordmark, headline, photo and “Visit the café” without scrolling', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByRole('banner').getByRole('img', { name: 'Little Kiln Coffee' })).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
      const photo = page.locator('#top img');
      await expect(photo).toBeInViewport();
      await expect(photo).not.toHaveJSProperty('naturalWidth', 0);
      const button = page.getByRole('link', { name: 'Visit the café' });
      await expect(button).toBeInViewport({ ratio: 1 });
      await screenshot(page, `Opening section on load, ${device}`);

      await button.click();
      await expect(page).toHaveURL(/#visit$/);
      await expect(page.locator('#visit').getByRole('heading', { level: 2 })).toBeInViewport({ ratio: 1 });
      await screenshot(page, `Where “Visit the café” leads, ${device}`);
    });

    test('our story: the header link lands on the section, heading clear of the header', async ({ page }) => {
      await page.goto('/');
      const header = page.getByRole('banner');
      await expect(header.getByRole('navigation').getByRole('link')).toHaveCount(4);
      await header.getByRole('link', { name: 'Our story' }).click();
      await expect(page).toHaveURL(/#story$/);

      const story = page.locator('#story');
      const heading = story.getByRole('heading', { level: 2 });
      await expect(heading).toBeInViewport({ ratio: 1 });
      await expect(async () => {
        const headerBox = (await header.boundingBox())!;
        expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(headerBox.y + headerBox.height);
      }).toPass();
      await expect(story).toContainText('pottery studio');
      await expect(story).toContainText('kiln room');
      await expect(story.locator('img')).not.toHaveJSProperty('naturalWidth', 0);
      await screenshot(page, `Our story, reached from the header, ${device}`);

      await story.getByRole('paragraph').last().scrollIntoViewIfNeeded();
      await screenshot(page, `Our story, the text, ${device}`);
    });
  });
}
