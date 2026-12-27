# Product Requirements Document: samershawar.com

Version 5, as built on 2026-12-22. Owner: Samer Shawar. This document is written retroactively to match the live site and is the source the specs in `.kiro/specs` derive from.

## 1. Problem
Senior product design roles at large technology companies are decided in the first minute a hiring manager spends on a portfolio. Samer's background is unusual (hackerspace founder, HCI researcher, robotics, teaching, B2B SaaS, health-tech founder) and a conventional grid of thumbnails hid the arc and buried the outcomes. The previous site also carried unverifiable claims, inconsistent numbers and a light/dark split that read as two websites.

## 2. Goal
A single-page story that a hiring manager can read in one scroll, followed by three case studies with verified outcomes, with a path to email in one click from anywhere.

Success looks like: a reader can answer "what has this person shipped, what did it change, and where did they learn to work this way" without opening a case study, and then opens one anyway.

## 3. Audience and jobs
| Reader | Job to be done | Must see within 30 s |
|---|---|---|
| Hiring manager | decide whether to interview | the arc, one shipped outcome with a number, the Novaid story |
| Recruiter | match against a JD | years, tools, location, CV download |
| Founder / collaborator | reconnect, refer | the story, the email |

## 4. Scope
In: homepage (hero, story, selected work, workshops, kind words, writing, contact), 16 case study pages, one page per workshop, CV, favicon and tab identity, accessibility and performance gates, Playwright regression tests, Vercel deployment.
Out: CMS, blog, forms, analytics UI, theme toggle, partner logos, multi-language.

## 5. Principles
1. Story before work. The reader meets the person, then the proof.
2. One number, one place. A figure appears once, where it was earned.
3. Nothing invented. Every claim traces to `content.md`.
4. One world. Dark everywhere since 2026-12-22, same type, same orange, same nav.
5. Works without JavaScript. Motion is an enhancement; content never depends on it.
6. Verified before pushed. The checklist in `tech.md` runs on every change.

## 6. Features (summary; each has a spec)
| # | Feature | Spec |
|---|---|---|
| 01 | Site shell: nav, footer, tokens, type, favicon | `.kiro/specs/01-site-shell` |
| 02 | Hero | `02-hero` |
| 03 | Story chapters: six full-screen photo chapters, stacking scroll, lightbox | `03-story-chapters` |
| 04 | Selected work: three featured cards, eleven more | `04-selected-work` |
| 05 | Case study pages: visual-first dark template, 15 pages | `05-case-study-pages` |
| 06 | Kind words: three quotes, partner list | `06-kind-words` |
| 07 | Writing: ACM paper, four Medium articles | `07-writing` |
| 08 | Contact band and footer | `08-contact` |
| 09 | CV generation | `09-cv` |
| 10 | Quality gates: accessibility, performance, verification, Playwright | `10-quality-gates` |
| 11 | Deployment and caching | `11-deployment` |
| 12 | Harness: idea or LinkedIn post to a tested copy | `12-harness` |
| 13 | Search: link previews, structured data, sitemap | `13-search` |
| 14 | Workshops: homepage section, one page per workshop | `14-workshops` |

## 7. Non-functional requirements
- Accessibility: WCAG 2.1 AA contrast; text at or above 12px; targets at or above 24px; keyboard-operable lightbox; reduced-motion honoured.
- Performance: no framework, one CSS and one JS file plus GSAP from CDN; self-hosted fonts, preloaded; images WebP, at most 1800px on the long side, story photos lazy; assets immutable-cached for a year.
- Compatibility: evergreen Chrome, Safari, Firefox, Edge; iOS Safari 15.4+ (needs `<dialog>` and `svh`).
- Privacy: no cookies, no analytics scripts. Third parties: jsDelivr for GSAP, and Google Drive video previews in iframes on four older case pages (babylon, filo, religious-robot, shared-canvas).
- Security headers: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.

## 8. Content model
The story is six chapters in lived order, each with: location label, big figure, heading, one paragraph, a strip of clickable photos, a proof line linking to case studies. The homepage repeats no figure across chapters, the Selected Work cards and the footer.

## 9. Decisions log
| Date | Decision | Why |
|---|---|---|
| 2026-10 | Featured trio fixed: Novaid, Clove, 3D Modeling UI | strongest product-design fit; Athena, Glimpses rejected as leads |
| 2026-11 | Hero video removed, portrait hero | video read as generic; portrait reads as a person |
| 2026-12-18 | Persona-style dark homepage, story before work | reference: startersites.io/blocksy/persona |
| 2026-12-19 | Numbers strip removed, methods removed from chapters | each number appeared three times |
| 2026-12-20 | Story rebuilt as six full-screen photo chapters with GSAP | Samer: "story flow with big background pictures"; Three.js declined as the wrong tool |
| 2026-12-20 | Work band kept dark | light band read as a different website |
| 2026-12-20 | Favicon from the signature; S flourish at small sizes | full signature illegible at 16px |
| 2026-12-21 | Headings chained, no repeated "Then" | Samer: boring |
| 2026-12-21 | MIS degree added to story and CV | Samer |
| 2026-12-22 | WebP images, self-hosted fonts, case pages dark and rebuilt as visual-first (stats, cards, flows) | a separate Claude session, commits 0f4b4e6 to 8af74d3 |
| 2026-12-26 | Harness for features and LinkedIn posts; search basics as its first feature | Samer: "build my own harness for making features and create a strong SEO" |
| 2026-12-23 | Specs, steering and a Playwright suite written for the built site | Samer: spec-driven development. First run found a lightbox bug (first photo opened at 6 / 6, duplicated in the group) and a cache-version mismatch between homepage and case pages; both fixed |

## 10. Open items
- CV does not mention Novaid. Hiring managers reading both will notice.
- Tokyo chapter figure "2 continents, one robot" is playful next to the others; Samer has not ruled on it.
- `work/botim.html` exists but is not linked from the homepage. Decide: link it as a 15th card or delete it.
- Two Higgsfield hero videos (3.2 MB) remain in `assets/video` unreferenced.
- 22 MB of JPEG originals remain next to the WebP files, unreferenced by any page. Delete them or move them out of the deploy (they are served but never requested).
- The 2026-12-22 case page rewrite has not had a content pass against `content.md`; the featured three were spot-checked (Novaid: 6/6, ~30%, pre-launch; all correct).
- Higgsfield Plus trial auto-renews unless cancelled.
