import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

const headerLinks = [
  ['Our story', 'story'],
  ['Beans', 'beans'],
  ['Menu', 'menu'],
  ['Find us', 'visit'],
];

// Where the sticky header ends: whatever sits above this line is hidden behind it.
async function headerBottom(page: Page) {
  const box = (await page.getByRole('banner').boundingBox())!;
  return box.y + box.height;
}

// Press the key as a keyboard user would, until the target has focus; fails if it never gets there.
async function pressUntilFocused(page: Page, key: string, target: Locator) {
  for (let i = 0; i < 30 && !(await target.evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press(key);
  }
  await expect(target).toBeFocused();
}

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

    test.describe('jumps', () => {
      // Without the smooth scroll each jump has ended when the click returns, so the landing is what gets measured.
      test.use({ reducedMotion: 'reduce' });

      test('each header link lands on its section, heading in view below the header', async ({ page }) => {
        await page.goto('/');
        for (const [name, id] of headerLinks) {
          await page.getByRole('banner').getByRole('link', { name, exact: true }).click();
          await expect(page).toHaveURL(new RegExp(`#${id}$`));
          const heading = page.locator(`#${id}`).getByRole('heading', { level: 2 });
          await expect(heading).toBeInViewport({ ratio: 1 });
          expect((await heading.boundingBox())!.y, `${name} heading`).toBeGreaterThanOrEqual(await headerBottom(page));
        }
      });

      test('keyboard focus reaches the main button and the directions link, outlined and clear of the header', async ({
        page,
      }) => {
        await page.goto('/');
        const button = page.getByRole('link', { name: 'Visit the café' });
        const directions = page.getByRole('link', { name: 'Get directions' });
        // Forwards to each, then back up the page to the main button, where the sticky header is above it.
        for (const [key, target] of [
          ['Tab', button],
          ['Tab', directions],
          ['Shift+Tab', button],
        ] as const) {
          await pressUntilFocused(page, key, target);
          await expect(target).toHaveCSS('outline-style', 'solid');
          await expect(target).toHaveCSS('outline-width', '3px');
          await expect(target).toBeInViewport({ ratio: 1 });
          expect((await target.boundingBox())!.y).toBeGreaterThanOrEqual(await headerBottom(page));
        }
      });
    });

    test.describe('with JavaScript turned off', () => {
      test.use({ javaScriptEnabled: false });

      test('the page shows all its content', async ({ page }) => {
        await page.goto('/');
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        for (const [, id] of headerLinks) {
          await expect(page.locator(`#${id}`).getByRole('heading', { level: 2 })).toBeVisible();
        }
        // Every piece of text is on the page, none of it hidden until a script runs.
        const text = page.locator('main :is(h3, p, li, dt, dd, address, a), footer p');
        expect(await text.count()).toBeGreaterThan(50);
        for (const element of await text.all()) await expect(element).toBeVisible();
        for (const photo of await page.locator('img').all()) {
          await photo.scrollIntoViewIfNeeded();
          await expect(photo).not.toHaveJSProperty('naturalWidth', 0);
        }
      });
    });
  });
}

test('only the opening photo loads before it is scrolled to', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#top img')).toHaveAttribute('loading', 'eager');
  await expect(page.locator('main img:not(#top img)')).toHaveCount(3);
  for (const photo of await page.locator('main img:not(#top img)').all()) {
    await expect(photo).toHaveAttribute('loading', 'lazy');
  }
});

test('nothing moves under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  const moving = await page.evaluate(() =>
    [...document.querySelectorAll('*')]
      .filter((el) => {
        const style = getComputedStyle(el);
        const durations = [...style.transitionDuration.split(','), ...style.animationDuration.split(',')];
        return durations.some((duration) => parseFloat(duration) > 0);
      })
      .map((el) => `${el.tagName.toLowerCase()}.${el.classList[0] ?? ''}`),
  );
  expect(moving).toEqual([]);
});
