---
name: linkedin
description: Turn Samer's own LinkedIn posts into case study work on samershawar.com - update the case study a post belongs to, or expand it into a new one. Use when he pastes a post, drops in a LinkedIn export, or asks to check his posts.
argument-hint: <paste the post, or leave empty to go through drafts/linkedin/>
---

# From LinkedIn post to case study

What he pasted, if anything: $ARGUMENTS

Read `rules.md` in this folder and `.kiro/steering/content.md` first. `rules.md` is Samer's to change, and it decides.

## 1. Get the posts
- Never open linkedin.com with a browser, script or fetch, not even his own profile. LinkedIn bars tools from copying its pages and can restrict his account for it.
- Pasted a post: save it word for word as `drafts/linkedin/<date>-<two words>.txt`. Put its link and its date (2026-12-08) on the first two lines if he gave them.
- Photos from the post: ask him to add them to `drafts/linkedin/`. A photo is never invented, generated or taken from the web.
- Many at once: LinkedIn, Settings, Data privacy, Get a copy of your data. Put `Shares.csv` from the zip in `drafts/linkedin/`.
- `drafts/` stays private. Nothing in it is ever committed.

## 2. Decide
- `npm run posts` lists what is not handled yet, with the closest case studies. The percentages are a hint: read the post and the page.
- First ask: is this about a project Samer did himself? If not, it is a skip.
- Then pick update, new, skip or hold from `rules.md`, and tell Samer which and why in one line per post before writing.

## 3. Collect the facts
Make a short table for yourself: each thing the post says that the page would use, and the exact words it comes from. Then:
- Check each one against `content.md` and the page. Where they differ, stop on that fact and ask.
- List what the page needs that neither the post, the site nor his files hold. Those are questions for Samer, five at most, the ones that matter most to a hiring manager first. Save them in `drafts/linkedin/questions-<page>.md`.
- Write the page without the missing parts. No placeholder, no "about", no guess.

## 4a. Update a case study
- Change only what the post changes: a stat, a step in the flow, one block, one figure. Leave the rest word for word.
- A result moves to `.vc-stats` only if it is stronger than what is there. Three or four stats, never five.
- The same figure on the homepage card changes with it.

## 4b. Write a new case study
- Follow "New case study" in `structure.md`: copy the closest page, keep its order and classes, add the card, renumber, link it from the previous last page.
- Expand by ordering what is known: the problem, what he did, what happened, what is next. Link the pages on the site it grows out of. Every sentence must trace to the table from step 3.
- `.nav-status` says "In progress" when the project is not finished.
- `python3 tools/build_og.py <page>` makes the preview image.

## 5. Record
- New facts go in the table in `content.md`, with the source "LinkedIn, <date>".
- `npm run posts -- log <id> <update|new|skip|hold> [page]`

## 6. Check, show, and wait
Continue from step 4 of the `feature` skill, on a branch named `post/<page>`: checks, test copy, his yes, live. With the link, send what changed, where each new fact came from, and the questions.
