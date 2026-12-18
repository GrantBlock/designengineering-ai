# Promo Site: Build Plan

Status: **Draft (not yet approved by Grant)** · Created 2026-12-16 · Owner: Grant Block

How to use this file: lines marked `[stated]` are Grant's decisions. Everything else is a draft from Claude. Placeholders are in `[brackets]`; assumptions are marked (A). Never delete earlier lines; add a new dated line instead. The prompts that carry out each phase are in `promo-site-prompts.md`.

Layout source: `../research/kivo-teardown/index.html` (Part 2), published at https://claude.ai/artifact/GsazSvGeskfWSijMErh89V.

Where it stands (2026-12-16): the full main page is built in `../../promo/` (see its `README.md`): sections 0 to 19 in Kivo order with 24 captured shots and the live render, plus the contact page (form not yet sending). Left: phase 5 (Worker, Email Routing, Turnstile), deploy, and the prototype's new address. Private preview: https://claude.ai/artifact/KnpxbX9qo92z2jZPx8RDDA. Phases 1 to 4 extend this prototype; they do not start over.

## 1. Decisions already made (2026-12-16)

- [stated] Two pages, like kivoagentic.ai: a main demo page and a contact page.
- [stated] No pricing, levels, plan names or "free" anywhere. Pricing is not ready to publish and the product is not free.
- [stated] Every primary button is "Book a demo" and opens the contact page; "Talk to Block Concepts" is the outline second button.
- [stated] The contact form emails Grant. The address lives in server settings, never in the page. The page promises a reply within one business day.
- [stated] Headlines are Overpass ExtraBold uppercase in one colour (design system).
- [stated] The promo site may use a pinned scroll story, an auto-running hero demo and a pinned sideways scroller. The app keeps colour and border transitions only.
- [stated] The recurring 3D object is the palletizer retrofit cell from the P08 viewer.
- [stated] The six tasks per discipline card are approved as listed in the teardown page.
- [stated] Visuals are real pictures of the prototype Grant is working on. No stock photos, no invented logos or testimonials.
- [stated] Hero headline: "From first concept to preventative maintenance."
- [stated] Hero panels follow the headline: 01 First concept (palletizer cell), 02 Design in progress (P19), 03 Preventative maintenance (P03 "Gearbox running hot", the maintenance example).
- [stated] The P19 dashboard is shown as design-in-progress management, not a sales pipeline.
- [stated] The site explains the three versions: Design Engineering for engineering teams, Builder for integrators, OEMs and suppliers, and Lite for technicians on the floor. (Narrowed below on 2026-12-16: four versions, Builder for engineers and integrators.)
- [stated] The site speaks to both engineers and technicians. The mobile app is mainly for technicians and Builder mainly for engineers: the versions section shows web app (engineering teams), mobile app (technicians on the floor), Builder (engineers and integrators) and Lite (technicians at the machine).
- [stated] "Ask Claude about us" is the third outline button in the final call to action; its prompt leaves out pricing.
- [stated] The Lite "On your phone" card stays hidden in screenshots (its text says "Sign in free").

## 2. The rule for pictures

Every picture on the promo site is a screenshot of the current prototype (`design/exports/`, as deployed from `development`), taken by a script, never drawn by hand and never edited by hand. When the prototype changes, re-run the script and the promo site picks up the new pictures. This keeps the site honest and keeps Grant's prototype work and the promo site in step.

- Source: the prototype pages in the repository at the latest `origin/development`, served locally to the browser (no server needed; see the prompt for capture). The deployed `workers.dev` URL is the fallback (A).
- Sizes: desktop 1440 × 900 at 2x; phone as iPhone 15 at 3x. Crops for tiles are taken by the script from a named element (for example the P19 summary tiles), not cut by hand.
- Formats: WebP for the page (with PNG originals kept beside them) (A).
- Redaction at capture time, not by editing the prototype: the sidebar footer "Grant · Pro" becomes "Demo user" ([stated] 2026-12-16), and the P15 name and sign-in location are replaced. The script fails if "Pro", "Starter", "Turbo", "$" or "free" appear in any captured text (pricing rule).
- A manifest (`shots.json`) lists every picture: file, prototype page, state, crop, size, and the promo section that uses it. The page reads pictures only through the manifest, so a missing shot is caught by a check, not found as a broken image.

