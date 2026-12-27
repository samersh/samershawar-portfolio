# Requirements: the harness

## Introduction
One way to get from an idea, or from a LinkedIn post, to a tested copy of the site. Samer asked for it on 2026-12-26: a harness for making features, which also takes his LinkedIn posts, updates the case study a post belongs to, or expands it into a new one.

### R1. Idea to test copy
1. `/feature <idea>` in Claude Code SHALL lead from the idea to a spec, a build, tests, a test link, and a question to Samer, in that order.
2. Nothing SHALL reach `main` before Samer says yes to that change.
3. WHEN something breaks or Samer corrects it, a line SHALL be added to `.kiro/steering/lessons.md`, or a test.

### R2. Checks before a push
1. WHEN a push starts, the search check and the test suite SHALL run, and a failure SHALL stop the push. (HR-04)
2. A push to `main` SHALL also need `LIVE=yes`. (HR-04)
3. The same checks SHALL run on GitHub for every branch, so a push from a copy without the hook is still checked.

### R3. LinkedIn posts
1. Posts SHALL come in as pasted text or as `Shares.csv` from LinkedIn's data export. The harness SHALL never open linkedin.com. (HR-01)
2. WHEN a post is new, the harness SHALL show the closest case studies and workshop pages as a hint. (HR-02, HR-05)
3. The harness SHALL not use every post. Only a post that talks about a project Samer did himself, or a workshop he ran himself, SHALL reach the site: a project as a case study, a workshop as a page in `workshops/` (spec 14). Every other post SHALL be skipped. (Samer, 2026-12-26 and 2026-12-27)
4. The choice between update, new, skip and hold SHALL follow `.claude/skills/linkedin/rules.md`, which Samer can edit.
5. A handled post SHALL not come back; a held one SHALL. (HR-03)
6. Each new fact on a page SHALL come from the post, the site or Samer. A gap SHALL become a question to him.
7. Post text and questions SHALL stay in `drafts/`, which is not committed: the repo is public. Only the post's id, date, link and decision are logged. (HR-03)
