// Promo capture: rebuilds every promo picture from the prototype in ../../design/exports.
// Run: cd "Builder v0.1/promo/capture" && npm install && node capture.js
// Pictures are screenshots of the prototype, never drawn or edited by hand (build plan section 2).
// Redaction happens in the browser only; the prototype files are never changed.
const { chromium, devices } = require('playwright');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const DESIGN = path.resolve(__dirname, '../../design');
const OUT = path.resolve(__dirname, '../shots');
const NM = path.join(__dirname, 'node_modules');
const ORIGIN = 'http://app.local';
const DEMO_NAME = 'Demo user'; // Decided by Grant 2026-12-16 (build plan section 3)

const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', json: 'application/json', jpg: 'image/jpeg', webp: 'image/webp' };
const mime = f => MIME[f.split('.').pop()] || 'application/octet-stream';

// Pricing rule and personal info: the build fails if any of these show in captured text.
const BANNED = [[/\bPro\b/, 'Pro'], [/\bStarter\b/, 'Starter'], [/\bTurbo\b/, 'Turbo'], [/\$/, '$'], [/\bfree\b/i, 'free'], [/\bGrant\b/, "Grant's name"], [/[\w.+-]+@[\w-]+\.[a-z]{2,}/i, 'an email address'], [/\(?\d{3}\)?[ .-]\d{3}-\d{4}/, 'a phone number']];

// The abbreviated prototype set. Full set is section 5 of the build plan.
const SHOTS = [
  // Hero demo (story review 2026-12-16): Gearbox GB-220 (BC-Q-26048), engineer on the web app.
  { file: 'd1-upload', page: 'P07-upload-flow/index.html?project=BC-Q-26048&quiet=1', state: 'Gearbox GB-220, Manuals folder with the manufacturer manual', crop: null, section: '1 Hero demo: Upload', before: async pg => { await pg.locator('[aria-label="Close"]').last().click().catch(() => {}); await pg.locator('text=Manuals').first().click(); } },
  { file: 'd2-ask', page: 'P01-chat-start-desktop/Design_Engineering_App.html?project=BC-Q-26048', state: 'New chat in Gearbox GB-220, "The gearbox keeps running hot." typed in the composer', crop: null, section: '1 Hero demo: Ask', before: async pg => { await pg.locator('textarea').first().fill('The gearbox keeps running hot.'); } },
  { file: 'd3-answer', page: 'P03-chat-conversation/index.html?chat=Gearbox%20keeps%20running%20hot', state: 'Answer from the manual, asks to check the motor', crop: null, section: '1 Hero demo: Answer' },
  { file: 'd4-deliver', page: 'P03-chat-conversation/index.html?chat=Gearbox%20keeps%20running%20hot', state: 'Technician findings and the drafted findings report', crop: null, section: '1 Hero demo: Deliver', before: async pg => { await pg.evaluate(() => { const s = document.getElementById('scroll'); if (s) s.scrollTop = 1e6; }); } },
  // How it works: Conveyor transfer bracket (BC-Q-26031), Dorner mount redesigned for an mk conveyor.
  { file: 'b1-upload', page: 'P07-upload-flow/index.html?project=BC-Q-26031&quiet=1', state: 'Conveyor transfer bracket, CAD folder with the rev A bracket', crop: null, section: '2 How it works: Upload', before: async pg => { await pg.locator('[aria-label="Close"]').last().click().catch(() => {}); await pg.locator('text=CAD').nth(1).click(); } },
  { file: 'b2-ask', page: 'P03-chat-conversation/index.html?chat=Remount%20bracket%20for%20mk%20conveyor', state: 'Redesign request and answer with sources', crop: '.de-shell-main', section: '2 How it works: Ask' },
  { file: 'b3-design', page: 'P08-3d-viewer/index.html?project=BC-Q-26031', state: 'Rev B bracket beside rev A in 3D', crop: null, section: '2 How it works: Design' },
  { file: 'b4-deliver', page: 'P06-project-workspace/index.html?project=BC-Q-26031&tab=3', state: 'Exports, rev B install document', crop: null, section: '2 How it works: Deliver' },
  // 3 Design in progress: palletizer cell, layout options against customer requirements, inside the project.
  { file: 'l1-layout', page: 'P08-3d-viewer/index.html?layout=b', state: 'Palletizer cell, Option B (infeed right, outfeed left) with options A and C in the version strip', crop: null, section: '3 Design in progress', before: async pg => { await pg.waitForTimeout(5000); } },
  { file: 'l2-project', page: 'P06-project-workspace/index.html?project=BC-Q-26041&tab=4', state: 'Palletizer retrofit project: stage, Import to Exports tools, schedule; chats filed under projects', crop: null, section: '3 Design in progress' },
  // 4 Apps: capping station recipe change across the four apps.
  { file: 'a1-web', page: 'P03-chat-conversation/index.html?chat=Recipe%20change%20to%2028%20mm%20caps', state: 'Change parts lookup for recipe R-28', crop: '.de-shell-main', section: '4 Apps: web' },
  { file: 'a2-phone', page: 'P03-chat-conversation/index.html?chat=Changeover%20CO-0412', state: 'Guided changeover, step 3 receipt and step 4', crop: null, section: '4 Apps: mobile', phone: true, before: async pg => { await pg.evaluate(() => { const s = document.getElementById('scroll'); if (s) s.scrollTop = 1e6; window.scrollTo(0, 1e6); }); } },
  { file: 'a3-builder', page: 'P17-builder/index.html?project=BC-Q-26038', state: 'Capping station changeover package, built and signed', crop: null, section: '4 Apps: Builder', before: async pg => { await pg.locator('#build').click(); } },
  { file: 'a4-lite', page: 'P16-lite/index.html?package=capping', state: 'Changeover CO-0412 offline with step receipts (On your phone card hidden, as Lite does when Also share online is off)', crop: null, section: '4 Apps: Lite', before: async pg => { await pg.addStyleTag({ content: '.l-phone{display:none!important}' }); await pg.locator('.l-sug button').first().click(); } },
  // 5 Disciplines: one application per tab.
  { file: 'k1-mech', page: 'P06-project-workspace/index.html?project=BC-Q-26041&tab=3', state: 'Exports preview: overhead layout drawing', crop: null, section: '5 Disciplines: Mechanical', before: async pg => { await pg.evaluate(() => document.getElementById('doc-prev').scrollIntoView()); } },
  { file: 'k2-elec', page: 'P03-chat-conversation/index.html?chat=Power%20schematic%20for%20the%20washdown%20VFD', state: 'Power schematic E-101 draft', crop: '.de-shell-main', section: '5 Disciplines: Electrical', before: async pg => { await pg.locator('figure').first().scrollIntoViewIfNeeded(); } },
  { file: 'k3-ctrl', page: 'P03-chat-conversation/index.html?chat=Jam%20stop%20rung%20for%20the%20case%20erector', state: 'Jam stop ladder rungs', crop: '.de-shell-main', section: '5 Disciplines: Controls', before: async pg => { await pg.locator('figure').first().scrollIntoViewIfNeeded(); } },
  { file: 'k4-mfg', page: 'P03-chat-conversation/index.html?chat=OEE%20and%20uptime%20last%20week', state: 'OEE by day and top downtime cause', crop: '.de-shell-main', section: '5 Disciplines: Manufacturing', before: async pg => { await pg.locator('figure').first().scrollIntoViewIfNeeded(); } },
  // 7 Built at Block Concepts and 8 closing.
  { file: 'p05-projects', page: 'P05-projects/index.html', state: 'Projects list with stages', crop: '.de-shell-main', section: '7 Built at Block Concepts' },
  { file: 'c1-start', page: 'P01-chat-start-desktop/Design_Engineering_App.html', state: 'New chat, the next job typed in', crop: null, section: '8 Closing', before: async pg => { await pg.locator('textarea').first().fill('Here is the spec for our next line. Where do we start?'); } },
];

