# Design: workshops

- Pages live in `workshops/`, not `work/`, so the case study count, numbering and "next case study" chain stay about projects.
- The page reuses the `vc-*` blocks. New in `site.css`: `.ws-list` and `.ws-card` (a wide card, image beside text, stacked under 900px), `.vc-flow.four` (steps in rows of four), and `.vc-media img`.
- One wide card per workshop reads well with one entry and with five. A grid of three would look empty today.
- The large image is the opening slide. `build_og.py` cuts the link preview from it, so a shared link never shows the students.
- `tools/seo.mjs`, `tools/posts.mjs` and `tools/build_og.py` read both folders. In the LinkedIn log a workshop page is written `workshops/<name>`.