## 3. Where it lives (answered 2026-12-16)

| Question | Draft recommendation (not yet approved by Grant) |
| --- | --- |
| Folder | `Builder v0.1/promo/` beside `design/`, so prototype and promo share tokens, fonts and the capture script |
| Hosting | [stated] 2026-12-16: a second Cloudflare Worker for the promo site (static assets plus the contact-form route). The promo site is what ends up on designengineering.ai; the app prototype moves to a different Worker (Grant). Worker name `designengineering-ai-promo` (A) |
| Address | [stated] 2026-12-16: private preview on `workers.dev` behind Cloudflare Access until Grant approves, then the root of `designengineering.ai`; the prototype moves to its own Worker and address (subdomain [Grant to decide], for example app.designengineering.ai) |
| Email sender | [stated] 2026-12-16: requests go to Grant's Block Concepts work address, kept only as a Worker secret (never in the repository or the built site). Sent with Cloudflare Email Routing's send-email binding ([stated] 2026-12-16, Grant); the address must be verified in Cloudflare once |
| Spam control | [stated] 2026-12-16: Cloudflare Turnstile on the form |
| Demo name in screenshots | [stated] 2026-12-16: "Demo user" (Grant) |

## 4. Phases

Each phase ends with something Grant can open on a phone. No phase starts until the previous one is approved. Work goes on the session branch; when a session's work is finished it goes to `development` by pull request, as `Builder v0.1/CLAUDE.md` says (Grant merges).

| Phase | What gets built | Done when | Grant checks |
| --- | --- | --- | --- |
| 0. Decisions | Section 3 answered and logged | Every row in section 3 has a `[stated]` line | Answers the six questions |
| 1. Capture | Capture script, manifest, redaction, pricing-word check; first full set of shots | One command rebuilds every shot from the current prototype; check passes | Looks through the contact sheet of shots |
| 2. Skeleton | Both pages with nav, footer and every section in order, using system-kit tokens and fonts; placeholder boxes where shots go | Pages work at 360, 720 and 1440 wide with no sideways scroll | Opens the preview on phone and desktop |
| 3. Sections | All copy and real shots in place, section by section (table in section 5) | Every section matches the teardown layout; every picture comes from the manifest | Reviews section by section |
| 4. Motion | Pinned scroll story, auto-running hero demo, pinned discipline scroller, turning palletizer cell | Motion runs smoothly on a mid-range phone; all of it stops under reduced motion | Scrolls it on a phone |
| 5. Contact | Contact page, form, Worker route that emails Grant, Turnstile, in-card confirmation | A test request reaches Grant's inbox; the address is not in any shipped file | Sends a test request |
| 6. QA | Accessibility, speed, links, pricing-word and personal-info checks, phone and desktop pass | All checks pass and are written down | Final look |
| 7. Preview | Deploy behind Cloudflare Access | Grant opens the preview URL | Approves or comments |

Refreshing pictures after prototype changes is a standing job, not a phase: run the refresh prompt, look at the contact sheet, commit.

## 5. Sections and their pictures

Numbers match Part 2 of the teardown page. "Shot" names the prototype page and state the script captures.

