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

    test('this season’s beans: the season, beans to compare, sold at the counter', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('banner').getByRole('link', { name: 'Beans' }).click();
      await expect(page).toHaveURL(/#beans$/);

      const section = page.locator('#beans');
      await expect(section.getByRole('heading', { level: 2 })).toBeInViewport({ ratio: 1 });
      // The season comes from beans.yaml, so the check names no particular one.
      await expect(section.getByText(/\b(winter|spring|summer|autumn|fall)\b/i).first()).toBeVisible();
      await expect(section).toContainText(/sold .*at the counter/i);
      await screenshot(page, `This season’s beans, reached from the header, ${device}`);

      const beans = section.getByRole('listitem');
      expect(await beans.count()).toBeGreaterThanOrEqual(4);
      for (const bean of await beans.all()) {
        await expect(bean.getByRole('heading', { level: 3 })).toBeVisible();
        for (const field of ['Origin', 'Producer', 'Process', 'Roast', 'Tasting notes']) {
          await expect(bean.locator(`dt:text-is("${field}") + dd`)).toHaveText(/\S/);
        }
        // Price with cents, and the bag weight beside it.
        await expect(bean).toContainText(/\$\d+\.\d{2}\s*\d+\s?g\b/);
      }

      const photo = section.locator('img');
      await expect(photo).toHaveAttribute('loading', 'lazy');
      await photo.scrollIntoViewIfNeeded();
      await expect(photo).not.toHaveJSProperty('naturalWidth', 0);

      // Beans are sold at the counter only: nothing to buy or order online anywhere on the page.
      await expect(page.getByRole('button')).toHaveCount(0);
      await expect(page.getByRole('link', { name: /\b(buy|order|cart|basket|checkout|shop)\b/i })).toHaveCount(0);

      await beans.last().scrollIntoViewIfNeeded();
      await screenshot(page, `The last of the beans, ${device}`);
      await test.info().attach(`The whole beans section, ${device}`, {
        body: await section.screenshot(),
        contentType: 'image/png',
      });
    });
  });
}
