# Design: case study pages

`body.case` reuses the homepage's dark tokens (`body.home, body.case { … }` in `site.css`). The visual grammar lives under the "VISUAL CASE STUDIES" comment block:

- `.vc-stats`: a row of `div > b + span`, the number large in Inter Tight, the caption in ink-soft.
- `.vc-block`: `.vc-label` (orange caps), h2, then one of `.vc-cards` (`.vc-card` with an aria-hidden `.vc-ico` glyph, h3, p; `.three` for a three-up grid), `.vc-flow` / `.vc-node` (a left-to-right process), `.vc-ladder` / `.vc-step` (a numbered sequence), `.vc-loop` (a research cycle), `.vc-sub` for a short lead sentence, `.vc-link` for an outbound proof link.
- `.case-figure`: full-width image with a figcaption; `.vc-hero` at the top, `.vc-wide` between blocks.
- `.case-pull`: a blockquote in Inter Tight 800 for the one-line takeaway.
- `.case-next`: dark band with `.next-title`, the whole band is the link.
- `.progress-bar` is created by `main.js` when `.case-hero` exists.
- Video: babylon, filo, religious-robot and shared-canvas embed Google Drive previews in an iframe.
- `.vc-flow small` and `.vc-link span` are 0.75rem (12px); they were 0.72 and 0.7rem until the suite flagged them on 2026-12-23.

History: v1 light prose template with `.case-meta`, `.tldr` and `.case-section` (2026-06 to 2026-12-21); re-skinned to Inter and the dark nav on 2026-12-18; replaced by this template on 2026-12-22 by a separate Claude session (commits 0f4b4e6, f2d63cc, 8d8ba34, 8af74d3).

The icon glyphs in `.vc-ico` are orange on a 14% orange tint (4.08:1). They are `aria-hidden` decoration beside a heading that carries the meaning, so the contrast gate exempts them; if they ever carry meaning, darken the tint or use `--signal-text`.