| # | Section | Shot(s) from the prototype |
| --- | --- | --- |
| 0 | Nav (floating pill, Book a demo) | None |
| 1 | Hero: "From first concept to preventative maintenance.", two buttons, demo in three panels | 01 First concept: palletizer cell (live render, `promo/render/cell.html`); 02 Design in progress: P19 main area (`p19-week`); 03 Preventative maintenance: P03 "Gearbox running hot" with sources (`p03-answer`) |
| 2 | Scroll story: Upload, Ask, See it in 3D, Deliver | P07 upload tray; P03 answer with sources; P08 viewer with the palletizer cell; P06 Exports tab (process document, quotes) |
| 3 | Product window: "Every design in progress, in one place" | P19 dashboard, full screen, in a window frame |
| 4 | Feature grid (9 tiles) | Crops from P05, P05A, P06, P07, P09, P12 (schedule, calculators, exports) |
| 5 | Who it serves: composer with floating cards | P01 composer crop; P08 part; P12 drawing sheet; data sheet and BOM rows from P07 and P06 |
| 6 | Spotlight: 3D designer | P08 viewer and its chat panel; phone shot of P08 |
| 7 | Versions: web app, mobile app, Builder and Lite (replaces the offline-packages spotlight) | P08 viewer; P02 phone; P17 Builder steps; P16 Lite maintenance package, On your phone card hidden |
| 8 | Spotlight: collaborators | P06 share or viewer controls; P15 Team tab (redacted) |
| 9 | Spotlight: on your phone | P02 chat start, P06 and P19 phone shots |
| 10 | Disciplines hub | Palletizer cell (live render) |
| 11 | Discipline cards, 5 × 6 approved tasks | One crop per task where the prototype has it (P03 chats, calculators, P19 rows, P12 layout); text-only tile otherwise |
| 12 | How it works: Upload, Ask, Design, Deliver | Line drawings, no shots |
| 13 | Your files stay yours | Line drawings, no shots |
| 14 | Your engineers stay in charge | P03 sources list; P12 export draft; P15 Team (redacted) |
| 15 | Works with the files you already have | File-type icons (STEP, OBJ, photos, data sheets, manuals) |
| 16 | Used every day at Block Concepts | P05 projects list |
| 17 | Dark close: built by engineers, runs on Claude | None |
| 18 | Final call to action, three buttons (Book a demo, Talk to Block Concepts, Ask Claude about us) | Palletizer cell (live render) |
| 19 | Footer | None |
| 20 | Contact page | Palletizer cell (live render) |

## 6. Risks

| Risk | Plan |
| --- | --- |
| The prototype changes while the promo is being built | Shots are rebuilt by script; the page never hard-codes a picture outside the manifest |
| Screenshots leak a name, plan name or price | Redaction at capture plus the pricing-word and personal-info check; the build fails if either finds something |
| The prototype shows "[Assistant name]" or other placeholders | The check lists any `[...]` text in shots for Grant to accept or fix in the prototype |
| The 3D render loads Three.js from unpkg, which some build machines block | The capture script serves the same version from npm (see the capture prompt) |
| Heavy pictures slow the page | WebP, sized to their slot, lazy-loaded below the first screen |
| Motion makes phones stutter | No animated filters or blends; test on a real phone in phase 4 |

## 7. Log

