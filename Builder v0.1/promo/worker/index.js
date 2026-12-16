// Promo site Worker: serves the static pages and handles the contact form.
// GET  /api/contact  -> { siteKey } so the page can draw the Turnstile check.
// POST /api/contact  -> checks the form and Turnstile, then emails the request with
//                       Cloudflare Email Routing to the address in the CONTACT_TO secret.
import { EmailMessage } from 'cloudflare:email';

const DISCIPLINES = ['Mechanical', 'Electrical', 'Controls', 'Software', 'Manufacturing'];
const LIMITS = { name: 120, company: 160, email: 200, see: 4000 };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/contact') return env.ASSETS.fetch(request);
    if (request.method === 'GET') return json({ siteKey: env.TURNSTILE_SITE_KEY || '' });
    if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
    try {
      return await contact(request, env);
    } catch (e) {
      console.error('contact failed', e && e.message);
      return json({ error: 'We could not send your request. Please try again in a minute.' }, 500);
    }
  },
};

async function contact(request, env) {
  if (!env.CONTACT_TO || !env.TURNSTILE_SECRET || !env.CONTACT_FROM) {
    console.error('contact route is missing CONTACT_TO, TURNSTILE_SECRET or CONTACT_FROM');
    return json({ error: 'The form is not set up yet. Please try again later.' }, 503);
  }
  const type = request.headers.get('content-type') || '';
  if (!type.includes('application/json')) return json({ error: 'Send the form as JSON.' }, 415);
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return json({ error: 'The form could not be read.' }, 400);

  const f = {};
  for (const k of Object.keys(LIMITS)) f[k] = clean(body[k], LIMITS[k]);
  for (const k of ['name', 'company', 'email']) f[k] = oneLine(f[k]);
  f.discipline = DISCIPLINES.includes(body.discipline) ? body.discipline : 'Not given';
  if (!f.name || !f.company || !/^[^@\s<>"]+@[^@\s<>"]+\.[^@\s<>"]+$/.test(f.email)) {
    return json({ error: 'Please add your name, company and a work email.' }, 400);
  }

  const ok = await turnstile(clean(body.token, 2048), request.headers.get('CF-Connecting-IP'), env.TURNSTILE_SECRET);
  if (!ok) return json({ error: 'The spam check did not pass. Please try it again.' }, 403);

  const subject = `Demo request: ${oneLine(f.company)} (${f.discipline})`;
  const text = [
    'A demo request came in from designengineering.ai.',
    '',
    `Name:       ${f.name}`,
    `Company:    ${f.company}`,
    `Work email: ${f.email}`,
    `Discipline: ${f.discipline}`,
    '',
    'What they want to see:',
    f.see || '(left blank)',
    '',
    'Reply to this email to answer them directly.',
  ].join('\n');

  const raw = mime({ from: env.CONTACT_FROM, to: env.CONTACT_TO, replyTo: f.email, subject, text });
  await env.MAIL.send(new EmailMessage(env.CONTACT_FROM, env.CONTACT_TO, raw));
  return json({ ok: true });
}

async function turnstile(token, ip, secret) {
  if (!token) return false;
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
  const out = await r.json().catch(() => ({}));
  return out.success === true;
}

// Plain text, trimmed, length-capped, no control characters except line breaks.
function clean(v, max) {
  if (typeof v !== 'string') return '';
  return v.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '').trim().slice(0, max);
}
// Header values: one line only, so nothing can add headers.
function oneLine(v) { return v.replace(/[\r\n]+/g, ' ').trim(); }
// RFC 2047 encoding for non-ASCII header text.
function header(v) {
  v = oneLine(v);
  return /^[\x20-\x7e]*$/.test(v) ? v : '=?UTF-8?B?' + b64(v) + '?=';
}
function b64(s) {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
function mime({ from, to, replyTo, subject, text }) {
  const id = `<${crypto.randomUUID()}@${from.split('@')[1]}>`;
  const body = b64(text).replace(/.{76}/g, '$&\r\n');
  return [
    `From: Design Engineering <${oneLine(from)}>`,
    `To: <${oneLine(to)}>`,
    `Reply-To: <${oneLine(replyTo)}>`,
    `Subject: ${header(subject)}`,
    `Message-ID: ${id}`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    body,
  ].join('\r\n');
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=UTF-8', 'cache-control': 'no-store' },
  });
}
