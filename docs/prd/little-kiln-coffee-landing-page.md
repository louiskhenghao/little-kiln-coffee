# Little Kiln Coffee landing page

_Written from the approved plan on 2026-12-15. What was built and how it turned out are added when the work is done._

## Objective

A landing page for Little Kiln Coffee, a small-batch specialty roaster: our story, this season’s beans, the café menu and where to find us.

## Understanding

Little Kiln Coffee, a small-batch specialty roaster with a café, needs a one-page website. It tells the story, shows this season's beans and the café menu, and says where to find the café. The story is that the roastery took over an old pottery studio: the kiln room now holds the roaster, and coffee is treated as a craft like clay. The page's main job is to bring people to the café, so the main button leads to the address, hours and directions. Beans appear with prices but are sold at the counter, not online. The repository is empty, so the first step sets up a static site with Astro, TypeScript and Tailwind CSS. All facts are believable sample content kept in a few marked files, and the pictures are free-to-use licensed photos stored in the project. No brand exists yet, so the work includes a simple wordmark and the visual direction you pick below.

## Scope

### Landing page

The single public page: opening section, our story, this season's beans, café menu and where to find us, with its project setup, content files, photos and wordmark.

- scaffold Astro site with content files and tests
- add wordmark, visual direction, opening and story — milestone: Open the page and look at the opening section and “our story”, at phone and desktop width. Judge the wordmark, colours, typefaces and photos against the direction you picked, whether “Visit the café” is visible without scrolling, and whether the pottery-studio story sounds like Little Kiln.
- add this season's beans section — milestone: Open the page and go to “this season’s beans”, at phone and desktop width. Judge whether you can compare the winter beans by origin, tasting notes, roast and price at a glance, and whether it is clear they are sold at the counter.
- add café menu section — milestone: Open the page and go to the café menu, at phone and desktop width. Judge whether it reads like a real café menu: easy to scan by group, with each price clearly tied to its item.
- add visit section and sample-aware footer — milestone: On a phone-width page, press “Visit the café” at the top and see where you land. Judge whether the address, opening hours and “Get directions” are all you need to walk in, then check the “sample details” line in the footer.
- polish the whole page and write the README — milestone: Read the finished page from top to bottom on a phone and on a desktop, using the header links to jump between sections. Judge whether it feels like one page with one voice, and whether it makes you want to go to the café.

## Acceptance

Must:

- The site builds
- Types and content files are valid
- All four requested sections are there and complete
- The main action is visiting the café
- Sample content sits in one place and is marked
- Photos are licensed, stored in the project and easy to swap
- Wordmark and chosen visual direction are applied

Stretch:

- Automated browser tests pass
- The page is accessible
- The page loads fast
- README explains how to replace the sample content

## Decisions

- **Which tech stack should the page be built with?** — Astro + TypeScript + Tailwind CSS: a fast static site, with the beans, menu and opening hours kept in simple content files
- **Where should the facts on the page come from: the beans and prices, the café menu, the address and the opening hours?** — Write believable sample content, kept in one place and marked as sample so it is easy to replace
- **What is the story behind Little Kiln that the “our story” section should tell?** — The roastery took over an old pottery studio: the kiln room now holds the roaster, and coffee is treated as a craft like clay
- **What is the main thing a visitor should do after reading the page?** — Visit the café: the main button leads to the address, hours and directions, and beans are shown with prices but sold at the counter
- **What pictures should the page use?** — Free-to-use licensed photos of coffee, roasting and café scenes, stored in the project and easy to swap for yours
- **Does Little Kiln Coffee already have a logo, colours or fonts the page must follow?** — No: design a simple wordmark, and let me pick from a few visual directions you propose
- **Which style direction should the deliverables follow? Pick a card — you can generate a sample image for any of them before deciding.** — Celadon and cobalt

## Assumptions

- It is one page in English with links that jump to each section, in this order: opening section, our story, this season's beans, café menu, where to find us, footer.
- There is one café location. The sample street address is invented, the phone number comes from the range reserved for fiction, and the email uses example.com, so no real person or business is contacted by mistake.
- Sample prices are in US dollars, and bean prices are per bag with the bag weight shown.
- The sample season is winter. It has four to six beans, each with origin, process, roast level, tasting notes and price. The season name is part of the content files.
- The café menu is grouped into espresso drinks, filter coffee, other drinks and a few things to eat, each with a price.
- Each content file is marked as sample, and the page footer shows a short “sample details” line until those marks are removed, so invented facts cannot go live unnoticed.
- “Get directions” opens the address in Google Maps. There is no embedded map, because the sample address is not a real place.
- Photos come from Unsplash or Pexels and are saved in the project with their source, photographer and licence listed. No stock photo of a person is presented as the owner or staff.
- You update the beans, menu and hours by editing the content files. There is no admin screen or content management system.
- Online ordering, a mailing list, a contact form, analytics and cookies are not included.
- The result is a set of static files that any web host can serve. Choosing a host, a domain and publishing are not part of this goal.
- The page has one colour scheme, taken from the direction you pick, with no separate dark mode.
