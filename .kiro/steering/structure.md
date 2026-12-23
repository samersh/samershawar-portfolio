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
│   ├── img/                   case imagery, portrait, signature, favicons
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

## Case page order
`nav.site-nav` (dark, links Work / Story / Contact and a "Case study" status) → `.case-hero` (crumbs, h1, dek) → `.case-meta` (role, timeline, tools) → `.tldr` "At a glance" → `.case-section` blocks each with a `.label` and h2 → `.mini-footer` with next case.

## Where things go
- New case study: copy the closest existing page in `work/`, keep the section grammar, add a `.proj-card` to the More Work grid, renumber the ordinals.
- New photo for the story: resize to 1800 on the long side, drop into `assets/img/story/`, add a `.th` button with `data-lb` and `data-cap`.
- New section on the homepage: `<section class="section" id="…">` with a `.sec-head` carrying `data-ghost`, and a nav link only if it earns one.
- Anything exploratory: `drafts/`, which never deploys.
