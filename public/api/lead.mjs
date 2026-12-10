// ORVUM website request form — POST /api/lead (owner, 9 Nov 2026).
// Each request is stored with Upstash in Frankfurt for 365 days (KV_REST_API_URL / KV_REST_API_TOKEN, already in the project)
// and emailed to the team through Resend when RESEND_API_KEY is set (LEAD_TO, default truth@orvum.com; LEAD_FROM).
// The answer is ok only when the request was stored or emailed, so a visitor is never told it arrived when it did not.
import { createHash, randomUUID } from 'node:crypto';

const env = process.env;
const STAGE = env.VERCEL_ENV || 'development';
const EMAIL = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;

const line = (v, n) => String(v ?? '').replace(/[\u0000-\u001F\u007F]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const text = (v, n) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/\r\n?/g, '\n').trim().slice(0, n);

function reply(res, code, body) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.end(JSON.stringify(body));
}

async function kv(commands) {
  if (!env.KV_REST_API_URL || !env.KV_REST_API_TOKEN) return null;
  const r = await fetch(`${env.KV_REST_API_URL}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.KV_REST_API_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  });
  if (!r.ok) throw new Error(`storage answered ${r.status}`);
  const out = await r.json();
  const failed = out.find((x) => x && x.error);
  if (failed) throw new Error(`storage error ${failed.error}`);
  return out;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return reply(res, 405, { ok: false, error: 'method' }); }

  // only this website's own pages may send requests
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase();
  let origin = '';
  try { origin = new URL(String(req.headers.origin || '')).host.toLowerCase(); } catch { origin = ''; }
  if (!origin || origin !== host) return reply(res, 403, { ok: false, error: 'origin' });
  if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) return reply(res, 415, { ok: false, error: 'type' });

  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 16000) return reply(res, 413, { ok: false, error: 'size' });
  }
  let b;
  try { b = JSON.parse(raw); } catch { return reply(res, 400, { ok: false, error: 'json' }); }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return reply(res, 400, { ok: false, error: 'json' });

  // automated senders: the hidden field is filled, or the form was sent faster than a person can fill it
  if (b.website || !(Number(b.elapsed) >= 2500)) return reply(res, 200, { ok: true });

  const lead = {
    name: line(b.name, 120), email: line(b.email, 200), company: line(b.company, 160), role: line(b.role, 120),
    message: text(b.message, 3000),
  };
  if (!lead.name || !EMAIL.test(lead.email) || lead.message.length < 10) return reply(res, 422, { ok: false, error: 'fields' });

  const now = new Date();
  const id = `${now.toISOString()}-${randomUUID().slice(0, 8)}`;
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  const who = createHash('sha256').update(`orvum-lead|${ip}`).digest('hex').slice(0, 32);
  const hourKey = `lead:rl:${STAGE}:${who}:${Math.floor(now.getTime() / 3600000)}`;
  const dayKey = `lead:rl:${STAGE}:all:${Math.floor(now.getTime() / 86400000)}`;

  let stored = false;
  try {
    const counts = await kv([['INCR', hourKey], ['EXPIRE', hourKey, 3600], ['INCR', dayKey], ['EXPIRE', dayKey, 86400]]);
    if (counts) {
      if (Number(counts[0].result) > 5 || Number(counts[2].result) > 200) return reply(res, 429, { ok: false, error: 'rate' });
      const record = JSON.stringify({ ...lead, at: now.toISOString(), page: line(b.page, 80) });
      await kv([['SET', `lead:${STAGE}:${id}`, record, 'EX', 31536000], ['LPUSH', `lead:${STAGE}:index`, id], ['LTRIM', `lead:${STAGE}:index`, 0, 4999]]);
      stored = true;
    }
  } catch (e) {
    console.error('lead: storage failed:', e.message);
  }

  let emailed = false;
  if (env.RESEND_API_KEY) {
    try {
      const body = [
        `Name: ${lead.name}`, `Email: ${lead.email}`, `Company: ${lead.company || '—'}`, `Role: ${lead.role || '—'}`, '',
        lead.message, '', `Request ${id} · ${STAGE} · sent from the form on www.orvum.com`,
      ].join('\n');
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: env.LEAD_FROM || 'ORVUM website <onboarding@resend.dev>',
          to: String(env.LEAD_TO || 'truth@orvum.com').split(',').map((s) => s.trim()).filter(Boolean),
          reply_to: lead.email,
          subject: `ORVUM request — ${lead.name}${lead.company ? ` · ${lead.company}` : ''}`,
          text: body,
        }),
      });
      emailed = r.ok;
      if (!r.ok) console.error('lead: email failed:', r.status, (await r.text()).slice(0, 300));
    } catch (e) {
      console.error('lead: email failed:', e.message);
    }
  }

  if (!stored && !emailed) return reply(res, 503, { ok: false, error: 'unavailable' });
  return reply(res, 200, { ok: true });
}