- Draft (not yet approved by Grant): 2026-12-16: plan created from the Kivo teardown and Grant's decisions of the same day.
- Draft (not yet approved by Grant): 2026-12-16: abbreviated prototype built in `promo/` before committing to the full build: capture script (`promo/capture/capture.js`, 9 shots, redaction, pricing-word check, `shots/shots.json`, contact sheet), main page with sections 0, 1, 2, 3, 11, 18 and 19, and the contact page with an in-card confirmation that sends nothing yet. Phase 0 answers were not given, so it uses the draft recommendations: folder `promo/`, demo name "Demo user". Preview: https://claude.ai/artifact/KnpxbX9qo92z2jZPx8RDDA (private to Grant).
- [stated] 2026-12-16: Hero headline is "From first concept to preventative maintenance." (replaces "Engineering work, from first question to finished quote.").
- [stated] 2026-12-16: "Gearbox running hot" (P03) is the maintenance example. Hero panels follow the headline: 01 First concept (palletizer cell), 02 Quoted, sold, built (P19), 03 Preventative maintenance (P03 gearbox answer).
- [stated] 2026-12-16: The P19 dashboard is shown as design-in-progress management, not a sales pipeline. Hero panel 2 is "Design in progress"; section 3 headline is "Every design in progress, in one place".
- [stated] 2026-12-16: The promo site explains the three versions: Design Engineering (web app, engineering teams), Builder (integrators, OEMs and suppliers package delivered projects) and Lite (technicians on the floor open the package offline). Draft (not yet approved by Grant): this replaces spotlight 7 (offline packages) with a three-card "Design Engineering, Builder and Lite" section, using P08, P17 and P16 shots; nav link "Builder & Lite".
- Draft (not yet approved by Grant): 2026-12-16: the Lite shot is captured with the "On your phone" card hidden (the state when Also share online is off), because that card says "Sign in free" and the promo site may not say free.
- [stated] 2026-12-16: Keep the Lite "On your phone" card hidden in promo screenshots (Grant). Supersedes the draft line above.
- Draft (not yet approved by Grant): 2026-12-16: the palletizer cell is shown as images made by the capture script (a still and a turning WebP) rather than the live Three.js render, because the live render loads Three.js from unpkg at runtime. Switching to the live render is a phase 3 question for Grant.
- [stated] 2026-12-16: Grant asked for the plan, prompts and teardown to be brought in line with the prototype and the decisions above (section 1, section 5 table, demo name, pull request rule).
- Draft (not yet approved by Grant): 2026-12-16: open question: the App Plan and SBA plan name maintenance technicians as the first customers, while the hero paragraph and the Ask Claude prompt speak to "engineering and manufacturing teams". Should the hero name technicians?
- [stated] 2026-12-16: The site speaks to both engineers and technicians (Grant). The mobile app is more for technicians and Builder more for engineering. Hero paragraph, title, description and Ask Claude prompt now name both; the versions section has four cards: web app, mobile app, Builder, Lite. Closes the open audience question above.
- [stated] 2026-12-16: The name in promo screenshots is "Demo user" (Grant). Answers the demo-name row in section 3.
- [stated] 2026-12-16: The palletizer cell is the live render, not a picture (Grant). Supersedes the draft line about images above. The capture script copies the prototype render into `promo/render/` (two patches: turns slowly unless reduced motion is on, and tells the page when it is drawn); the page shows the still `cell.webp` until then, so the cell still appears if unpkg is slow or down.
- [stated] 2026-12-16: Phase 0 answers (Grant): hosting is a second Cloudflare Worker for the promo site, and the promo site moves to designengineering.ai while the app prototype moves to a different Worker; address is a private workers.dev preview behind Cloudflare Access first, then designengineering.ai; contact requests go to Grant's Block Concepts work address, held only as a Worker secret; spam check is Cloudflare Turnstile. Folder stays `Builder v0.1/promo/` (already in use). Still open: the prototype's new address, and the email sending method (Draft: Cloudflare Email Routing).
- [stated] 2026-12-16: The contact form email is sent with Cloudflare Email Routing (Grant). Closes the sending-method question; only the prototype's new address is still open.
- [stated] 2026-12-16: Complete the full promo using the Kivo main page design (Grant). Built: sections 4 feature grid (9 tiles), 5 who it serves (composer with six project files around it), 6 3D designer, 8 collaborators, 9 on your phone (three phones), 10 disciplines hub (live render in the center, five links to their cards), 11 pinned sideways discipline cards, 12 to 14 tabs (Process, Your files stay yours, Engineers in charge), 15 files, 16 proof (honest: Block Concepts uses it in-house, screens are the product being built with sample projects; no logos or quotes), 17 dark close. Capture script now takes 24 shots; check passed. Checked at 360, 720 and 1440 wide and with reduced motion: no sideways overflow, no page errors.
- Draft (not yet approved by Grant): 2026-12-16: Phase 5 built, not deployed. `promo/` is now the Worker `designengineering-ai-promo` (static pages plus `worker/index.js` on `/api/contact`): field checks, Cloudflare Turnstile, email through the Email Routing send binding to the secret `CONTACT_TO` (in no file), Reply-To the visitor, confirmation inside the card. Tested locally with Wrangler (bad email refused, failed spam check refused, good request writes the email; a line break in a field cannot add a header). Found: designengineering.ai is not in the Cloudflare account yet, so Email Routing needs it added first. Setup steps are in `promo/README.md`. A real test request needs the phase 7 deploy behind Access.
- Draft (not yet approved by Grant): 2026-12-16: The capture check now also fails on any email address or phone number, and the redaction swaps them for "designengineering.ai". Reason: the P06 exports page has the Block Concepts title block (work email and phone) below the part the screenshot shows; it was never in a picture, but the check caught it in the page text.
- [stated] 2026-12-16: Deploy the preview behind Access (phase 7) once Grant has finished the Cloudflare setup in `promo/README.md` (Grant). Checked the connected Cloudflare account the same day: no domains yet, no Workers, and Access (Zero Trust) not turned on, so setup also needs Access enabled.
- [stated] 2026-12-16: Design feedback from Grant (benchmark kivoagentic.ai at 1024 wide: less text, more recall, show the product working). Decided: spine and H1 "Upload. Ask. Design. Deliver." with one icon per verb, reused in How it works and the closing call to action (replaces "From first concept to preventative maintenance"); no proof or usage numbers, only "built and used every day at Block Concepts"; light and dark views on theme tokens; Steel Blue the only accent; headlines 5 words or fewer in sentence case; one body sentence of 15 words or fewer per section; about 600 words of prose; one framework only (removed the Process / Your files stay yours / Engineers in charge tabs and the hero's three cards).
- Draft (not yet approved by Grant): 2026-12-16: Page rebuilt to that feedback. Eight sections plus a mid-page band: 1 hero with an animated four-step demo (Upload, Ask, Answer, Deliver: the gearbox story, from four new prototype screenshots with a slow zoom and a caption each); 2 How it works (sticky picture, four verbs); 3 3D designer; 4 One project, four apps ("Desk. Floor. Offline.", web, mobile, Builder, Lite, plus "Invite who needs it."); 5 Disciplines as five tabs with the file chips and an example question each; band "See it on your job."; 6 Works with your files (says "no CAD or PDM to replace" once); 7 Built at Block Concepts (proof and dark close merged); 8 closing call to action. Light/dark switch in the nav, default from the device setting. Measured at 1024 wide: about 8,000 px tall (was about 19,200), about 440 words of visible text (about 510 counting all five tabs). Removed: product window, feature grid, who it serves orbit, collaborators and phone spotlights, disciplines hub, pinned card scroller, process and trust tabs, proof as its own section. 11 unused shots deleted; capture script now takes 14 plus the turntable.
- Draft (not yet approved by Grant): 2026-12-16: The demo cites "GB-220 data sheet · p.14", not p.3: in the prototype the GB-220 shaft-load source is page 14, and page 3 is the motor data sheet. The prototype has no gearbox task on the weekly view, so step 4 shows the weekly view's Update assistant with the answer's finding typed in (text taken from the P03 answer). Adding a real gearbox task to P19 would make step 4 match the feedback exactly.
- [stated] 2026-12-16: Headings full size in Kivo's heading theme (light weight, two tones, headline left and sentence right), and the page made to look less AI-produced (Grant). Done on both pages; see DESIGN-SYSTEM.md.
- Draft (not yet approved by Grant): 2026-12-16: Gearbox story and one application per section proposed (gearbox job BC-Q-26048 (A) titled after the gearbox, engineer in the web app; manual upload, question, reply asking to check the motor, findings report from the technician's results). Waiting for Grant's go-ahead before adding it to the prototype.
- [stated] 2026-12-16: Hero story is a gearbox job, titled after the gearbox (Gearbox GB-220, BC-Q-26048, next free number (A)): engineer in the web app uploads the manufacturer manual, asks "The gearbox keeps running hot.", the reply cites the manual and asks to check the motor, the technician's findings come back and a findings report is suggested (Grant). Each section gets its own application, added to the prototype (Grant).
- [stated] 2026-12-16: How it works uses a bracket redesign: the transfer bracket that mounted a Dorner conveyor is redesigned to mount an mk conveyor (Grant).
- Draft (not yet approved by Grant): 2026-12-16: Both stories added to the prototype. data.js: project BC-Q-26048 Gearbox GB-220; BC-Q-26031 gets the chat "Remount bracket for mk conveyor" and three uploads (rev A STEP, mk mounting data sheet, gap photo). P07: folders CAD and Data sheets (BC-Q-26031), Manuals and Site photos (BC-Q-26048); storage key bumped to de-uploads-v2 so the new seed shows. P03: conversations chosen by ?chat= (bracket and gearbox), the old palletizer gearbox chat stays the default. P08: BC-Q-26031 shows "Transfer bracket, rev B" with a rev B chat. P06: BC-Q-26031 Exports defaults to a rev B install document (overhead view and schedule off, since the preview only draws the 7332 layout). Bracket numbers are assumptions marked (A) in the chat; manual pages 12, 31, 34 are (A). Promo: hero captions and How it works now use shots d1–d4 (gearbox) and b1–b4 (bracket); p03-answer and p06-exports removed.
- [stated] 2026-12-16: Section applications from Grant: 3D designer = the palletizer cell, drafting a layout against changing customer requirements for where the infeed and outfeed go; Apps = capping station, a lookup of change parts on a recipe change, with a guided changeover for the technician and the technician's receipts (future cGMP practice); Disciplines = mechanical layout on a drawing, electrical schematic, controls ladder logic, manufacturing OEE and uptime; Built at Block Concepts fine for now, recommend a more complete view; closing, recommend a different one.
- [stated] 2026-12-17: Build all three recommendations (Grant): Built at Block Concepts becomes a concept-to-maintenance view of the page's jobs; the closing ends on a new chat with the next job typed in (replaces the live cell render); the Software tab is dropped, Disciplines has four tabs.
- [stated] 2026-12-17: The design-in-progress section must highlight project organization and tools, the difference from chat-based organization (Grant). Section 3 is now "Projects, not chats." with the palletizer project (stage, Import to Exports, schedule, chats filed under projects) behind the layout options.
- [stated] 2026-12-17: The light/dark switch stays, so the whole page uses one theme; no inverted sections (Grant). Alternate sections now sit on the backdrop tone instead.
- [stated] 2026-12-17: Footer "Explore AI summary" row, modeled on Grant's reference: the prompt opens in the visitor's own assistant, carries the product facts and asks how the product fits the visitor's work (Grant). Replaces the "Ask Claude about us" button.
- Draft (not yet approved by Grant): 2026-12-17: Prototype additions for the section stories. Palletizer render takes ?layout=a|b|c (A as built; B infeed right, pallet conveyor out the left; C infeed through the rear wall, two pallet conveyors out the front) and P08 lists them as versions with a chat about customer requirements rev C. Capping station: P03 chats "Recipe change to 28 mm caps" (change parts lookup) and "Changeover CO-0412" (guided steps with photo receipts, phone), P17 ?project=BC-Q-26038 opens the changeover package at Build, P16 ?package=capping opens the changeover offline with a receipt per step. Disciplines: P06 Exports layout drawing (mechanical), P03 chats with an E-101 power schematic (BC-Q-26027), jam stop ladder rungs (BC-Q-26019) and OEE by day (BC-Q-26035). All part numbers, bins, torques and OEE values are (A). Footer assistants: Claude, ChatGPT, Perplexity and Grok, as text links, not logos; Gemini left out because it has no prefill link.
- [stated] 2026-12-17: Footer row now matches blockconceptsllc.com (Grant): "Ask AI about Design Engineering" on both pages, five icon buttons (Claude, ChatGPT, Google AI Mode for Gemini, Perplexity, Grok), short prompt: "I am looking at Design Engineering (designengineering.ai), an AI workspace for engineering and maintenance teams made by Block Concepts LLC. Using what you know about me and my work, summarize what it does and how it could fit my projects." Replaces the long facts prompt and the text links. Buttons are round to match the promo buttons (Block Concepts uses square).
- Draft (not yet approved by Grant): 2026-12-17: Hero rework after Grant's feedback (first screen too blank, the four words not strong, demo cut off, no sign of interaction or restart). Headline "An AI workspace that knows your project files." with the four steps as chips above it; lead "From desk to machine. Answers cite the page they came from." The demo is a 32 s recording of the prototype (cursor, typing, answer written out) made by capture/record-demo.js, shown whole (no zoom crop) and sized to fit the first screen, with a progress line across the window, a fill on each step and a pause button. Top bar marks the section in view (Grant).
- [stated] 2026-12-17: Hero headline "An AI workspace that knows your project files." and lead "From desk to machine. Answers cite the page they came from." are kept (Grant). The rest of the hero rework stays a draft.
- [stated] 2026-12-18: Phones get the desktop layout zoomed out (viewport width 1080, html.zoom enlarges small text), as on blockconceptsllc.com (Grant). 1080 rather than 1000 because the apps grid drops to two columns at 1000.
- [stated] 2026-12-18: Promo pictures switch with the light/dark selector (Grant). Once the prototype has a light theme, the capture script takes each shot in both themes (name-dark, name-light) and the page swaps them with the theme. Until then every shot stays dark (graphite).
- [stated] 2026-12-18: "Projects, not chats." treats the infeed move as a change the job absorbs (Grant): lead "The customer moved the infeed. That’s not a new chat. It’s a change the whole job has to absorb." Tools list follows the one change through Import, Layout, Schedule and Exports (I11). The project-page change marker waits.
- [stated] 2026-12-18: Phones keep the desktop layout and its animations (side-by-side pictures, sticky How it works), as blockconceptsllc.com does (Grant). On phones all text is high contrast: muted text and the grey second half of headlines use the ink colour. Small details are hidden there: file-type tags, lifecycle stage labels, "For engineers" style labels, fine print and the closing verb row.
- [stated] 2026-12-18: Phone text is larger (Grant: "Increase all font sizes"): at the 1080 layout, body text 28px, leads 34px, card titles 32px, section heads 84px, nav 22px, buttons 22px.
- [stated] 2026-12-18: The hero chips and the closing chip row read Design, Deliver, Maintain (new wrench icon for Maintain) (Grant). How it works keeps its four bracket steps: Upload, Ask, Design, Deliver.
- [stated] 2026-12-18: Phone cleanup (Grant, marked-up screenshot): the hero buttons are hidden on phones (Book a demo stays in the nav), the tools list stacks label over text, and text is larger again: body 32px, leads 40px, card titles 36px, section heads 96px, hero 72px at the 1080 layout.
- [stated] 2026-12-18: Phones: the four How it works steps are tighter (440px each at the 1080 layout, was 640px), and the sticky picture is centred in the screen so it sits beside the active step (Grant).
- [stated] 2026-12-18: In scope, not yet scheduled (Grant): the phone version of the promo site uses the prototype's phone screens in place of the desktop screenshots (I12). Until then phones show the desktop shots.
- [stated] 2026-12-18: I12 (phone screens on the phone site) is added to the Mon 12-21 overnight light theme run as LT6 (Grant: "Add to Monday").
