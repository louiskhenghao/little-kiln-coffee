import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The page must work without JavaScript, so the whole walk-through runs with it off.
test.use({ javaScriptEnabled: false });

async function screenshot(page: Page, caption: string) {
  await test.info().attach(caption, { body: await page.screenshot(), contentType: 'image/png' });
}

const week = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

for (const { device, ...viewport } of [
  { device: 'phone', width: 390, height: 844 },
  { device: 'desktop', width: 1440, height: 900 },
]) {
  test.describe(`${device}, ${viewport.width}px`, () => {
    test.use({ viewport });

    test('“Visit the café” lands on the address, hours and directions', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Visit the café' }).click();
      await expect(page).toHaveURL(/#visit$/);

      const visit = page.locator('#visit');
      await expect(visit.getByRole('heading', { level: 2 })).toBeInViewport({ ratio: 1 });
      const address = visit.locator('address');
      await expect(address).toBeVisible();
      await screenshot(page, `Where “Visit the café” lands, ${device}`);

      // Opening hours: every row has days and hours, and together the rows cover the whole week.
      const rows = visit.locator('dl > div');
      await expect(rows).not.toHaveCount(0);
      const covered = new Set<number>();
      for (const row of await rows.all()) {
        await expect(row.locator('dt')).toBeVisible();
        await expect(row.locator('dd')).not.toBeEmpty();
        const [from, to = from] = (await row.locator('dt').innerText()).toLowerCase().split(/\s*[–-]\s*/);
        const start = week.indexOf(from.slice(0, 3));
        const end = week.indexOf(to.slice(0, 3));
        expect(start, `day “${from}”`).toBeGreaterThanOrEqual(0);
        expect(end, `day “${to}”`).toBeGreaterThanOrEqual(start);
        for (let day = start; day <= end; day++) covered.add(day);
      }
      expect(covered.size).toBe(7);

      // The directions link is a map search for the address shown on the page, nothing embedded.
      const shown = (await address.innerText()).split('\n').map((line) => line.trim()).filter(Boolean).join(', ');
      const directions = visit.getByRole('link', { name: 'Get directions' });
      await expect(directions).toBeVisible();
      await expect(directions).toHaveAttribute(
        'href',
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shown)}`,
      );
      await expect(visit.locator('iframe')).toHaveCount(0);

      // Phone and email work as links to what they show (any number and address, so real ones pass too);
      // the photo waits until it is scrolled to.
      const tel = visit.locator('a[href^="tel:"]');
      await expect(tel).toHaveAttribute('href', `tel:${(await tel.innerText()).replace(/[^\d+]/g, '')}`);
      const mail = visit.locator('a[href^="mailto:"]');
      await expect(mail).toHaveAttribute('href', `mailto:${(await mail.innerText()).trim()}`);
      const photo = visit.locator('img');
      await expect(photo).toHaveAttribute('loading', 'lazy');
      await photo.scrollIntoViewIfNeeded();
      await expect(photo).not.toHaveJSProperty('naturalWidth', 0);
      await visit.locator('a[href^="mailto:"]').scrollIntoViewIfNeeded();
      await screenshot(page, `Hours, phone and email, ${device}`);
    });

    test('the footer closes the page and says the details are samples while any are', async ({ page }) => {
      await page.goto('/');
      const footer = page.getByRole('contentinfo');
      await footer.scrollIntoViewIfNeeded();
      await expect(footer.getByRole('img', { name: 'Little Kiln Coffee' })).toBeVisible();
      const street = (await page.locator('#visit address').innerText()).split('\n')[0].trim();
      await expect(footer).toContainText(street);
      // The line follows the content files, so this still passes once the owner sets every `sample:` to false.
      const anySample = ['story.md', 'beans.yaml', 'menu.yaml', 'visit.yaml'].some((file) =>
        /^sample:\s*true\b/m.test(readFileSync(`src/content/${file}`, 'utf8')),
      );
      await expect(footer.getByText(/sample details/i)).toHaveCount(anySample ? 1 : 0);
      // No business structured data for search engines while the details are invented.
      await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
      await screenshot(page, `Footer${anySample ? ' with the sample details line' : ''}, ${device}`);
    });
  });
}
