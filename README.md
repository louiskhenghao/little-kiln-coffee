# Little Kiln Coffee

The one-page website for Little Kiln Coffee: the opening section, our story, this season’s beans, the café menu and where to find us. It is a static site built with Astro, TypeScript and Tailwind CSS. Every fact on the page comes from four small text files, so you can change the beans, the menu or the hours without touching any code.

## Install, run and build

You need [Node.js](https://nodejs.org) 22.23 or newer (the current LTS version works). In a terminal, in this folder:

| Command | What it does |
| --- | --- |
| `npm install` | Downloads what the site needs. Run it once, and again after updating. |
| `npm run dev` | Shows the site at <http://localhost:4321> while you work. Changes to the text files appear as soon as you save. Stop it with Ctrl+C. |
| `npm run build` | Makes the finished site in the `dist/` folder: plain files that any web host can serve. |
| `npm run preview` | Shows the finished site from `dist/`, as visitors will see it. |

## Where each fact lives

All four files are in `src/content/`.

| File | What it holds |
| --- | --- |
| `story.md` | The big headline and the line under it in the opening section, the title “Our story”, and the story itself (after the second `---`, one paragraph per block of text; the first is shown larger). |
| `beans.yaml` | The season’s name and this season’s beans, in the order the page shows them. |
| `menu.yaml` | The café menu: groups, items, short descriptions and prices. |
| `visit.yaml` | The address, opening hours, phone number and email. The footer and the “Get directions” link use the same address. |

The section titles for beans, menu and “Where to find us”, the line saying beans are sold at the counter, and the button labels are part of the page’s design, in `src/components/`.

The `.yaml` files keep their spacing at the start of each line: copy a line next to it when you add one. Put text that contains a colon in double quotes. Prices are numbers in US dollars without the `$` sign (`4.5` shows as $4.50).

### Change the season

In `src/content/beans.yaml`, change `season: Winter 2026` to the new season, for example `season: Spring 2027`. Then change the beans below it. Each bean is one block like this; copy a whole block to add a bean, delete one to remove it:

```yaml
  - name: Glaze
    origin: Yirgacheffe, Ethiopia
    producer: Ardi Hill smallholders
    process: Washed
    roast: light
    notes: [bergamot, lemon curd, black tea]
    price: 21
    bagGrams: 250
```

`roast` is `light`, `medium` or `dark`. `price` is the price of one bag and `bagGrams` its weight in grams.

### Change a price

Find the item in `src/content/menu.yaml` and change the number after `price:`. For example, `- { name: Latte, price: 5 }` becomes `- { name: Latte, price: 5.25 }`, and the page shows $5.25. A bean’s price is the `price:` line in its block in `beans.yaml`.

## Swap a photo

The photos are in `src/assets/photos/`:

| File | Where it appears | Its description (`alt` text) is in |
| --- | --- | --- |
| `hero.jpg` | Opening section | `src/components/Hero.astro` |
| `story.jpg` | Our story | `src/components/Story.astro` |
| `beans.jpg` | This season’s beans, cut to a circle | `src/components/Beans.astro` |
| `visit.jpg` | Where to find us | `src/components/Visit.astro` |

1. Use a photo you may use on a business website: your own, or one whose licence allows free commercial use (Unsplash and Pexels licences do).
2. Save it as a JPG over the old file, with the same name. About 2400 pixels wide is right; the build makes smaller WebP copies for phones by itself.
3. If it shows something different, rewrite the `alt="…"` description in the file named in the table, so people who can’t see the photo know what it shows.
4. In `src/assets/photos/CREDITS.md`, update that photo’s row: what it shows, the link to where it came from, the photographer and the licence. For your own photo, write “Own photo” as the source.
5. Look at it with `npm run dev`. The opening photo is cut to a square on phones and the beans photo to a circle, so keep what matters near the middle.

If the new photo is a PNG or WebP instead, change the file name in the `import photo from '../assets/photos/…'` line at the top of the same component file.

## Before going live: remove the sample marks

The facts on the page are believable samples: `12 Kiln Lane` is an invented street, `(503) 555-0142` is a number reserved for fiction, `hello@example.com` reaches no one, and the beans, menu, prices and hours are made up. While any of them are still samples, the footer says:

> **Sample details:** some facts on this page are placeholders, not yet the café’s own.

Each content file says `sample: true` near the top (in `story.md`, between the two `---` lines). When everything in a file is real, change its line to `sample: false`; you can delete the comment above it too. The footer line disappears by itself once all four files say `sample: false`, so invented facts can’t go live unnoticed.

The photos are not marked as samples. They are free stock photos, credited in `CREDITS.md`; swap them for your own whenever you like.

## Run the checks

| Command | What it checks |
| --- | --- |
| `npm run check` | The content files and the code. If a price is missing, has a `$` sign, or a roast isn’t `light`, `medium` or `dark`, it names the file and the field. |
| `npm test` | Builds the site and opens it in a real browser at phone and desktop widths: every section, the header links, keyboard use, the page with JavaScript turned off, the photos and accessibility. |

The first time on a computer, run `npx playwright install chromium` before `npm test`, to download the browser the tests use.

A few tests check specific words on purpose: the four menu group names in `e2e/milestones/menu.spec.ts`, and “pottery studio” and “kiln room” in the story in `e2e/milestones/opening-and-story.spec.ts` and `e2e/milestones/whole-page.spec.ts`. If you rename a menu group or rewrite the story without those words, change the same words in the test.
