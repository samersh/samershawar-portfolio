---
inclusion: always
---

# Structure

```
/
├── index.html                 homepage (hero, story, work, workshops, kind words, writing, contact)
├── work/                      16 case study pages, one file each
│   ├── novaid.html  clove.html  modeling-ui.html            featured three
│   ├── glimpses-from-palestine.html  athena.html  sensory-box.html  home-gate.html
│   ├── lemonada.html  babylon.html  castle-defender.html  metoo.html
│   ├── shared-canvas.html  filo.html  religious-robot.html
│   ├── first-aid-robot-arm.html
│   └── botim.html             exists, not linked from the homepage (open item)
├── workshops/                 one page per workshop Samer ran
│   └── would-they-really-use-it.html
├── css/site.css               the only stylesheet
├── js/main.js                 the only script
├── assets/
│   ├── fonts/                 Inter and Inter Tight, variable WOFF2, latin and latin-ext
│   ├── img/                   WebP case imagery, portrait (+ portrait-760), signature, favicons; JPEG originals still present, unreferenced
│   ├── img/og/                1200 by 630 link preview images, one per page
│   ├── img/thumbs/            WebP thumbnails for work cards and story strips
│   ├── img/workshops/         slides and photos of the workshop pages; participants' faces blurred, no photo metadata
│   ├── img/story/             photos used by the story chapters
│   ├── video/                 pusht-demo.mp4 (first-aid-robot-arm); two Higgsfield hero loops, currently unreferenced
│   ├── samer-shawar-cv.pdf    built by tools/build_cv.py
│   └── favicon.svg  apple-touch-icon.png  favicon-512.png  favicon-32.png  favicon-16.png
├── favicon.ico                root, multi-size
├── sitemap.xml  robots.txt     written by tools/seo.mjs
├── CLAUDE.md                  entry point for Claude Code
├── .claude/skills/            /feature and /linkedin (other local skills stay ignored)
├── .githooks/pre-push         checks before a push, on after npm run setup
├── .github/workflows/         the same checks on GitHub
├── tools/                     build_cv.py (CV), seo.mjs (search block), build_og.py (preview images), posts.mjs (LinkedIn inbox)
├── tests/                     Playwright suite (playwright.config.js, helpers/site.js, *.spec.js, README.md)
├── package.json               devDependency @playwright/test; scripts test, dev, cv, setup, seo, posts
├── serve.py                   local no-cache dev server
├── vercel.json                headers, caching and the /hq shortcut
├── drafts/                    gitignored: story drafts, wireframe, theme mockups, sample pages
├── docs/                      PRD and consolidated requirements (not deployed)
└── .kiro/                     steering and specs (not deployed)
```

## Homepage order (ids)
`#top` hero, `#story` (sec-head + `.journey` with six `.chap`), `#work` (three `.feat-card`, `.more-head`, twelve `.proj-card`), `#workshops` (`.ws-list` with one `.ws-card` per workshop, newest first), `#words`, `#writing`, `#contact` (`.cta-band` + `.contact-foot`).

## Case page order (visual-first template, 2026-12-22)
`nav.site-nav` (links Work / Story / Contact and a status word) → `main.vcase` → `.case-hero` (crumbs, h1, dek) → `figure.case-figure.vc-hero` → `.vc-stats` (three or four big figures) → `.vc-block` sections (`.vc-label`, h2, then cards, a flow, a ladder, a loop or steps) with `.case-figure` images between them → `.case-pull` quote → `nav.case-next` → `footer.mini-footer`.

## Where things go
- New case study: copy the closest existing page in `work/`, keep the `vc-*` grammar (stats first, then blocks), convert images to WebP, add a `.proj-card` to the More Work grid, renumber the ordinals, point the previous last page's `.case-next` at it, update `.arch-count`, then run `python3 tools/build_og.py <page>` and `npm run seo`. The tests find the page by themselves.
- New workshop: copy the newest page in `workshops/`, same `vc-*` grammar and `.nav-status` "Workshop", images in `assets/img/workshops/`, a 960 by 540 thumbnail in `assets/img/thumbs/`, a `.ws-card` at the top of `.ws-list`, then `python3 tools/build_og.py <page>` and `npm run seo`. A file name may not be used in both `work/` and `workshops/`. Rules for photos of participants: `.claude/skills/linkedin/rules.md`.
- New photo for the story: resize to 1800 on the long side, drop into `assets/img/story/`, add a `.th` button with `data-lb` and `data-cap`.
- New section on the homepage: `<section class="section" id="…">` with a `.sec-head` carrying `data-ghost`, and a nav link only if it earns one.
- Anything exploratory: `drafts/`, which never deploys.
