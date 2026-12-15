import { expect, test } from '@playwright/test';

// Like the other milestones, the walk-through runs without JavaScript: the page must not need it.
// Reduced motion turns off the smooth scroll, so the jump to #menu has ended before anything is measured.
test.use({ javaScriptEnabled: false, reducedMotion: 'reduce' });

const groups = ['Espresso drinks', 'Filter coffee', 'Other drinks', 'Things to eat'];

for (const { device, ...viewport } of [
  { device: 'phone', width: 390, height: 844 },
  { device: 'desktop', width: 1440, height: 900 },
]) {
  test.describe(`${device}, ${viewport.width}px`, () => {
    test.use({ viewport });

    test('café menu: four groups, every item with its price beside it', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('banner').getByRole('link', { name: 'Menu' }).click();
      await expect(page).toHaveURL(/#menu$/);

      const menu = page.locator('#menu');
      await expect(menu.getByRole('heading', { level: 2 })).toBeInViewport({ ratio: 1 });
      await test.info().attach(`Café menu, reached from the header, ${device}`, {
        body: await page.screenshot(),
        contentType: 'image/png',
      });

      await expect(menu.getByRole('heading', { level: 3 })).toHaveText(groups);
      for (const name of groups) {
        // Each group is a heading followed by a real list of its items.
        const items = menu.getByRole('heading', { level: 3, name }).locator('xpath=following-sibling::ul[1]').getByRole('listitem');
        expect(await items.count(), `${name} has items`).toBeGreaterThan(0);

        for (const item of await items.all()) {
          await expect(item.locator('.menu-name')).not.toBeEmpty();
          await expect(item.locator('.menu-price')).toHaveText(/^\$\d+\.\d\d$/);
        }
      }

      // Each price is tied to its item: clear of the name, on the name's last line, and lined up at the right.
      // Measured once the fonts have loaded (they change where names wrap), each item in one layout snapshot.
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const problems = await menu.getByRole('listitem').evaluateAll((items) =>
        items.flatMap((item) => {
          const name = item.querySelector('.menu-name')!;
          const [n, p, row] = [name, item.querySelector('.menu-price')!, item].map((e) => e.getBoundingClientRect());
          return [
            p.left < n.right && `${name.textContent}: price overlaps the name`,
            Math.abs(p.bottom - n.bottom) >= 4 && `${name.textContent}: price not on the name’s last line`,
            Math.abs(p.right - row.right) >= 1 && `${name.textContent}: price not lined up at the right`,
          ].filter(Boolean);
        }),
      );
      expect(problems).toEqual([]);

      await test.info().attach(`The whole café menu, all four groups, ${device}`, {
        body: await menu.screenshot(),
        contentType: 'image/png',
      });
    });
  });
}
