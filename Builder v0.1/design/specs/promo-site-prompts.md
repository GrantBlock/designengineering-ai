# Promo Site: Prompts

Status: **Draft (not yet approved by Grant)** · Created 2026-12-16

Copy one prompt into a new Claude Code session on `GrantBlock/designengineering-ai`. Run them in order; each one stops for Grant's approval. The plan they follow is `promo-site-build-plan.md` in this folder. Run phase 0 first: phases 1 to 7 need its answers.

Every prompt assumes the session follows the root `CLAUDE.md` (branch sync first). None of them opens a pull request.

---

## Phase 0: Decisions

```text
Read "Builder v0.1/design/specs/promo-site-build-plan.md", section 3 (Where it lives).
For each row, give me the question, two options with the trade-off in one line each, and your
recommendation. Keep it short enough to read on a phone. Ask me the six questions together.
After I answer, add each answer to section 3 and to the log in section 7 as a dated
[stated] line. Change nothing else. Commit and push to the session branch.
```

## Phase 1: Capture pipeline

```text
Build phase 1 of "Builder v0.1/design/specs/promo-site-build-plan.md" (read sections 2, 3 and 5).
Goal: one command rebuilds every promo screenshot from the current prototype in
"Builder v0.1/design/exports/" at the latest origin/development.

1. Write a Playwright capture script in the promo folder from section 3. Serve the
   prototype files to the browser through page.route on a made-up origin
   (http://app.local/), not a background server. The prototype loads Three.js 0.184.0,
   React and Babel from unpkg.com; install those exact versions from npm and answer the
   unpkg requests from node_modules, so capture works where unpkg is blocked.
2. Capture every shot in section 5: desktop 1440x900 at 2x, phone as iPhone 15. Take crops
   from named elements, not pixel boxes. Save PNG originals and WebP copies.
3. Redact at capture time by changing page text in the browser only, never the prototype
   files: sidebar footer name and plan, P15 name and sign-in location (use the demo name
   from section 3).
4. Write shots.json: file, page, state, crop, size, section.
5. Add a check that fails if captured text contains Pro, Starter, Turbo, $, free, or Grant's
   name, and lists any [bracketed] placeholders it finds.
6. Make a contact sheet image of all shots and send it to me.
Stop there. Tell me in a few lines what you built, what failed, and which placeholders the
check found. Commit and push to the session branch.
```

## Phase 2: Skeleton

```text
Build phase 2 of "Builder v0.1/design/specs/promo-site-build-plan.md".
Read "Builder v0.1/design/DESIGN-SYSTEM.md", "Builder v0.1/design/system-kit/tokens.json"
and Part 2 of "Builder v0.1/design/research/kivo-teardown/index.html".
Make the two pages (main and contact) as static HTML in the promo folder: floating pill nav
with Book a demo, every section from the plan's section 5 in order with its heading and a
grey placeholder box where each shot goes, and the footer. Graphite theme, Overpass and
Overpass Mono from system-kit/fonts, Steel Blue as the only accent, ExtraBold uppercase
headlines in one colour. No pricing, plan names or "free" anywhere.
Check at 360, 720 and 1440 wide: no sideways scroll. Send me phone and desktop screenshots.
Stop for my review. Commit and push to the session branch.
```

## Phase 3: Sections (run once per group)

```text
Build phase 3 of "Builder v0.1/design/specs/promo-site-build-plan.md" for sections [list,
for example 0 to 3]. Use the copy in Part 2 of
"Builder v0.1/design/research/kivo-teardown/index.html" and the approved discipline tasks
there. Pictures come only from shots.json; if a shot is missing, add it to the capture
script and re-run capture, never draw or edit a picture by hand. Show the palletizer
retrofit cell with the prototype's own render (exports/shared/renders).
Send me phone and desktop screenshots of each finished section. Stop for my review.
Commit and push to the session branch.
```

Suggested groups: 0 to 3, then 4 to 5, then 6 to 9, then 10 to 11, then 12 to 19.

## Phase 4: Motion

```text
Build phase 4 of "Builder v0.1/design/specs/promo-site-build-plan.md":
1. Hero demo: cycles through the real shots (P01 request, P03 answer with sources, P19 row
   moving from Quoting to Sold) with a steel blue highlight on the part that changes.
2. Scroll story: the visual stays pinned while the four steps scroll past and swap the shot.
3. Discipline cards: pinned sideways scroller, 01 / 05 to 05 / 05, with Previous and Next
   buttons and arrow keys.
4. The palletizer cell turns slowly in the hero, hub, final call to action and contact page.
No animated filters or blend modes. Under prefers-reduced-motion everything is still: first
frame of the demo, steps stacked, cards in a normal row, cell not turning.
Record a short scroll video or a series of screenshots on a phone size and send it.
Stop for my review. Commit and push to the session branch.
```

## Phase 5: Contact page and email

```text
Build phase 5 of "Builder v0.1/design/specs/promo-site-build-plan.md".
Contact page: logo and Back link, eyebrow, headline "See it run on your own projects.",
one paragraph, three promise cards around the palletizer cell (A walkthrough on your own
files; Watch a quote built from a real job; A reply within one business day), form card
with name, company, work email, discipline (Mechanical, Electrical, Controls, Software,
Manufacturing) and "What do you want to see?", and Send request.
Add the Worker route that emails the request to Grant using the email method from section 3.
The address must come from a Worker secret or environment setting; check that it appears in
no file in the repository or the built site. Add the spam check from section 3. Show the
confirmation inside the card, with no page change.
Tell me exactly what I need to set up in Cloudflare (address verification, secret name) as
numbered steps. Stop for me to send a test request. Commit and push to the session branch.
```

## Phase 6: QA

```text
Run phase 6 of "Builder v0.1/design/specs/promo-site-build-plan.md" on both promo pages:
re-run capture and its check; widths 360, 390, 720, 1024, 1440; keyboard-only pass; focus
rings; colour contrast against tokens.json; reduced motion; Lighthouse performance and
accessibility on phone; every link and button; pricing words and personal info in the built
files. Write the results as a table in the plan's log with pass or fail for each. Fix what
fails, then report what you fixed and anything you could not. Commit and push to the session
branch.
```

## Phase 7: Preview

```text
Run phase 7 of "Builder v0.1/design/specs/promo-site-build-plan.md": deploy the promo site
to its Cloudflare preview behind Cloudflare Access, as decided in section 3. Do not touch the
prototype Worker or any custom domain. Give me the preview URL and what I need to do to log
in. Log it in the plan. Commit and push to the session branch.
```

---

## Refresh pictures after prototype changes

Use any time after Grant changes the prototype.

```text
Refresh the promo screenshots. Run branch sync, then the capture script from phase 1 of
"Builder v0.1/design/specs/promo-site-build-plan.md" against the latest origin/development.
Run its check. Send me a contact sheet that puts the old and new version of each changed
shot side by side, and list shots that are new, changed, unchanged or failed. If a section
now shows something the promo copy no longer describes, list it. Do not change the copy.
Commit and push to the session branch.
```

Draft (not yet approved by Grant): add "refresh promo pics" to `shortcuts.md` as the phrase for this prompt.
