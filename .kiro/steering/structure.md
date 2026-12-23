---
inclusion: always
---

# Structure

```
/
├── index.html                 homepage (hero, story, work, kind words, writing, contact)
├── work/                      15 case study pages, one file each
│   ├── novaid.html  clove.html  modeling-ui.html            featured three
│   ├── glimpses-from-palestine.html  athena.html  sensory-box.html  home-gate.html
│   ├── lemonada.html  babylon.html  castle-defender.html  metoo.html
│   ├── shared-canvas.html  filo.html  religious-robot.html
│   └── botim.html             exists, not linked from the homepage (open item)
├── css/site.css               the only stylesheet
├── js/main.js                 the only script
├── assets/
│   ├── fonts/                 Inter and Inter Tight, variable WOFF2, latin and latin-ext
│   ├── img/                   WebP case imagery, portrait (+ portrait-760), signature, favicons; JPEG originals still present, unreferenced
│   ├── img/thumbs/            WebP thumbnails for work cards and story strips
│   ├── img/story/             photos used by the story chapters
│   ├── video/                 two Higgsfield hero loops, currently unreferenced
│   ├── samer-shawar-cv.pdf    built by tools/build_cv.py
│   └── favicon.svg  apple-touch-icon.png  favicon-512.png  favicon-32.png  favicon-16.png
├── favicon.ico                root, multi-size
├── tools/build_cv.py          CV source
├── tests/                     Playwright suite (playwright.config.js, helpers/site.js, *.spec.js, README.md)
├── package.json               devDependency @playwright/test; scripts test, dev, cv
├── serve.py                   local no-cache dev server
├── vercel.json                headers and caching
├── drafts/                    gitignored: story drafts, wireframe, theme mockups, sample pages
├── docs/                      PRD and consolidated requirements (not deployed)
└── .kiro/                     steering and specs (not deployed)
```

## Homepage order (ids)
`#top` hero, `#story` (sec-head + `.journey` with six `.chap`), `#work` (three `.feat-card`, `.more-head`, eleven `.proj-card`), `#words`, `#writing`, `#contact` (`.cta-band` + `.contact-foot`).

## Case page order (visual-first template, 2026-12-22)
`nav.site-nav` (links Work / Story / Contact and a status word) → `main.vcase` → `.case-hero` (crumbs, h1, dek) → `figure.case-figure.vc-hero` → `.vc-stats` (three or four big figures) → `.vc-block` sections (`.vc-label`, h2, then cards, a flow, a ladder, a loop or steps) with `.case-figure` images between them → `.case-pull` quote → `nav.case-next` → `footer.mini-footer`.

## Where things go
- New case study: copy the closest existing page in `work/`, keep the `vc-*` grammar (stats first, then blocks), convert images to WebP, add a `.proj-card` to the More Work grid, renumber the ordinals, point the previous last page's `.case-next` at it.
- New photo for the story: resize to 1800 on the long side, drop into `assets/img/story/`, add a `.th` button with `data-lb` and `data-cap`.
- New section on the homepage: `<section class="section" id="…">` with a `.sec-head` carrying `data-ghost`, and a nav link only if it earns one.
- Anything exploratory: `drafts/`, which never deploys.
