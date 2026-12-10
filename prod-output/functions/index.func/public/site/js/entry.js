/**
 * Public page: "Enter demo", the eight-digit access gate and the transition into the Intelligence Core.
 * The code is checked by the server (scrypt, rate limited, HttpOnly session cookie). This page never holds the code,
 * a hash of it, or any private data. The demo behind the gate is synthetic and is not production security: see
 * docs/core-experience/ARCHITECTURE.md § Access.
 */
                                                                                                        
const conn = ()                        => (globalThis                                   ).CONN;
const $ =                                  (s        , el             = document)           => el.querySelector   (s);

const root = document.documentElement; const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const gate = $('#gate'); const input = $                  ('#pin-in'); const pin = $('#gate .pin'); const msg = $('#gate-msg');
/** the code length comes from the page (the gate field's maxlength), so the server and the page cannot disagree */
const CODE_LEN = input?.maxLength && input.maxLength > 0 ? input.maxLength : 8;
let opener                     = null; let busy = false; let lockUntil = 0; let lockTimer = 0;

function paint()       { if (!input || !pin) return; const v = input.value; pin.querySelectorAll('span').forEach((c, i) => { c.classList.toggle('on', i < v.length); c.classList.toggle('cur', i === Math.min(v.length, CODE_LEN - 1) && document.activeElement === input); }); pin.classList.toggle('focus', document.activeElement === input); }
function say(t        , cls = '')       { if (msg) { msg.textContent = t; msg.className = `gate-msg ${cls}`; } }
function open(reason = '')       { if (!gate || !input || !pin) return; opener = document.activeElement                      ; gate.hidden = false; input.value = ''; pin.className = 'pin'; paint(); say(reason); conn()?.skip?.(); window.setTimeout(() => input.focus(), 30); setLocked(); }
/** demo.orvum.com shows only the private prototype's entrance: the gate stays open on the globe (no website to return to) */
const GATE_ONLY = root.classList.contains('gate-only');
function close()       { if (GATE_ONLY) return; if (gate) gate.hidden = true; opener?.focus(); }
function setLocked()       {
  if (!gate || !input) return; const left = Math.ceil((lockUntil - Date.now()) / 1000); const on = left > 0;
  gate.querySelectorAll                   ('.keypad button').forEach((b) => { b.disabled = on; }); input.disabled = on;
  if (on) { say(`Too many attempts. Try again in ${left} s.`, 'bad'); window.clearTimeout(lockTimer); lockTimer = window.setTimeout(setLocked, 1000); }
  else if (lockTimer) { lockTimer = 0; say('You can try again.'); input.focus(); }
}
function wrong(left                    )       { if (!pin || !input) return; pin.className = 'pin bad'; if (!reduced) pin.classList.add('shake'); window.setTimeout(() => { pin.className = 'pin'; input.value = ''; paint(); }, 650); say(left !== undefined ? `That code is not right. ${left} attempt${left === 1 ? '' : 's'} left before a pause.` : 'That code is not right.', 'bad'); }
async function submit()                {
  if (!input || busy || input.value.length !== CODE_LEN) return; busy = true; say('Checking…');
  try {
    const r = await fetch('/api/pin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ pin: input.value }) });
    const j = (await r.json().catch(() => ({})))                                                        ;
    if (r.ok && j.ok) success();
    else if (r.status === 429) { lockUntil = Date.now() + (j.retryAfter ?? 60) * 1000; input.value = ''; paint(); setLocked(); }
    else wrong(j.left);
  } catch { say('The demo server could not be reached. Nothing was sent anywhere else.', 'bad'); }
  busy = false;
}
function success()       {
  if (pin) pin.className = 'pin ok'; say('Welcome. Entering the Intelligence Core…', 'ok');
  try { conn()?.impact?.(0, 0); conn()?.pulse?.(); } catch { /* the transition does not depend on the globe */ }
  // the card steps back into the light as the world takes over (entry.css #gate.leaving), then the warp carries on into the app
  window.setTimeout(() => { gate?.classList.add('leaving'); root.classList.add('warping'); }, reduced ? 0 : 240);
  window.setTimeout(() => { if (gate) gate.hidden = true; }, reduced ? 50 : 760);
  window.setTimeout(() => location.assign('/app/#/core'), reduced ? 260 : 1600);
}
function note(t        )       { let n = $('#entry-note'); if (!n) { n = document.createElement('p'); n.id = 'entry-note'; n.setAttribute('role', 'status'); document.body.appendChild(n); } n.textContent = t; const el = n; window.setTimeout(() => el.remove(), 6000); }

document.querySelectorAll             ('[data-demo]').forEach((b) => b.addEventListener('click', (e) => {
  e.preventDefault();
  void fetch('/api/session', { credentials: 'same-origin', cache: 'no-store' }).then((r) => { if (r.ok) { root.classList.add('warping'); window.setTimeout(() => location.assign('/app/#/core'), reduced ? 200 : 900); } else open(); }).catch(() => open());
}));
input?.addEventListener('input', () => { input.value = input.value.replace(/\D/g, '').slice(0, CODE_LEN); paint(); if (input.value.length === CODE_LEN) void submit(); });
input?.addEventListener('focus', paint); input?.addEventListener('blur', paint);
input?.addEventListener('keydown', (e) => { if (e.key === 'Enter') void submit(); });
pin?.addEventListener('click', () => input?.focus());
gate?.querySelectorAll                   ('.keypad button').forEach((b) => b.addEventListener('click', () => {
  if (!input) return; const k = b.dataset['k'];
  if (k === 'back') input.value = input.value.slice(0, -1); else if (k === 'clear') input.value = ''; else if (k && input.value.length < CODE_LEN) input.value += k;
  paint(); if (input.value.length === CODE_LEN) void submit(); else input.focus();
}));
$('#gate .gate-x')?.addEventListener('click', close);
gate?.addEventListener('click', (e) => { if (e.target === gate) close(); });
gate?.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { e.preventDefault(); close(); return; }
  if (e.key === 'Tab') { const f = [...gate.querySelectorAll             ('button:not(:disabled), input:not(:disabled)')]; const i = f.indexOf(document.activeElement               ); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1]?.focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0]?.focus(); } }
});
// ── Contact: ORVUM takes enquiries on LinkedIn (owner decision 6 Nov 2026), so Contact opens a short note with the link;
//    "Explore the platform" opens the demo entry; Privacy is a real page. Runs before the design file's own link notes. ──
const contact = $('#contact'); let contactOpener                     = null;
function openContact()       { if (!contact) return; contactOpener = document.activeElement                      ; contact.hidden = false; conn()?.skip?.(); window.setTimeout(() => { $             ('#contact .contact-go a')?.focus(); }, 30); }
function closeContact()       { if (contact) contact.hidden = true; contactOpener?.focus(); }
addEventListener('click', (e) => {
  const a = (e.target                  )?.closest             ('[data-go]'); if (!a) return; const go = a.dataset['go'];
  if (go === 'contact') { e.preventDefault(); e.stopImmediatePropagation(); openContact(); }
  else if (go === 'platform') { e.preventDefault(); e.stopImmediatePropagation(); document.querySelector             ('[data-demo]')?.click(); }
  else if (go === 'privacy') e.stopImmediatePropagation();
}, true);
$('#contact .gate-x')?.addEventListener('click', closeContact);
contact?.addEventListener('click', (e) => { if (e.target === contact) closeContact(); });
contact?.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { e.preventDefault(); closeContact(); return; }
  if (e.key === 'Tab') { const f = [...contact.querySelectorAll             ('button, a[href]')]; const i = f.indexOf(document.activeElement               ); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1]?.focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0]?.focus(); } }
});
const params = new URLSearchParams(location.search);
if (params.has('contact')) { openContact(); history.replaceState(null, '', location.pathname); }
if (params.has('locked')) open('Enter the access code to open the private demo.');
if (params.has('expired')) open('Your demo session ended. Enter the code again.');
if (params.has('signed-out')) note('Signed out. The private demo is closed.');
if (params.has('locked') || params.has('expired') || params.has('signed-out')) history.replaceState(null, '', location.pathname);
if (GATE_ONLY && gate?.hidden) open(params.has('signed-out') ? 'Signed out. Enter the code to open the demo again.' : '');