async function serve(ctx) {
  // The prototype loads Three.js, React and Babel from unpkg; answer from the same versions in node_modules.
  await ctx.route('https://unpkg.com/**', r => {
    const p = new URL(r.request().url()).pathname.slice(1).replace(/^(@[^/]+\/[^@/]+|[^@/]+)@[^/]+/, '$1');
    const f = path.join(NM, p);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404 });
    r.fulfill({ path: f, contentType: mime(f) });
  });
  await ctx.route(ORIGIN + '/**', r => {
    const f = path.join(DESIGN, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!f.startsWith(DESIGN) || !fs.existsSync(f)) return r.fulfill({ status: 404 });
    r.fulfill({ path: f, contentType: mime(f) });
  });
}

async function redact(pg) {
  await pg.evaluate(name => {
    document.querySelectorAll('.sbfoot .sblab').forEach(e => { e.textContent = name; });
    document.querySelectorAll('.sbfoot .sbavatar').forEach(e => { e.textContent = name[0]; });
    document.querySelectorAll('[aria-label*="Grant"]').forEach(e => e.setAttribute('aria-label', 'Account: ' + name));
    // Any other text node with the owner's name or a plan name becomes the demo name.
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      if (/Grant\s*[· ]+\s*Pro/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/Grant\s*[· ]+\s*Pro/g, name);
      else if (/\bGrant\b/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/\bGrant Block\b/g, name).replace(/\bGrant\b/g, name);
      // Contact details (the drawing title block carries a work email and phone) become the site address.
      if (/@|\d{3}\)?[ .-]\d{3}-\d{4}/.test(n.nodeValue)) n.nodeValue = n.nodeValue
        .replace(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi, 'designengineering.ai')
        .replace(/\s*·?\s*\(?\d{3}\)?[ .-]\d{3}-\d{4}/g, '');
    }
  }, DEMO_NAME);
}

