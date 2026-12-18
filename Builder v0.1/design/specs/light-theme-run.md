# Light theme run (overnight, Mon 2026-12-21)

Grant, 2026-12-18: "Add light and dark to design engineering scope so the pictures switch with the web page selector." Then: "Put the light mode in the overnight scope on monday." The Project_Iron run queue (`docs/run-queue.md`) starts this run Monday 2026-12-21 at 9:00 PM Central, before anything else in that queue.

Everything this run decides is **Draft (not yet approved by Grant)**. Grant reviews it in the pull request. Nothing merges without him.

## Goal

The prototype (`design/exports/`) works in light and dark. The promo site's pictures switch when a visitor uses the page's light/dark button. On phones, the promo site shows the prototype's phone screens (LT6).

## Setup

- Repository `GrantBlock/designengineering-ai` (private). Read `CLAUDE.md`, `Builder v0.1/CLAUDE.md`, `design/DESIGN-SYSTEM.md`, `design/system-kit/README.md` and `tokens.json`, `design/specs/promo-site-build-plan.md` (sections 2 and 7) and `promo/README.md`.
- `git fetch --all`. Cut `deai/light-theme` from `origin/development` and merge any remote branch with unmerged work from Grant's sessions (Branch sync in `Builder v0.1/CLAUDE.md`). Push it, and stop at once if the push fails. Write the start time in `design/specs/light-theme-run.md` under "Run log".
- One session. Planner plus subagents as the Project_Iron queue runs (Coder Opus, Tester and Reviewer Sonnet). Commit and push after every task.

## Board

| # | Task | Done when |
|---|---|---|
| LT1 | Light token set in `system-kit/tokens.json` beside graphite: canvas, surface, surface-raised, hover, field, text, muted, placeholder, border, steel-blue fill and steel-blue-text. Steel Blue stays the only brand color. | Every text/ground pair reaches 4.5 to 1 (3 to 1 for large text and icons). A table of the pairs and ratios goes in this file. |
| LT2 | Shared shell (`exports/shared/shell.css`, `shell.js`) reads colors from CSS variables, with `html[data-theme=light]` overrides. The theme comes from `?theme=light` or `dark` first, then localStorage `de-theme` (the same key the promo site uses), then dark. (A) A Light/Dark row on the Preferences page sets it. | Every page in `exports/` opens in both themes with no unreadable text or leftover dark panels. |
| LT3 | Page-level colors: find the hard-coded colors in the page files and move them onto the variables. 3D renders (`shared/renders/`) take a light background in light. Status colors keep their meaning in both themes. | A Playwright sweep of every page in both themes. Screenshots go to the run's scratch folder, not the repository. |
| LT4 | Capture (`promo/capture/capture.js`): every shot is taken in both themes. Dark keeps the current names (`a1-web.webp`). Light adds `-light` (`a1-web-light.webp`). `shots.json` lists both. The redaction and the banned-word check run on both. | A full capture run passes its check. |
| LT5 | Promo pages (`index.html`, `contact.html`): pictures swap with `data-theme`, light shots in light, dark shots in dark, with no layout shift. The hero demo video stays dark (A) unless `capture/record-demo.js` can record a light copy in the same run. | Checked with a Playwright test at 1440 and on iPhone 15 (zoom layout). The light/dark button swaps every picture. |
| LT6 | Phone screens on the phone site (I12, Grant 2026-12-18: "Add to Monday"). The capture script takes each promo shot again in the prototype's phone layout (iPhone 15), named `-phone` (`b2-ask-phone.webp`, plus `-phone-light`). Under `html.zoom` the page shows the phone shots, sized to sit in the desktop layout's picture slots. A section with no phone screen in the prototype keeps the desktop shot, and the run lists those sections in this file. | iPhone 15 test: every picture on the phone site is a phone screen or listed as missing. Desktop is unchanged. |
| LT7 | Logs: the light tokens and the theme rule go to `DESIGN-SYSTEM.md` as Draft lines. Grant's 2026-12-18 decisions are already logged. One draft pull request from `deai/light-theme` into `development`, listing what Grant has to check. | The pull request is open and not merged. |

## Rules

- Follow `Builder v0.1/CLAUDE.md`. No "~" on numbers. Mark assumptions (A) and placeholders [brackets].
- Promo pictures are real prototype screenshots, redacted only in the browser and never edited by hand. No pricing, plan names, "free", Grant's name, email addresses or phone numbers in any shot or page.
- Don't touch the prototype Worker, the root `wrangler.jsonc` or the promo Worker. No deploys.
- Never merge, force-push or delete branches. Pull requests go into `development`, never `main`.
- Stop starting tasks at 8:30 AM Central and finish by 9:00 AM. At a usage limit, park and push. The queue's hourly wake resumes the run.
- Report: one sprint summary per 5-hour window on Project_Iron issue #2, in the queue's report format. Name the project "Design Engineering light theme" and leave out repository details beyond that name (Project_Iron is public).

## Run log
