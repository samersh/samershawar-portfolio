# Consolidated requirements

Numbered so specs and tests can reference them. FR = functional, NFR = non-functional, CR = content. EARS form where it helps. Status: ✅ built and verified, ⏳ open.

## Site shell
- FR-01 ✅ Every page SHALL load one stylesheet `css/site.css?v=N` and one script `js/main.js?v=gN`, with the same N on every page.
- FR-02 ✅ Every page SHALL show the dark nav with the signature logo linking home and section links. On the homepage an orange "Let's talk" pill SHALL jump to the contact section, its text level with the links.
- FR-03 ✅ WHEN the reader scrolls the homepage, THE NAV SHALL underline the link of the section in view.
- FR-04 ✅ Every page SHALL declare the favicon set and `theme-color #161616`.
- FR-05 ✅ Case page nav links SHALL resolve to existing homepage anchors (`#work`, `#story`, `#contact`).

## Hero
- FR-10 ✅ The hero SHALL show eyebrow, name, one-sentence lede, meta line, two buttons (See the work, Download CV) and the portrait.
- FR-11 ✅ The lede SHALL not name a device; it ends "to the hands of a bystander giving first aid".

## Story
- FR-20 ✅ The story SHALL present exactly six chapters in this order: Palestine, Siegen, Tokyo, Jerusalem, Clove Digital, Doha.
- FR-21 ✅ Each chapter SHALL be a full-viewport section with a background photo, a location label, a figure with caption, a heading, one paragraph, a strip of photo buttons and a proof line.
- FR-22 ✅ WHEN the viewport is at least 981px wide and at least 600px tall, chapters SHALL stack: each sticks at the top while the next slides over it.
- FR-23 ✅ WHEN GSAP is available and reduced motion is off, THE SYSTEM SHALL drift the photo on scroll, reveal the text on arrival and fade the covered chapter back.
- FR-24 ✅ WHEN GSAP fails to load or reduced motion is on, every chapter SHALL still render fully readable.
- FR-25 ✅ WHEN a photo button or the caption pill is activated, a lightbox SHALL open with that photo, its caption, a counter that starts at 1 for the first photo and counts each photo once, previous/next, close; Escape and backdrop click close it; arrow keys navigate; page scroll is locked while open and restored on close.
- FR-26 ✅ Chapter headings SHALL form a chain; no chapter opens with "Then" and no opener is used more than twice.
- FR-27 ✅ Below 981px, chapters SHALL stack without sticking, photo above text, caption pill below the text.

## Selected work
- FR-30 ✅ The Work section SHALL list Novaid, Clove, 3D Modeling UI as featured cards in that order, each with media, number, category, title, hook, method chips, result and a link.
- FR-31 ✅ Every other linked project SHALL follow as a compact card, numbered from 04 with no gaps (eleven today).
- FR-32 ✅ The Work section SHALL use the dark tokens; it SHALL not flip to a light theme.
- FR-33 ✅ Every project link SHALL resolve to an existing file in `work/`.

## Case pages
- FR-40 ✅ Each case page SHALL use the dark token set and the visual-first template: nav with a status word (Case study, Earlier work, Independent study), hero with crumbs, h1 and dek, a stats strip of at least three figures, at least three labelled blocks, at least one figure, a next-case nav (all but botim), the mini footer and the reading progress bar.
- FR-41 ✅ Sixteen case pages SHALL exist; ⏳ fifteen are linked, botim is not (decision pending).

## Kind words, writing, contact
- FR-50 ✅ Three quotes with name and role, then a text list of partners.
- FR-60 ✅ The ACM paper card, then four article cards; the heading names Medium so article eyebrows do not.
- FR-70 ✅ Contact band: label, heading, one line, email as the filled button, LinkedIn and CV as ghost buttons, a photo that is not the hero portrait. Footer: signature, LinkedIn, Medium, copyright with "Jerusalem".

## CV
- FR-80 ✅ `assets/samer-shawar-cv.pdf` SHALL be one page, built from `tools/build_cv.py`, and list the three education entries.
- FR-81 ⏳ The CV SHALL mention Novaid (not yet; needs Samer's wording).

## Harness and search
- HR-01 to HR-05 ✅ See `.kiro/specs/12-harness/requirements.md`.
- SR-01 to SR-06 ✅ See `.kiro/specs/13-search/requirements.md`.
- WS-01 to WS-07 ✅ See `.kiro/specs/14-workshops/requirements.md`.

## Content
- CR-01 ✅ No em or en dash anywhere in page copy.
- CR-02 ✅ Every number on the homepage appears in `content.md`, once in the story and at most once more on its Work card.
- CR-03 ✅ Novaid is described as an MVP not yet launched ("not yet launched to customers" on the homepage, "pre-launch" on its page), never as shipped.
- CR-04 ✅ No banned words (see `content.md`).

## Non-functional
- NFR-01 ✅ Zero console errors on homepage and every case page.
- NFR-02 ✅ No horizontal overflow at 375, 1024, 1280 and 1366 wide.
- NFR-03 ✅ All text contrast ≥ 4.5:1 (≥ 3:1 large) against the computed background colour; decorative glyphs in `aria-hidden` elements are exempt. Story text is measured against the dark paper; the overlay gradient holds the photo at or below 14% under the text column on desktop and 12% behind the text on mobile, which keeps that measurement honest.
- NFR-04 ✅ No text under 12px; no interactive element under 24px in either dimension.
- NFR-05 ✅ `prefers-reduced-motion` disables GSAP, reveals and the photo transform.
- NFR-06 ✅ Assets served with a one-year immutable cache; HTML not cached beyond defaults.
- NFR-07 ✅ No cookies, no analytics, fonts self-hosted. Third parties: jsDelivr for GSAP on every page, and Google Drive video previews embedded on babylon, filo, religious-robot and shared-canvas.
- NFR-08 ✅ Playwright suite in `tests/` covers FR-01 to FR-70, FR-80, CR-01 to CR-04 and NFR-01 to NFR-05, NFR-07, and passes against the local server (`npm test`, 180 tests across three viewports).
