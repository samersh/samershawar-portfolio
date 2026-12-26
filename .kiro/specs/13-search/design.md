# Design: search

`tools/seo.mjs` (`npm run seo`) reads each page's title, description and h1 and writes the block between `search:start` and `search:end` in its head, plus `sitemap.xml` and `robots.txt`. `npm run seo:check` fails when anything is out of date; the hook, the suite and GitHub all run it. Never edit the block by hand.

`tools/build_og.py` cuts the preview image from the page's own hero image. It needs Pillow.

- The address used everywhere is `https://www.samershawar.com`, the host the domain redirects to.
- The sitemap has no dates. A date that is not kept true is worse than none.
- `robots.txt` has one rule for everyone. ChatGPT search reads through OAI-SearchBot, which that rule lets in.
- No `llms.txt`: Google says its AI features need no special file or markup beyond good pages.
- Samer's facts in the structured data are written in `graph()` in `seo.mjs`. Change the homepage first, then that.
