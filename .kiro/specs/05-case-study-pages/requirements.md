# Requirements: case study pages

## Introduction
Sixteen pages, one template. Rebuilt on 2026-12-22 as visual-first: a hero image, the outcomes as big figures, then short labelled blocks that use cards, flows, ladders and loops instead of long prose. Same dark tokens and type as the homepage.

### R1. Template
1. Each page SHALL be `body.case > main.vcase` and follow this order: `nav.site-nav` (Work, Story, Contact, plus a `.nav-status` word: "Case study" on the strongest pages, "Earlier work" for older projects, "Independent study · 2026" for botim), `.case-hero` with `.crumbs` (first crumb links to `../index.html#work`), h1 and `.dek`, a `figure.case-figure.vc-hero`, a `.vc-stats` strip with three or four `<b>` figures, at least three `.vc-block` sections each opened by a `.vc-label` and most by an h2, at least one more `.case-figure`, a `.case-pull` quote, a `nav.case-next` to the next project (botim excepted), `footer.mini-footer`. (FR-40)
2. A reading progress bar SHALL track scroll at the top of the page.
3. Pages SHALL use the dark token set: body background `#161616`, white headings, orange crumbs and labels.
4. The page `<title>` SHALL be "Project · Category · Samer Shawar".
5. Images SHALL be WebP with meaningful `alt` text.

### R2. Content
1. Figures in `.vc-stats` SHALL match `content.md`.
2. Novaid's stats SHALL state the MVP is pre-launch and SHALL not use "shipped", "live" or "launched to customers".
3. No em dashes. (CR-01)
4. Every `.case-next` link SHALL resolve to an existing page.

### R3. Inventory
athena, babylon, botim, castle-defender, clove, filo, first-aid-robot-arm, glimpses-from-palestine, home-gate, lemonada, metoo, modeling-ui, novaid, religious-robot, sensory-box, shared-canvas. (FR-41)
