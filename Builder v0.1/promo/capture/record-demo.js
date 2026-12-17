// Hero demo recording: drives the prototype with a visible cursor and typing, and saves one looping video.
// Run: cd "Builder v0.1/promo/capture" && npm install && node record-demo.js
// Story (Grant, 2026-12-16): Gearbox GB-220 (BC-Q-26048) running hot. Four steps: Upload, Ask, Answer, Deliver.
// Like capture.js, everything happens in the browser only: the prototype files are never changed.
// The answer is revealed piece by piece in the browser to look like it is being written; its text is the prototype's own.
// Output: ../shots/demo.mp4, ../shots/demo-poster.webp, and the step start times written into ../index.html (data-t).
const { chromium } = require('playwright');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFileSync } = require('child_process');
const { serve, redact, textOf, BANNED, ORIGIN } = require('./capture.js');

const OUT = path.resolve(__dirname, '../shots');
const PAGE = path.resolve(__dirname, '../index.html');
const W = 1440, H = 900, FPS = 30;
const wait = ms => new Promise(r => setTimeout(r, ms));
const T0 = Date.now(); const log = s => process.env.DEMO_LOG && console.log(((Date.now() - T0) / 1000).toFixed(1), s);

// Cursor, click ring and dragged file chip, drawn above the page.
async function addCursor(pg, x, y) {
  await pg.evaluate(([x, y]) => {
    const st = document.createElement('style');
    st.textContent = `#dc{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;will-change:transform}
#dc svg{display:block;filter:drop-shadow(0 2px 4px rgba(0,0,0,.45))}
#dc .chip{position:absolute;left:22px;top:20px;display:flex;align-items:center;gap:8px;white-space:nowrap;background:#2b2b2e;color:#ececed;border:1px solid rgba(127,170,208,.6);border-radius:10px;padding:8px 12px;font:500 13px system-ui;box-shadow:0 12px 30px rgba(0,0,0,.45);transition:opacity .25s,transform .25s}
#dc .chip b{font:500 10px ui-monospace,monospace;letter-spacing:.1em;color:#7faad0}
.dc-ring{position:fixed;z-index:2147483646;width:36px;height:36px;margin:-18px 0 0 -18px;border-radius:50%;border:2px solid #4682b4;pointer-events:none;animation:dcr .5s ease-out forwards}
@keyframes dcr{from{transform:scale(.3);opacity:1}to{transform:scale(1.3);opacity:0}}
.dc-hide{opacity:0!important}.dc-in{transition:opacity .35s,transform .35s}.dc-pre{opacity:0;transform:translateY(6px)}`;
    document.head.appendChild(st);
    const c = document.createElement('div'); c.id = 'dc';
    c.innerHTML = '<svg width="22" height="26" viewBox="0 0 22 26"><path d="M2 2l17 11-7.5 1.5L16 23l-3.2 1.4-4-8.5L3 21z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    c.style.transform = `translate(${x}px,${y}px)`;
    document.body.appendChild(c);
  }, [x, y]);
}
async function moveTo(pg, x, y, ms = 900) {
  await pg.evaluate(([x, y, ms]) => { const c = document.getElementById('dc'); c.style.transition = `transform ${ms}ms cubic-bezier(.45,.05,.25,1)`; c.style.transform = `translate(${x}px,${y}px)`; }, [x, y, ms]);
  await pg.mouse.move(x, y, { steps: 8 });
  await wait(ms + 60);
}
async function centerOf(pg, loc) { const b = await loc.boundingBox(); return [Math.round(b.x + b.width / 2), Math.round(b.y + b.height / 2)]; }
async function ring(pg, x, y) {
  await pg.evaluate(([x, y]) => { const r = document.createElement('div'); r.className = 'dc-ring'; r.style.left = x + 'px'; r.style.top = y + 'px'; document.body.appendChild(r); setTimeout(() => r.remove(), 600); }, [x, y]);
}
async function click(pg, loc, { real = true, ms } = {}) {
  const [x, y] = await centerOf(pg, loc);
  await moveTo(pg, x, y, ms);
  await ring(pg, x, y);
  if (real) await pg.mouse.click(x, y); else await wait(120);
  await wait(250);
}

// Frames: Chrome's screencast at full quality, each with its own time stamp.
async function recorder(pg) {
  const cdp = await pg.context().newCDPSession(pg);
  const frames = [];
  cdp.on('Page.screencastFrame', async f => {
    frames.push({ t: f.metadata.timestamp, rt: Date.now() / 1000, data: f.data });
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  return {
    frames,
    async start() { await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 }); const t = Date.now() / 1000; await wait(200); return t; },
    async stop() { const t = Date.now() / 1000; await cdp.send('Page.stopScreencast'); return t; },
  };
}

async function openPage(browser, url, problems) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await serve(ctx);
  const pg = await ctx.newPage();
  pg.on('pageerror', e => problems.push(url + ': ' + e.message));
  await pg.goto(ORIGIN + '/exports/' + url);
  await pg.waitForTimeout(1500);
  await pg.waitForLoadState('networkidle');
  await redact(pg);
  return pg;
}

