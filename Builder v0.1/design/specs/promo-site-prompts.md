# Promo Site: Prompts

Status: **Draft (not yet approved by Grant)** · Created 2026-12-16

Copy one prompt into a new Claude Code session on `GrantBlock/designengineering-ai`. Run them in order; each one stops for Grant's approval. The plan they follow is `promo-site-build-plan.md` in this folder. Run phase 0 first: phases 1 to 7 need its answers.

Every prompt assumes the session follows the root `CLAUDE.md` (branch sync first). When a session's work is finished it opens or updates the pull request into `development`, as `Builder v0.1/CLAUDE.md` says; Grant merges.

An abbreviated prototype already exists in `Builder v0.1/promo/` (capture script, both pages, preview at https://claude.ai/artifact/KnpxbX9qo92z2jZPx8RDDA). Phases 1 to 4 extend it; they never start over.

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
Build phase 1 of "Builder v0.1/design/specs/promo-site-build-plan.md" (read sections 1, 2, 3
and 5). The capture script already exists: "Builder v0.1/promo/capture/capture.js" with its
README. Extend it; do not rewrite it.
1. Add every shot in section 5 that is not yet in the script's SHOTS list. Keep the way it
   works: pages served through page.route on http://app.local/, unpkg answered from
   node_modules, desktop 1440x900 at 2x, phone as iPhone 15, crops from named elements,
   PNG originals plus WebP copies, shots.json, contact sheet.
2. Redaction stays in the browser only. Keep the Lite "On your phone" card hidden (decided).
   Add the P15 name and sign-in location to the redaction.
3. Keep the check: it fails on Pro, Starter, Turbo, $, free or Grant's name, and lists
   [bracketed] placeholders.
4. Run it and send me the contact sheet.
Stop there. Tell me in a few lines what you added, what failed, and which placeholders the
check found. Commit and push to the session branch.
```

## Phase 2: Skeleton

```text
Build phase 2 of "Builder v0.1/design/specs/promo-site-build-plan.md".
Read "Builder v0.1/design/DESIGN-SYSTEM.md", "Builder v0.1/design/system-kit/tokens.json",
Part 2 of "Builder v0.1/design/research/kivo-teardown/index.html" and the existing pages in
"Builder v0.1/promo/" (index.html, contact.html, promo.css).
Add the sections the prototype does not have yet (4, 5, 6, 8, 9, 10, 12 to 17), in plan
order, each with its heading and a grey placeholder box where each shot goes. Keep the
sections already built (0, 1, 2, 3, 7, 11, 18, 19, 20) as they are, and remove the
"Prototype" note once every section is in place. Graphite theme, Overpass and Overpass Mono,
Steel Blue as the only accent, ExtraBold uppercase headlines in one colour. No pricing, plan
names, levels or "free" anywhere.
Check at 360, 720 and 1440 wide: no sideways scroll. Send me phone and desktop screenshots.
Stop for my review. Commit and push to the session branch.
```

## Phase 3: Sections (run once per group)

```text
Build phase 3 of "Builder v0.1/design/specs/promo-site-build-plan.md" for sections [list,
for example 4 to 6]. Use the copy in Part 2 of
"Builder v0.1/design/research/kivo-teardown/index.html" and the decisions in section 1 of the
plan. Pictures come only from shots.json; if a shot is missing, add it to the capture
script and re-run capture, never draw or edit a picture by hand. The palletizer retrofit cell
is shown as the images the capture script makes from exports/shared/renders (cell.webp,
cell-turn.webp) unless I have decided on the live render.
Send me phone and desktop screenshots of each finished section. Stop for my review.
Commit and push to the session branch.
```

Suggested groups (sections already built are skipped): 4 to 6, then 8 to 10, then 12 to 14, then 15 to 17.

## Phase 4: Motion

```text
Build phase 4 of "Builder v0.1/design/specs/promo-site-build-plan.md". The prototype in
"Builder v0.1/promo/" already has a simple version of each; finish them:
1. Hero demo: the three panels follow the headline, 01 First concept (palletizer cell),
   02 Design in progress (P19), 03 Preventative maintenance (P03 "Gearbox running hot").
   Move a steel blue highlight to the part of each shot that matters (the turning cell, the
   Today row, the cited sources).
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
The contact page exists in "Builder v0.1/promo/contact.html" with a form that sends nothing
yet; finish it and remove its "Prototype" note. Contact page: logo and Back link, eyebrow, headline "See it run on your own projects.",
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