async function textOf(pg, sel) {
  return pg.evaluate(s => (s ? document.querySelector(s) : document.body)?.innerText || '', sel);
}

async function save(buf, name, width) {
  fs.writeFileSync(path.join(OUT, name + '.png'), buf);
  await sharp(buf).resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toFile(path.join(OUT, name + '.webp'));
  return sharp(buf).metadata();
}

async function turntable(browser) {
  // The palletizer retrofit cell, turned by the script in 24 steps: still PNG plus an animated WebP.
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1 });
  await serve(ctx);
  const pg = await ctx.newPage();
  await pg.goto(ORIGIN + '/exports/shared/renders/BC-Q-26041.html');
  await pg.waitForTimeout(3000);
  await pg.evaluate(() => { const t = document.querySelector('three-d-stage'); if (t._toolbar) t._toolbar.style.display = 'none'; });
  const clip = { x: 200, y: 110, width: 800, height: 640 };
  const frames = [];
  const N = 24;
  for (let i = 0; i < N; i++) {
    await pg.evaluate(a => {
      const s = document.querySelector('three-d-stage'); const c = s._camera; const ctl = s._controls;
      const t = ctl ? ctl.target : { x: 0, y: 0, z: 0 };
      if (!window.__r) { const dx = c.position.x - t.x, dz = c.position.z - t.z; window.__r = { r: Math.hypot(dx, dz), a0: Math.atan2(dz, dx), y: c.position.y }; }
      const R = window.__r; c.position.x = t.x + R.r * Math.cos(R.a0 + a); c.position.z = t.z + R.r * Math.sin(R.a0 + a); c.position.y = R.y;
      c.lookAt(t.x, t.y, t.z); if (ctl) ctl.update();
    }, (i / N) * Math.PI * 2 * 0.25 - Math.PI * 0.125); // a quarter turn back and forth reads better than a full spin
    await pg.waitForTimeout(120);
    frames.push(await pg.screenshot({ clip }));
  }
  const seq = frames.concat(frames.slice(1, -1).reverse());
  fs.writeFileSync(path.join(OUT, 'cell.png'), frames[Math.floor(N / 2)]);
  await sharp(frames[Math.floor(N / 2)]).webp({ quality: 85 }).toFile(path.join(OUT, 'cell.webp'));
  const small = await Promise.all(seq.map(f => sharp(f).resize({ width: 560 }).png().toBuffer()));
  await sharp(small, { join: { animated: true } }).webp({ quality: 62, delay: 90, loop: 0, effort: 6 }).toFile(path.join(OUT, 'cell-turn.webp'));
  await ctx.close();
  return [
    { file: 'cell.webp', page: 'shared/renders/BC-Q-26041.html', state: 'Palletizer retrofit cell, still', crop: 'clip 800x640', size: '800x640', section: '1 Hero panel 1; 18 Final call to action; 20 Contact' },
    { file: 'cell-turn.webp', page: 'shared/renders/BC-Q-26041.html', state: 'Palletizer retrofit cell, quarter turn, ' + seq.length + ' frames', crop: 'clip 800x640', size: '560x448', section: '1 Hero panel 1 (motion)' },
  ];
}

// Live render (decided 2026-12-16): the promo pages show the prototype's own palletizer render.
// Copies it into ../render/ so the promo keeps in step with the prototype. Two patches only:
// turn slowly unless the visitor has reduced motion on, and tell the page when the model is drawn.
function syncRender() {
  const SRC = path.join(DESIGN, 'exports/shared/renders');
  const DST = path.resolve(__dirname, '../render');
  fs.mkdirSync(DST, { recursive: true });
  for (const f of ['three-d-stage.js', 'bc-render-env.js']) fs.copyFileSync(path.join(SRC, f), path.join(DST, f));
  let h = fs.readFileSync(path.join(SRC, 'BC-Q-26041.html'), 'utf8');
  const tag = h.match(/<three-d-stage [^>]*><\/three-d-stage>/);
  const end = '\n</script>\n</body>';
  if (!tag || h.split(end).length !== 2) throw new Error('Render file changed shape: update syncRender in capture.js');
  h = h.replace(tag[0], tag[0] + "\n<script>if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelector('three-d-stage').setAttribute('autorotate', '');</script>");
  h = h.replace(end, "\nwindow.parent.postMessage({ cell: 'ready' }, '*');" + end);
  h = h.replace(/^<!DOCTYPE html>\n/i, '<!DOCTYPE html>\n<!-- Copied by promo/capture/capture.js from design/exports/shared/renders/BC-Q-26041.html. Do not edit here. -->\n');
  fs.writeFileSync(path.join(DST, 'cell.html'), h);
  console.log('render copied to promo/render/');
}