function checkText(text, label, problems) {
  for (const [re, name] of BANNED) if (re.test(text)) problems.push(`${label}: shows "${name}"`);
}

(async () => {
  const browser = await chromium.launch();
  const problems = [];
  const clips = []; // { frames, from, to }
  const marks = []; // step start times, as [clip index, time]

  // 1 Upload: the manual is dragged into the Manuals folder, then the folder opens.
  {
    const pg = await openPage(browser, 'P07-upload-flow/index.html?project=BC-Q-26048&quiet=1', problems);
    await pg.locator('[aria-label="Close"]').last().click().catch(() => {});
    await addCursor(pg, 1180, 780);
    checkText(await textOf(pg), 'upload', problems);
    const rec = await recorder(pg);
    const from = await rec.start(); marks.push([clips.length, from]); log('marks.push([clips.le');
    await pg.evaluate(() => { const ch = document.createElement('div'); ch.className = 'chip'; ch.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7faad0" stroke-width="1.6"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/></svg>GB-220-manufacturer-manual.pdf <b>PDF · 8.2 MB</b>'; document.getElementById('dc').appendChild(ch); });
    await wait(500);
    // Dropped on the Manuals folder in the folder tree, which then opens.
    const row = pg.locator('text=Manuals').first();
    const [rx, ry] = await centerOf(pg, row);
    await moveTo(pg, rx, ry, 1400);
    await pg.evaluate(() => { const ch = document.querySelector('#dc .chip'); ch.style.opacity = '0'; ch.style.transform = 'scale(.6)'; });
    await ring(pg, rx, ry);
    await pg.mouse.click(rx, ry);
    await wait(700);
    const file = pg.locator('text=GB-220 manufacturer manual').last();
    if (await file.count()) { const [fx, fy] = await centerOf(pg, file); await moveTo(pg, fx, fy, 800); }
    await wait(1400);
    log('clip end'); clips.push({ frames: rec.frames, from, to: await rec.stop() });
    checkText(await textOf(pg), 'upload', problems);
    await pg.context().close();
  }

  // 2 Ask: the question is typed in a new chat in the project.
  {
    const pg = await openPage(browser, 'P01-chat-start-desktop/Design_Engineering_App.html?project=BC-Q-26048', problems);
    await addCursor(pg, 900, 420);
    checkText(await textOf(pg), 'ask', problems);
    const rec = await recorder(pg);
    const from = await rec.start(); marks.push([clips.length, from]); log('marks.push([clips.le');
    const ta = pg.locator('textarea').first();
    await click(pg, ta, { ms: 900 });
    await pg.keyboard.type('The gearbox keeps running hot.', { delay: 65 });
    await wait(500);
    await click(pg, pg.locator('[aria-label="Send"]').first(), { real: false, ms: 800 }); // the prototype's own reply here is generic; the chat continues in step 3
    await wait(500);
    log('clip end'); clips.push({ frames: rec.frames, from, to: await rec.stop() });
    await pg.context().close();
  }

  // 3 Answer and 4 Deliver: the gearbox chat, written out in order, then the technician's findings and the report.
  {
    const pg = await openPage(browser, 'P03-chat-conversation/index.html?chat=Gearbox%20keeps%20running%20hot', problems);
    checkText(await textOf(pg), 'answer', problems);
    const finding = await pg.evaluate(() => {
      const msgs = [...document.querySelectorAll('.p3-msgs > .de-msg')];
      msgs.slice(1).forEach(m => m.classList.add('dc-hide'));
      document.querySelectorAll('.p3-src').forEach(s => s.classList.add('dc-pre', 'dc-in'));
      const text = msgs[2].querySelector('.de-msg-body').innerText.trim();
      // Answer pieces: paragraphs, labels, list items, cards, actions.
      msgs.forEach((m, k) => {
        if (k % 2 === 0) return;
        const parts = [m.querySelector('.de-label')];
        for (const c of m.querySelector('.p3-answer').children) {
          if (/^(UL|OL)$/.test(c.tagName)) parts.push(...c.children); else parts.push(c);
        }
        parts.push(m.querySelector('.p3-actions'));
        parts.filter(Boolean).forEach((p, i) => { p.classList.add('dc-pre', 'dc-in'); p.dataset.dcPart = k + '-' + i; });
      });
      const s = document.getElementById('scroll'); s.scrollTop = 0;
      return text;
    });
    await addCursor(pg, 1100, 300);
    const rec = await recorder(pg);
    const from = await rec.start(); marks.push([clips.length, from]); log('marks.push([clips.le');

    const reveal = async k => {
      await pg.evaluate(k => document.querySelector('.p3-msgs').children[k].classList.remove('dc-hide'), k);
      const n = await pg.evaluate(k => document.querySelectorAll(`[data-dc-part^="${k}-"]`).length, k);
      for (let i = 0; i < n; i++) {
        await pg.evaluate(([k, i]) => {
          const p = document.querySelector(`[data-dc-part="${k}-${i}"]`); p.classList.remove('dc-pre');
          p.querySelectorAll('button, .de-cite, [class*="cite"]').forEach(b => { const m = (b.innerText || '').trim().match(/^\d$/); if (m) document.getElementById('src-' + m[0])?.classList.remove('dc-pre'); });
          const s = document.getElementById('scroll'); const r = p.getBoundingClientRect();
          if (r.bottom > innerHeight - 230) s.scrollBy({ top: r.bottom - innerHeight + 260, behavior: 'smooth' });
        }, [k, i]);
        await wait(i === 0 ? 700 : 380);
      }
    };
    await wait(500);
    await reveal(1); log('await reveal(1);');
    await pg.evaluate(() => document.querySelectorAll('.p3-src').forEach(s => s.classList.remove('dc-pre')));
    const cite = pg.locator('.p3-answer >> text=/^1$/').first();
    if (await cite.count()) { const [cx, cy] = await centerOf(pg, cite); await moveTo(pg, cx, cy, 900); await ring(pg, cx, cy); await pg.mouse.click(cx, cy).catch(() => {}); }
    await wait(1600);

    marks.push([clips.length, Date.now() / 1000]); log('marks.push([clips.le');
    const ta = pg.locator('#ta');
    await click(pg, ta, { ms: 900 });
    await pg.keyboard.type(finding, { delay: 28 });
    await wait(400);
    await click(pg, pg.locator('.p3-dock [aria-label="Send"]').first(), { real: false, ms: 700 });
    await ta.fill('');
    await pg.evaluate(() => { const m = document.querySelector('.p3-msgs').children[2]; m.classList.remove('dc-hide'); const s = document.getElementById('scroll'); s.scrollTo({ top: s.scrollHeight, behavior: 'smooth' }); });
    await wait(900);
    await reveal(3); log('await reveal(3);');
    await pg.evaluate(() => { const s = document.getElementById('scroll'); s.scrollTo({ top: s.scrollHeight, behavior: 'smooth' }); });
    await wait(700);
    const report = pg.locator('text=Gearbox GB-220 findings report').last();
    if (await report.count()) { const [x, y] = await centerOf(pg, report); await moveTo(pg, x, y, 1000); await ring(pg, x, y); }
    await wait(2200);
    log('clip end'); clips.push({ frames: rec.frames, from, to: await rec.stop() });
    checkText(await textOf(pg), 'deliver', problems);
    await pg.context().close();
  }
  await browser.close();

  if (problems.length) { console.error('CHECK FAILED:\n  ' + problems.join('\n  ')); process.exit(1); }

  // Frames to one constant-rate video. Each frame lasts until the next one arrives.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-'));
  const list = [];
  let n = 0, total = 0;
  const offsets = []; // clip start offset in the video
  for (const c of clips) {
    offsets.push(total);
    // Screencast stamps run on Chrome's clock; shift them onto ours by the smallest arrival delay.
    const shift = Math.min(...c.frames.map(f => f.rt - f.t));
    c.frames.forEach(f => { f.t += shift; });
    const fr = c.frames.filter(f => f.t >= c.from - 0.05 && f.t <= c.to);
    if (!fr.length) throw new Error('No frames recorded');
    // At most one frame per video frame: a newer picture replaces one that came too soon after the last.
    for (let i = 1; i < fr.length;) { if (fr[i].t - fr[i - 1].t < 1 / FPS) { fr[i - 1].data = fr[i].data; fr.splice(i, 1); } else i++; }
    fr.forEach((f, i) => {
      const end = i + 1 < fr.length ? fr[i + 1].t : c.to;
      const d = Math.max(end - Math.max(f.t, c.from), 1 / FPS);
      const file = path.join(dir, String(n++).padStart(5, '0') + '.jpg');
      fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
      list.push(`file '${file}'\nduration ${d.toFixed(4)}`);
      total += d;
    });
  }
  list.push(list[list.length - 1].split('\n')[0]);
  fs.writeFileSync(path.join(dir, 'list.txt'), list.join('\n'));
  const mp4 = path.join(OUT, 'demo.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'),
    '-vf', `fps=${FPS},scale=${W}:${H}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-tune', 'stillimage', '-movflags', '+faststart', '-an', mp4]);
  await sharp(path.join(dir, '00000.jpg')).webp({ quality: 82 }).toFile(path.join(OUT, 'demo-poster.webp'));
  fs.rmSync(dir, { recursive: true, force: true });

  // Step start times (seconds into the video) go onto the demo step buttons in index.html.
  const starts = marks.map(([ci, t]) => +(offsets[ci] + Math.max(0, t - clips[ci].from)).toFixed(2));
  let html = fs.readFileSync(PAGE, 'utf8');
  starts.forEach((s, i) => { html = html.replace(new RegExp(`(<button type="button" data-i="${i}"[^>]*? data-t=")[^"]*"`), `$1${s}"`); });
  html = html.replace(/(<video[^>]*data-dur=")[^"]*"/, `$1${total.toFixed(2)}"`);
  fs.writeFileSync(PAGE, html);

  const mb = (fs.statSync(mp4).size / 1048576).toFixed(1);
  console.log(`demo.mp4: ${total.toFixed(1)} s, ${n} frames in, ${mb} MB. Step starts: ${starts.join(', ')}`);
})();
