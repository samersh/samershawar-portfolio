# Design: the harness

| Part | File | Does |
|---|---|---|
| Commands | `.claude/skills/feature/`, `.claude/skills/linkedin/` | the steps, for Claude Code |
| Post rules | `.claude/skills/linkedin/rules.md` | update, new, skip or hold |
| Posts tool | `tools/posts.mjs` | reads the inbox, hints at the closest pages, keeps the log |
| Inbox | `drafts/linkedin/` | private, git-ignored |
| Log | `.kiro/linkedin-log.json` | decisions, without post text |
| Hook | `.githooks/pre-push` | runs the checks, stops a bad push; on after `npm run setup` |
| GitHub | `.github/workflows/tests.yml` | the same checks on every branch |
| Lessons | `.kiro/steering/lessons.md` | mistakes turned into rules or tests |

## Why posts are pasted
Looked into on 2026-12-26:
- LinkedIn's robots file bars tools from its pages. Its User Agreement (8.2, read in a third party's summary, since the page itself refuses tools) also bars copying them with scripts, own posts included.
- LinkedIn's own API for a member's data only gives access to members in the EEA and Switzerland.
- The data export is allowed and holds every post, but Samer has to request it each time.
- LinkedIn's weekly recap mail says how many views his posts got, not what they say. A jump is a good reminder to paste a post.

## Why a git hook
A git hook stops every push from the copy of the repo it is turned on in, whether Samer, Claude Code or another tool pushes. A Claude Code hook would only see Claude's own pushes. `git push --no-verify` skips it, which is why GitHub runs the checks too.

## Why the ids come from the words
The same post pasted today and exported next month has a different link format and date format, but the same words.
