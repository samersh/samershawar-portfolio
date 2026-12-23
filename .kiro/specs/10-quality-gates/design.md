# Design: Playwright suite

```
tests/
  playwright.config.js   webServer: python3 serve.py 4173; projects desktop/mobile/short
  helpers/site.js        page list, console collector, overflow, reveal, gotoChapter, imageLoaded, the audit
  shell.spec.js          versions, favicons, CV, nav, active section
  hero.spec.js
  story.spec.js          order, chain, stacking, short screens, mobile, GSAP, reduced motion, lightbox
  work.spec.js           featured order, 14 links, dark band
  cases.spec.js          loops over the 15 files; audit on the featured three
  content.spec.js        dashes, Novaid caveat, banned words, figures once, location
  sections.spec.js       kind words, writing, contact, footer
  quality.spec.js        homepage console, overflow, audit, open lightbox, reduced motion, third parties
```
`package.json` at the repo root with `@playwright/test` 1.66 as the only devDependency and scripts `test`, `test:desktop`, `test:ui`, `test:report`, `dev`, `cv`. 180 tests, about 3 minutes on a laptop. Node modules and reports are gitignored; `.vercelignore` keeps `tests/`, `docs/`, `.kiro/`, `tools/`, `drafts/` off the deployment.

The audit helper is the same function used by hand during development, ported verbatim: compute background by walking up until a non-transparent `background-color`, alpha-blend against paper, WCAG relative luminance, and a `large` rule of ≥ 24px or ≥ 18.66px bold.

Background tabs throttle IntersectionObservers; Playwright runs headless with the page in the foreground, so the reveal observer behaves. Where a test needs revealed content it adds `is-visible` itself, as the manual checks did.
