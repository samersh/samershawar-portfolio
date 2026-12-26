---
inclusion: always
---

# Lessons

Each mistake becomes one line here, or better, a test. Add a line when something broke, got past the checks, or Samer corrected it. Write the rule, then why, then the test that now catches it, if there is one. Remove a line once a test covers it fully.

- Check index 0 explicitly when looking something up by position. `!seen[key]` treated the first photo as unseen and showed it twice. Test: `story.spec.js`, lightbox counter.
- Bump `?v=` on every page in the same commit. Case pages once stayed on an old script. Test: `shell.spec.js`, FR-01.
- Never open a story heading with "Then". Samer: boring. Test: `story.spec.js`, FR-26.
- Do not hard-code how many case studies there are. Four tests had to be edited to add one page. The tests now read the `work/` folder.
- A page can be kept out of search on purpose. `botim.html` says `noindex`; check why before "fixing" it. Test: `search.spec.js`, SR-02.
