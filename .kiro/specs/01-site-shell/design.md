# Design: site shell

## Tokens
Defined once in `css/site.css` lines 1 to 60 (`:root`) and the `body.home` block. Paper `#161616`, paper-deep `#1f1f1f`, ink white, ink-soft `#c9c5bd`, ink-faint `#9a968e`, hairline 9% white. Light set: paper white, ink `#0c0c0c`, hairline 10% black.

## Type
Inter Tight 800 for display at `clamp()` sizes; Inter 400/500/600 for body at 17px/1.6. Both are self-hosted variable WOFF2 files in `assets/fonts/` (Latin and Latin-ext subsets), declared at the top of `site.css` and preloaded. Labels: Inter 600, 0.78rem, 0.12em tracking, uppercase, orange.

## Nav
Fixed, 62px tall, `--nav-bg` at 88% with backdrop blur. Signature PNG inverted via CSS on dark. Active state is a 2px orange underline. On case pages the "Case study" status has an orange dot.

## Favicon pipeline
Generated from `assets/img/signature.png` with Pillow: alpha crop, white recolour, 22% rounded dark tile, orange dot at 8.5% of the tile. Small sizes crop the leftmost 16% of the signature (the S) and dilate strokes (MaxFilter 21/13/9 at 16/32/48). Regenerate by re-running the recipe recorded in the 2026-12-20 session if the signature changes.

## Cache busting
Manual query strings. A grep for `site.css?v=` across `index.html work/*.html` must return one distinct value.

## Ghost titles
`.sec-head h2[data-ghost]::before` draws `attr(data-ghost)` at 2.1em, transparent fill, 1px white stroke at 7%, positioned 0.62em above. Hidden under 720px.
