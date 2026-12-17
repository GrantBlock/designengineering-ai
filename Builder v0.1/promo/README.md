# Promo site

Plan: `../design/specs/promo-site-build-plan.md`. Status: Draft (not yet approved by Grant).

- `index.html`, `contact.html`, `promo.css`: the two pages. The main page has eight sections plus a mid-page band, each with its own sample job in the prototype: 1 hero (headline, the four steps, and a recorded demo of the prototype: Gearbox GB-220 running hot), 2 How it works (bracket moved from a Dorner mount to an mk conveyor), 3 Projects, not chats (palletizer layout options inside the project), 4 one project four apps (capping station changeover), 5 disciplines (four tabs: layout drawing, schematic, ladder logic, OEE), band, 6 works with your files, 7 built at Block Concepts (concept to maintenance), 8 closing (a new chat with the next job). Footer (both pages): "Ask AI about Design Engineering" icon row (Claude, ChatGPT, Google AI Mode, Perplexity, Grok), same pattern as blockconceptsllc.com; each opens the visitor's own assistant with a short prefilled prompt. Icons: `assets/ai-icons.svg`. One light or dark theme across the page; `.soft` sections use the backdrop tone. 20 is the contact page; its form posts to the Worker below.
- `shots/`: every picture, made by the capture script from `../design/exports/`. Never edit them by hand. `shots.json` lists them; `contact-sheet.png` shows them all.
- `capture/`: rebuild the shots with `cd capture && npm install && node capture.js` (`--only=d1-upload,d2-ask` retakes some shots without rebuilding the manifest). It fails if a shot shows a plan name, price, "free" or Grant's name, an email address or a phone number, and lists `[bracketed]` placeholders.
- `capture/record-demo.js`: records the hero demo from the prototype with a visible cursor, typing and the answer written out piece by piece (browser only, prototype files unchanged). Writes `shots/demo.mp4`, `shots/demo-poster.webp` and the step start times into `index.html`. Run `cd capture && npm install && node record-demo.js` after a prototype change. Needs ffmpeg. Same pricing and personal-info check as the shots.
- `render/`: the live 3D palletizer cell, copied from `../design/exports/shared/renders/` by the capture script (`node capture.js --render-only` copies just this). Never edit it here. It loads Three.js from unpkg.com; the page shows `shots/cell.webp` until the model is drawn.
- `assets/`: Overpass fonts and the DE mark, copied from `../design/system-kit/` and `../design/assets/`.

Open `index.html` in a browser. The live render needs the page served over http (for example `npx serve .`); from a file it shows the still.

## Worker and contact form (phase 5)

This folder is its own Cloudflare Worker, `designengineering-ai-promo` (`wrangler.jsonc`), separate from the prototype Worker in the repository root. It serves the pages (`.assetsignore` keeps `capture/`, `worker/`, this README and the PNG originals off the site) and runs `worker/index.js` for `/api/contact`:

- `GET /api/contact` gives the page the Turnstile site key.
- `POST /api/contact` checks the fields, checks Turnstile, and emails the request with Email Routing. Reply-To is the visitor, so a reply goes straight to them.
- The address requests go to is the secret `CONTACT_TO`. It is never written in a file. `TURNSTILE_SECRET` is a secret too. `CONTACT_FROM` and `TURNSTILE_SITE_KEY` are public settings in `wrangler.jsonc`.

### What Grant sets up in Cloudflare (once)

1. Add `designengineering.ai` to the Cloudflare account (Add a domain), then change its nameservers at the registrar to the two Cloudflare gives. Email Routing can only send from a domain on Cloudflare. (As of 2026-12-16 the account has no domains.)
2. In that domain: Email, Email Routing, turn it on and accept the DNS records it adds.
3. Email Routing, Destination addresses: add the Block Concepts work address and click the link in the verification email. The Worker can only send to a verified address.
4. Turnstile: Add widget, name "designengineering.ai contact", hostnames `designengineering-ai-promo.<account>.workers.dev` and `designengineering.ai`, mode Managed. Send Claude the site key (it is public); keep the secret key.
5. Zero Trust: turn on Access (Zero Trust, choose a team name, Free plan) so the preview can sit behind a login. Claude adds the Access rule for your work address at deploy.
6. After the first deploy (phase 7), from this folder: `npx wrangler secret put CONTACT_TO` (paste the work address) and `npx wrangler secret put TURNSTILE_SECRET` (paste the secret key). Or set both in the dashboard: Workers, designengineering-ai-promo, Settings, Variables and Secrets, type Secret.
7. Send a test request from the contact page and check it arrives.

Local test: `npx wrangler dev --var CONTACT_TO:test@example.com --var TURNSTILE_SECRET:1x0000000000000000000000000000000AA --var TURNSTILE_SITE_KEY:1x00000000000000000000AA` (Cloudflare's test keys; the email is written to a file under `.wrangler/`, not sent).
