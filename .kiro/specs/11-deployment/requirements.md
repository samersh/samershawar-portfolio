# Requirements: deployment

1. Pushing to `main` SHALL deploy to www.samershawar.com through Vercel's Git integration within about a minute. No build command.
2. `vercel.json` SHALL set `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin` on all routes and `Cache-Control: public, max-age=31536000, immutable` on `/assets/*`.
3. Because assets are immutable, any changed asset SHALL get a new query string or filename (CSS/JS `?v=`, CV `?v=`, photos by filename). Fonts are served from `/assets/fonts/` under the same rule.
4. `.vercelignore` SHALL exclude `.kiro/`, `docs/`, `tests/`, `tools/`, `drafts/`, `serve.py`, `node_modules/`, `.claude/`.
5. `/hq` SHALL forward, temporarily, to Samer's private page on claude.ai, which only his own sign-in opens. It SHALL NOT appear in a menu, on a page, in the sitemap or in `robots.txt`, and it asks search engines not to list it. Nothing about what is behind it goes in this repo.
6. After each push the maintainer SHALL confirm the new `?v=` on the live homepage and one changed string before reporting done.
