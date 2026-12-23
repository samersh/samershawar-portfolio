# Design: hero

`header.hero#top` inside `body.home`. Grid `1.05fr 1fr`, gap 0, left padding `var(--gutter)`, right column `img` (WebP, with a 760px `srcset` variant for phones) with `object-fit: cover` and a left-edge gradient into paper so the photo dissolves toward the text. Name at `clamp(3.4rem, 8vw, 6.6rem)`, Inter Tight 800, letter-spacing -0.04em, line-height 0.95. Lede 1.15rem ink-soft, max 30rem. Buttons: `.btn.fill` uses `--signal-deep`, hover `--signal`; `.btn.ghost` has a 1px line-2 border.

History: v1 WebGL hero, v2 Higgsfield cinematic video hero (two loops still in `assets/video`), v3 portrait hero. The video code in `main.js` is guarded on `.hero-video` and inert.
