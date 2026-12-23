# Requirements: quality gates and Playwright tests

## Introduction
Every push is preceded by the same checks. They were run by hand in the browser preview through v5; this spec moves them into a Playwright suite so they run with one command and fail loudly.

### R1. Suite shape
1. Tests SHALL live in `tests/` and run with `npx playwright test` against the local server on port 4173, which the config starts with `python3 serve.py` if not already running.
2. Default project: Chromium desktop 1280 by 800. Additional projects: mobile 375 by 812 (Pixel 5 descriptor) and short laptop 1366 by 650 for the story.
3. Tests SHALL be independent of network: Google Fonts and jsDelivr may fail without failing a test, except the GSAP presence test, which is marked as such.

### R2. Gates (each a test)
1. NFR-01: homepage and all 15 case pages produce zero `console.error` and zero `pageerror`.
2. NFR-02: `scrollWidth - clientWidth === 0` at 375, 1024, 1280, 1366.
3. NFR-03: contrast audit, every visible text node ≥ 4.5:1 (3:1 large) against the computed background colour; text inside `aria-hidden` elements is decorative and skipped.
4. NFR-04: no visible text node under 12px; no visible `a, button` under 24px wide or tall (lightbox buttons when open count too).
5. FR-01: a single `site.css?v=` value across all pages; same for `main.js?v=`.
6. FR-05, FR-33: every internal href on the homepage and every case page resolves with status 200 and, for anchors, to an element with that id.
7. FR-20, FR-26: six chapters, correct `.where` order, no h3 opens with "Then", no opener more than twice.
8. FR-22: at 1280 by 800 and 1366 by 650, scrolled 0.6 viewports into the story, chapter 1 is stuck at top 0 and chapter 2 is part way up the screen; at 375 `.chap` is not sticky.
9. FR-25: clicking the first thumbnail opens the dialog; counter reads "1 / n"; ArrowRight moves to "2 / n"; Escape closes; `html.style.overflow` is empty after close.
10. FR-30 to FR-32: featured order; 14 work links; `#work` background is dark (luminance < 0.2).
11. CR-01: no "—" or "–" in visible text of any page (the CV is exempt, it uses en dashes in date ranges by the original's convention).
12. CR-03: the string "not yet launched" appears on the homepage and on `work/novaid.html`; "shipped" never appears within 200 characters of "Novaid" on the homepage.
13. CR-04: banned-word scan on visible homepage text.
14. FR-04: favicon.ico, favicon.svg, apple-touch-icon.png respond 200 with the right content types.
15. FR-80: the CV responds 200 as `application/pdf`.

### R3. Reporting
1. On failure the HTML report SHALL be written to `tests/report/`; `tests/report` and `test-results` are gitignored.
