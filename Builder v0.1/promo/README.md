# Promo site (abbreviated prototype)

Plan: `../design/specs/promo-site-build-plan.md`. Status: Draft (not yet approved by Grant).

- `index.html`, `contact.html`, `promo.css`: the two pages. Sections in this prototype: 0 nav, 1 hero, 2 scroll story, 3 product window, 11 discipline cards, 18 final call to action, 19 footer, 20 contact.
- `shots/`: every picture, made by the capture script from `../design/exports/`. Never edit them by hand. `shots.json` lists them; `contact-sheet.png` shows them all.
- `capture/`: rebuild the shots with `cd capture && npm install && node capture.js`. It fails if a shot shows a plan name, price, "free" or Grant's name, and lists `[bracketed]` placeholders.
- `assets/`: Overpass fonts and the DE mark, copied from `../design/system-kit/` and `../design/assets/`.

Open `index.html` in a browser; no server is needed.
