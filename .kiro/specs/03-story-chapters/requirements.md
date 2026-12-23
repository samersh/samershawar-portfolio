# Requirements: story chapters

## Introduction
The centrepiece. Six full-screen photo chapters in the order Samer lived them, text over the photo, every photo enlargeable. On desktop the chapters stack as the reader scrolls. Reference: startersites.io/blocksy/persona, then Samer's own direction "story flow with big background pictures".

### R1. Chapters and order
1. THE STORY SHALL contain exactly six `article.chap` in this order with these location labels: 01 Palestine, 02 Siegen, Germany, 03 Tokyo, Japan, 04 Jerusalem, 05 Clove Digital, 06 Doha, Qatar. (FR-20)
2. Each chapter SHALL contain: `.bg img`, `.where`, `.cfig` with a `small` caption, `h3`, one `p`, `.strip` of `.th` buttons, `.pnames` proof line, and a `.bgcap` caption pill. (FR-21)
3. Figures and captions are fixed: 1st / hackerspace in Palestine; ACM 2025 / peer-reviewed paper; 2 / continents, one robot; 10 / designers mentored; 40% / faster key tasks in tests with 8 sellers; 6 / 6 / completed CPR guidance, about 30% faster.
4. Headings SHALL chain (CR in `content.md`); none SHALL begin with "Then" and no opener SHALL be used more than twice. (FR-26)

### R2. Desktop stacking
1. WHEN the viewport is ≥ 981px wide and > 600px tall, each `.chap` SHALL be `position: sticky; top: 0; height: 100svh`, so chapter n+1 slides over chapter n. (FR-22)
2. WHEN the viewport is ≤ 820px tall, type and thumbnails SHALL shrink so the text block fits inside the chapter with no clipping (inner height < viewport height).
3. WHEN the viewport is ≤ 600px tall, chapters SHALL not stick.

### R3. Motion
1. WHEN GSAP and ScrollTrigger are present and reduced motion is off: the photo SHALL drift 5% vertically across the chapter's scroll range at scale 1.12; the inner children SHALL rise 36px and fade in once when the chapter top passes 55% of the viewport (70% on mobile); on desktop the covered chapter's text and pill SHALL fade to 0 and lift 40px while the next chapter travels from the bottom to 35% of the viewport, and its photo SHALL scale to 1.22. (FR-23)
2. WHEN GSAP is absent or reduced motion is on, THE SYSTEM SHALL render every chapter at full opacity with the photo at a static scale. (FR-24)

### R4. Lightbox
1. Every `.th` and `.bgcap` SHALL carry `data-lb` (WebP image URL) and `data-cap` (caption). (FR-25)
2. WHEN one is activated, `dialog.lb` SHALL open with `showModal()`, show the photo at most 92vw by 82vh, the caption, and "n / total" when the chapter has more than one photo.
3. The group SHALL be the chapter's unique photos in DOM order, each photo once; the pill opens the entry of the photo it shows. The counter for the first photo reads 1. (A falsy-index bug here was caught by the suite on 2026-12-23: the first photo was pushed twice and opened at the end.)
4. Previous/next buttons SHALL be 44px, disabled at the ends; ArrowLeft/ArrowRight SHALL step; Escape and a click on the backdrop SHALL close.
5. WHILE open, `html` overflow SHALL be hidden; on close it SHALL be restored and the image `src` cleared.

### R5. Mobile
1. Below 981px chapters SHALL be `min-height: 100svh`, column layout, photo visible above the text (`padding-top: 38svh`), caption pill after the text. (FR-27)
2. Per-chapter crop SHALL be set with `--pos` (desktop) and `--pos-m` (mobile) inline custom properties.

### R6. Legibility over photos
1. The overlay under the text column SHALL be at least 0.86 alpha of paper across the first 36% of the width on desktop and at least 0.88 alpha across the bottom 42% on mobile, so white and ink-soft text meet 4.5:1 regardless of the photo.
