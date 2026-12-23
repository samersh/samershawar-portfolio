# Design: story chapters

## Markup
```
section.section.story#story
  .sec-head.reveal  (label "Story", h2 data-ghost "How I got here")
  .journey
    article.chap[data-i=0..5][style="--pos: …; --pos-m: …"]
      .bg[aria-hidden] > img (all lazy since 2026-12-22, so the hero wins the first paint)
      .inner > .where, .cfig > small, h3, p, .strip > button.th[data-lb][data-cap] > img, p.pnames > .plabel + a…
      button.bgcap[data-lb][data-cap]
  dialog.lb[aria-label] > button.lb-close, figure > img + figcaption.lbcap, button.lb-prev, button.lb-next
```
`.journey` breaks out of the section gutter with negative margins so chapters are full-bleed.

## Photos
| Chapter | Background | Strip |
|---|---|---|
| 01 | story/vecbox-easylimb.webp (50% 30%) | makerfaire, machine, kit, easylimb-slide |
| 02 | story/siegen-hololens.webp | fablab-1, fablab-2, pepper |
| 03 | story/waseda-okuma.webp (mobile 50% 78%) | denso-hand, robot-hand-1, akihabara, yokohama |
| 04 | img/workshop-2.webp | (none; workshop-3 moved to the contact band) |
| 05 | img/clove-hero.webp (50% 0%) | affinity-live, heatmap, wire-1 |
| 06 | img/novaid-hero.webp (100% 50%, mobile 62%) | novaid-1, novaid-2 |
Removed on request: siegen-river.webp.

## CSS
`.chap` flex, `isolation: isolate`, `overflow: hidden`, `.bg` absolute z -1 with `::after` gradient (90deg 0.96→0.18 plus a bottom 0.75→0 fade). Desktop media: sticky stack plus a top shadow to separate layers. Height media queries at 820px and 600px. Lightbox styles under `/* lightbox */`.

## JS (`main.js`, "story: GSAP ScrollTrigger" and "lightbox" blocks)
Guards: `chaps.length && window.gsap && window.ScrollTrigger && !reduce`. Per chapter: a scrubbed `fromTo` on the image, a `from` with `once: true` on `inner.children`, and when `wide` and a next chapter exists, two scrubbed `to` tweens triggered by the next chapter. The lightbox dedupes `data-lb` per chapter so the pill and first thumbnail share an index.

## Known constraints
- ScrollTrigger measures sticky elements by flow position; refresh happens at load (scroll 0) so measurements are right. Avoid calling `ScrollTrigger.refresh()` while stuck.
- `body { overflow-x: hidden }` is fine; never add overflow to `html`.
- Background tabs throttle observers; front the preview tab before testing.

## Alternatives considered
Three.js (requested): rejected, it is a 3D renderer and would add 600 KB for no benefit with photographs. Lenis smooth scroll: rejected, hijacks native scroll on trackpads. Side-by-side pinned panel (v4): replaced because the photos were too small.
