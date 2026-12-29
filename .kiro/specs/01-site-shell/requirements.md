# Requirements: site shell

## Introduction
The shell is everything every page shares: tokens, type, nav, favicon, footer grammar and the cache-busting convention. It is what makes 16 pages read as one site.

## Requirements

### R1. One stylesheet, one script
**User story:** As the maintainer, I want one CSS and one JS file so a change ships everywhere at once.
1. WHEN any page loads, THE SYSTEM SHALL request exactly `css/site.css?v=N` and `js/main.js?v=gN`. (FR-01)
2. The N on the homepage SHALL equal the N on all 16 case pages and every workshop page.
3. WHEN either file changes, the maintainer SHALL bump N on every page in the same commit.

### R2. Token system
**User story:** As a reader, I want the homepage and case pages to feel like one site.
1. `:root` SHALL define the light set; `body.home` and `body.case` SHALL redefine the same names for dark. Every page is dark today.
2. Orange SHALL exist as `--signal`, `--signal-text` and `--signal-deep` with the contrast roles in `tech.md`.
3. No component SHALL flip the token set except by the documented `body.home` rule. (FR-32 forbids a light band on the homepage.)

### R3. Navigation
1. Every page SHALL render `nav.site-nav`: signature logo linking to the homepage and section links. The homepage adds an orange `.nav-cta` pill, "Let's talk", that jumps to `#contact` and shares the links' text baseline. It is not a mailto: that does nothing for a visitor with no mail app. (FR-02)
2. Homepage links SHALL be Story, Work, Workshops, Writing, Contact. Case pages SHALL be Work, Story, Contact plus a "Case study" status. (FR-05)
3. WHEN a homepage section crosses the band 30% to 40% from the top, its link SHALL gain `.active`. (FR-03)
4. The nav CTA SHALL use `--signal-deep` so white text meets 4.5:1.

### R4. Tab identity
1. Every page SHALL link `/favicon.ico` (16, 32, 48), `/assets/favicon.svg`, `/assets/apple-touch-icon.png` and set `theme-color #161616`. (FR-04)
2. The 16 to 48px marks SHALL show only the S flourish of the signature; larger marks SHALL show the full signature on the dark tile with the orange dot.

### R5. Section heads
1. Each homepage section SHALL open with `.sec-head`: an uppercase orange label and an h2 carrying `data-ghost`, which renders an outlined ghost title behind it on viewports above 720px.