module.exports = { serve, redact, textOf, BANNED, ORIGIN, DESIGN };

if (require.main === module) (async () => {
  syncRender();
  if (process.argv.includes('--render-only')) return;
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const manifest = [];
  const problems = [];
  const placeholders = new Set();
  const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);

  for (const s of SHOTS) {
    if (only.length && !only.includes(s.file)) continue;
    const ctx = await browser.newContext(s.phone ? { ...devices['iPhone 15'] } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    await serve(ctx);
    const pg = await ctx.newPage();
    const errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    await pg.goto(ORIGIN + '/exports/' + s.page);
    await pg.waitForTimeout(1500);
    if (s.before) { await s.before(pg); await pg.waitForTimeout(800); }
    await pg.waitForLoadState('networkidle');
    await redact(pg);
    if (s.crop === 'composer') {
      await pg.evaluate(() => {
        let e = document.querySelector('textarea');
        while (e && e.parentElement && getComputedStyle(e).backgroundColor.replace(/\s/g, '') !== 'rgb(241,241,239)') e = e.parentElement;
        if (e) e.setAttribute('data-shot', 'composer');
      });
      s.crop = '[data-shot="composer"]';
    }
    const text = await textOf(pg, s.crop);
    for (const [re, label] of BANNED) if (re.test(text)) problems.push(`${s.file}: contains "${label}"`);
    (text.match(/\[[^\]\n]{2,40}\]/g) || []).forEach(p => placeholders.add(p + ' (' + s.file + ')'));
    const buf = s.crop ? await pg.locator(s.crop).first().screenshot() : await pg.screenshot();
    const meta = await save(buf, s.file, s.phone ? 1179 : 2000);
    manifest.push({ file: s.file + '.webp', page: s.page, state: s.state, crop: s.crop || 'full window', size: `${meta.width}x${meta.height}`, section: s.section });
    if (errs.length) problems.push(`${s.file}: page error ${errs[0]}`);
    console.log('shot', s.file, `${meta.width}x${meta.height}`);
    await ctx.close();
  }

  if (only.length) {
    // Partial run: shots and checks only; shots.json and the contact sheet are rebuilt by a full run.
    await browser.close();
    if (problems.length) { console.error('\nCHECK FAILED:\n  ' + problems.join('\n  ')); process.exit(1); }
    return console.log('\nCheck passed for ' + only.join(', '));
  }
  manifest.push(...await turntable(browser));
  console.log('shot cell, cell-turn');

  fs.writeFileSync(path.join(OUT, 'shots.json'), JSON.stringify({ built: new Date().toISOString(), source: 'design/exports at HEAD', shots: manifest }, null, 2) + '\n');

  // Contact sheet: every shot on one page for Grant to look through.
  const sheet = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  const tiles = manifest.map(m => {
    const b64 = fs.readFileSync(path.join(OUT, m.file.replace('.webp', '.png').replace('cell-turn.png', 'cell.png'))).toString('base64');
    return `<figure><img src="data:image/png;base64,${b64}"><figcaption><b>${m.file}</b> · ${m.page}<br>${m.state}<br><i>${m.section}</i></figcaption></figure>`;
  }).join('');
  await sheet.setContent(`<style>body{margin:0;padding:24px;background:#1e1e20;color:#ececed;font:13px system-ui}h1{font:700 18px system-ui;margin:0 0 16px}main{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}figure{margin:0;background:#29292c;border-radius:10px;padding:10px}img{width:100%;max-height:300px;object-fit:contain;background:#141416;border-radius:6px}figcaption{margin-top:8px;color:#9d9da3;line-height:1.5}b{color:#ececed}</style><h1>Promo shots · ${manifest.length} · ${new Date().toISOString().slice(0, 10)}</h1><main>${tiles}</main>`);
  await sheet.screenshot({ path: path.join(OUT, 'contact-sheet.png'), fullPage: true });
  await browser.close();

  console.log('\nPlaceholders found (accept or fix in the prototype):');
  placeholders.size ? [...placeholders].forEach(p => console.log('  ' + p)) : console.log('  none');
  if (problems.length) { console.error('\nCHECK FAILED:\n  ' + problems.join('\n  ')); process.exit(1); }
  console.log('\nCheck passed: no pricing words or personal info in captured text.');
})();
