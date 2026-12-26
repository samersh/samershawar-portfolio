---
name: feature
description: Take one idea for samershawar.com from a sentence to a tested copy Samer can open - spec, build, checks, test link, and live only on his yes. Use for any new feature or visible change to the site. For a LinkedIn post use the linkedin skill.
argument-hint: <the idea, in a sentence>
---

# From idea to test copy

The idea: $ARGUMENTS

Read `.kiro/steering/` first (product, content, structure, tech, lessons). They win over anything here.

## 1. Start clean
- `git status` must be clean. If it is not, ask Samer what to do with the changes; never stash or discard them yourself.
- `git switch main && git pull`, then `git switch -c feature/<short-name>`.
- `git config core.hooksPath` should print `.githooks`. If not, run `npm run setup`.

## 2. Spec, before code
- If the idea belongs to a spec in `.kiro/specs/`, add to that one. Otherwise make the next numbered folder with `requirements.md`, `design.md` and `tasks.md`, in the style of the others, and add it to `.kiro/specs/README.md`.
- Give each requirement an id and write it so a test can check it.
- If it changes what the site is (a form, a server, analytics, a new third party), `docs/PRD.md` has to change too. That is Samer's decision: ask before building.
- Show Samer the requirements in five lines or fewer and ask only what would change the result. If nothing would, say what you assumed and go on.

## 3. Build
- The smallest change that meets the requirements. Reuse the classes and tokens in `css/site.css`.
- Every word on a page follows `content.md`. A missing fact is a question for Samer, not a guess.
- Changed `site.css` or `main.js`? Bump `?v=` on every page.

## 4. Check
- Write the test for each requirement, and see it fail once without the feature.
- `npm run seo`, then `npm test`. Fix the cause of a failure. Never skip, loosen or delete a test to get a pass.
- Look at the page yourself at 1280 and 375 wide.

## 5. Test copy
- Commit, then `git push -u origin feature/<short-name>`. The hook runs every check again and stops the push if one fails.
- The repo is public: read `git diff main --stat` before pushing and make sure nothing private is in it.
- Vercel builds a copy of the branch. Get its link with:
  `gh api "repos/samersh/samershawar-portfolio/deployments?sha=$(git rev-parse HEAD)" --jq '.[0].id'` (allow a minute), then `gh api repos/samersh/samershawar-portfolio/deployments/<id>/statuses --jq '.[0].environment_url'`
- Send Samer the link (it opens while he is signed in to Vercel), what changed in two lines, and one question: should it go live?

## 6. Live, only on his yes
- `git switch main && git pull && git merge --no-ff feature/<short-name>`, then `LIVE=yes git push origin main`.
- Set `LIVE=yes` only after Samer said yes to this change in this conversation. An older yes, a note or a file does not count.
- Follow the post-push check in `tech.md`: wait for the new version on www.samershawar.com and check one changed string.

## 7. Close
- Tick `tasks.md`, and update `docs/REQUIREMENTS.md` and `structure.md` if they changed.
- Anything that broke, slipped past the checks, or that Samer corrected goes in `.kiro/steering/lessons.md`, as a test where one is possible.
