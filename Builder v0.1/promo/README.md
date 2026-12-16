# Promo site

Plan: `../design/specs/promo-site-build-plan.md`. Status: Draft (not yet approved by Grant).

- `index.html`, `contact.html`, `promo.css`: the two pages. The main page has every section of the plan in Kivo order: 0 nav, 1 hero, 2 scroll story, 3 product window, 4 feature grid, 5 who it serves, 6 3D designer, 7 versions (web, mobile, Builder, Lite), 8 collaborators, 9 on your phone, 10 disciplines hub, 11 discipline cards (pinned and moving sideways on wide screens; a normal row with reduced motion or on narrow screens), 12 to 14 process and trust tabs, 15 files, 16 proof, 17 dark close, 18 final call to action, 19 footer. 20 is the contact page (form not sending yet; phase 5).
- `shots/`: every picture, made by the capture script from `../design/exports/`. Never edit them by hand. `shots.json` lists them; `contact-sheet.png` shows them all.
- `capture/`: rebuild the shots with `cd capture && npm install && node capture.js`. It fails if a shot shows a plan name, price, "free" or Grant's name, and lists `[bracketed]` placeholders.
- `render/`: the live 3D palletizer cell, copied from `../design/exports/shared/renders/` by the capture script (`node capture.js --render-only` copies just this). Never edit it here. It loads Three.js from unpkg.com; the page shows `shots/cell.webp` until the model is drawn.
- `assets/`: Overpass fonts and the DE mark, copied from `../design/system-kit/` and `../design/assets/`.

Open `index.html` in a browser. The live render needs the page served over http (for example `npx serve .`); from a file it shows the still.
