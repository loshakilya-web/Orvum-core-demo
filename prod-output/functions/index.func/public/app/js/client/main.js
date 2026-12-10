/**
 * ORVUM Core Experience — browser shell. Thin by design: routing, fragment loading, delegated actions, the read-back
 * confirmation flow, uploads, the global filter, dialogs with focus management, Ask ORVUM (text and voice) and the
 * globe stage. It holds no business data and no business rules: every number and every decision comes from the
 * server through the experience contracts. Network calls go to this origin only (CSP connect-src 'self').
 */
import { coreStage,                                    } from '../ui/index.js';
import { createVoice } from './voice.js';

                                    
const $ =                                  (s        , el             = document)           => el.querySelector   (s);
const stage = coreStage((globalThis                                       ).CONN);
let route = 'core'; let landing = 'core'; let param                = null; let panelStack                                 = []; let panelOpener                     = null; let pendingEnv              = null; let dialogOpener                     = null;

async function api          (path        , body       )             {
  const r = await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin' } : { credentials: 'same-origin', cache: 'no-store' });
  if (r.status === 401) { location.replace('/?expired=1'); throw new Error('signed out'); }
  return (await r.json())     ;
}
const q = (o                               ) => Object.entries(o).filter(([, v]) => v !== null).map(([k, v]) => `${k}=${encodeURIComponent(v          )}`).join('&');

// ── Core presence states ──
const LABEL                            = { quiet: 'available', attentive: 'attentive', listening: 'listening', thinking: 'thinking', responding: 'responding', alert: 'needs attention', celebration: 'a moment', calm: 'back to calm' };
let moodTimer = 0;
function mood(m           )       { const o = $('#orb'); if (o) o.dataset['mood'] = m; const l = $('#state-label'); if (l) l.textContent = `ORVUM · ${LABEL[m]}`; stage.mood(m); window.clearTimeout(moodTimer); if (m === 'responding' || m === 'alert' || m === 'thinking') moodTimer = window.setTimeout(() => mood('calm'), m === 'alert' ? 4000 : 1600); else if (m === 'calm') moodTimer = window.setTimeout(() => mood('quiet'), 2500); }
/** A short message. The same text already on screen is renewed, never stacked (audit V02: a role switch showed it twice). */
function toast(text        , kind                    = '', ms         )       {
  const box = $('#toasts'); const same = box ? [...box.querySelectorAll             ('.toast')].find((x) => x.textContent === text) : undefined; if (same) same.remove();
  const t = document.createElement('div'); t.className = `toast ${kind}`; t.setAttribute('role', kind === 'bad' ? 'alert' : 'status'); t.textContent = text; $('#toasts')?.appendChild(t); window.setTimeout(() => t.remove(), ms ?? (kind === 'bad' ? 7000 : 4200)); }

// ── routing ──
function parse()       { if (location.hash && !location.hash.startsWith('#/')) return; const h = location.hash.replace(/^#\/?/, '').split('/').map((x) => decodeURIComponent(x)); if (h[0] === 's' && h[1]) { route = h[1]; param = h.slice(2).join('/') || null; } else { route = 'core'; param = null; } }
/** counts navigations, so an action that finishes late (a role switch) does not pull the person away from where they went */
let navSeq = 0;
/** the narrow-screen menu closes whenever the page changes */
function closeNav()       { $('#nav')?.classList.remove('open'); document.querySelectorAll('[data-act="nav.toggle"]').forEach((b) => { b.setAttribute('aria-expanded', 'false'); }); }
function go(r        , p                )       { navSeq++; closeNav(); const h = r === 'core' ? '#/core' : `#/s/${encodeURIComponent(r)}${p ? '/' + p.split('/').map(encodeURIComponent).join('/') : ''}`; if (location.hash !== h) history.pushState(null, '', h); parse(); closePanel(true); pendingEnv = null; closeDialog(false); void render(true); }
addEventListener('popstate', () => { if (location.hash && !location.hash.startsWith('#/')) return; navSeq++; closeNav(); parse(); closePanel(true); pendingEnv = null; closeDialog(false); void render(true); });
addEventListener('hashchange', () => { if (location.hash && !location.hash.startsWith('#/')) return; const before = `${route}/${param ?? ''}`; parse(); if (before !== `${route}/${param ?? ''}`) { navSeq++; closeNav(); pendingEnv = null; closeDialog(false); void render(true); } });

async function renderShell(seq         )                { const s = await api                                                (`/x/shell?${q({ route })}`); if (seq !== undefined && seq !== renderSeq) return;
  // the store floor and brand partners have their own home (Sales Advisor OS, Brand OS): the hub is not theirs
  if (s.landing) landing = s.landing;
  if (route === 'core' && s.landing && s.landing !== 'core') { go(s.landing); return; } const top = $('#top'), nav = $('#nav'); if (top) top.innerHTML = s.top; if (nav) nav.innerHTML = s.nav; const role = $                   ('#role'); if (role) role.onchange = () => void setRole(role.value); }
/** Laptop screens: tell the globe the free band between the greeting and the attention list, so the whole world sits
 *  centred there instead of behind the lists (the globe keeps its original framing wherever it already fits). */
function frameWorld()       {
  const g = $('.hub .greet'), a = $('.hub .centre > div:last-child');
  if (!g || !a || innerWidth < 1100) { stage.setFrame(null); return; }
  stage.setFrame({ top: g.getBoundingClientRect().bottom + 14, bottom: a.getBoundingClientRect().top - 10 });
}
/** A module's context window stands over the right of the hub. Whatever it would cover (the right module column and, on
 *  smaller screens, the greeting and the attention list) steps back while it is open, so nothing shows through it. */
function clearUnderWindow()       {
  const parts = [...document.querySelectorAll             ('.hub .col.r, .hub .greet, .hub .centre > div:last-child')];
  parts.forEach((p) => { p.classList.remove('under-window'); });
  const w = $('.window'); if (!w || innerWidth < 1100) return;
  const wr = w.getBoundingClientRect(); const left = wr.left - 28;   // the window slides in from 24 px to the right
  parts.forEach((p) => { const r = p.getBoundingClientRect(); if (r.right > left && r.left < wr.right && r.bottom > wr.top && r.top < wr.bottom) p.classList.add('under-window'); });
}
addEventListener('resize', () => { if (route === 'core') { frameWorld(); clearUnderWindow(); } });
let renderSeq = 0;   // a newer render (e.g. navigation right after a role switch) wins; a slower older one never overwrites it
async function render(changed = false)                {
  const seq = ++renderSeq; const hub = route === 'core'; document.body.classList.toggle('on-hub', hub); stage.pause(!hub);
  const keep = (document.activeElement                      )?.dataset?.['k'] ?? (document.activeElement                      )?.id ?? null;
  // the top bar and the page are fetched together (one round trip instead of two); each is written when it arrives
  const shell = renderShell(seq).catch((e         ) => { console.error(e); }); const main = $('#main'); if (!main) { await shell; return; }
  try {
    if (hub) { const r = await api                  (`/x/hub?${q({ route })}`); if (seq !== renderSeq) return; main.innerHTML = r.html; frameWorld(); clearUnderWindow(); document.title = 'Intelligence Core · ORVUM'; stage.setShift($('.window') && innerWidth >= 1100 ? -Math.min(240, innerWidth * 0.16) : 0); if (changed) void moment(); }
    else { const r = await api                                                         (`/x/screen?${q({ route, param })}`); if (seq !== renderSeq) return; main.innerHTML = r.html; document.title = `${r.title} · ORVUM`; if (r.mood) mood(r.mood); if (changed && route === landing) void moment(); }
  } catch (e) { main.innerHTML = '<div class="note note-error" role="alert"><b>Something failed.</b> This part could not load; the rest of ORVUM still works.</div>'; console.error(e); }
  await shell;
  if (changed) { window.scrollTo(0, 0); if (!hub) { main.setAttribute('tabindex', '-1'); main.focus({ preventScroll: true }); } }
  else if (keep) { const el = document.querySelector             (`[data-k="${CSS.escape(keep)}"]`) ?? document.getElementById(keep); if (el) { el.focus({ preventScroll: true }); if (el instanceof HTMLInputElement && (el.type === 'text' || el.type === 'search')) { const v = el.value.length; el.setSelectionRange(v, v); } } }
  if (panelStack.length) void renderPanel();
}
async function setRole(r        )                {
  const at = navSeq; const res = await api                      ('/x/role', { role: r }); toast('Founder role preview: now viewing as another synthetic person.', '', 2600);
  // land on the new person's home (the hub, My Day or the brand workspace), unless they already went somewhere else meanwhile
  if (navSeq === at) go(res.landing ?? 'core'); else void render(true);
}

// ── Deep Dive panel ──
async function openPanel(key        , opener                    )                { if (!panelStack.length) panelOpener = opener; const i = panelStack.findIndex((p) => p.key === key); panelStack = i >= 0 ? panelStack.slice(0, i + 1) : [...panelStack, { key, tab: 'quick' }]; await renderPanel(); window.setTimeout(() => $             ('#panel h2')?.focus(), 30); mood('attentive'); }
async function renderPanel()                {
  const el = $('#panel'); if (!el) return; const cur = panelStack[panelStack.length - 1];
  if (!cur) { el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); el.innerHTML = ''; return; }
  const r = await api                  (`/x/panel?${q({ route, key: cur.key, tab: cur.tab, depth: String(panelStack.length - 1) })}`); el.innerHTML = r.html; el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
  const crumbs = el.querySelector('.pcrumbs'); if (crumbs) crumbs.innerHTML = panelStack.slice(0, -1).map((p, i) => `<button type="button" data-act="panel.to" data-index="${i}">${p.key.split(':')[0]}: ${p.key.split(':')[1] ?? ''}</button><span aria-hidden="true">›</span>`).join('');
}
function closePanel(silent = false)       { panelStack = []; void renderPanel(); if (!silent && panelOpener?.isConnected) panelOpener.focus(); panelOpener = null; }

// ── dialogs: modal, labelled, focus trapped, Escape closes, focus returns to the opener ──
function dialog(htmlStr        )              { closeDialog(false); dialogOpener = document.activeElement                      ; const o = document.createElement('div'); o.className = 'overlay'; o.innerHTML = htmlStr; document.body.appendChild(o); const d = o.querySelector             ('[role="dialog"]'); if (d && !d.getAttribute('aria-labelledby') && !d.getAttribute('aria-label')) { const h = d.querySelector('h2'); if (h) { h.id ||= 'dlg-h'; d.setAttribute('aria-labelledby', h.id); } } const f = o.querySelector             ('input, button, select, textarea'); f?.focus(); return o; }
function closeDialog(restore = true)       { document.querySelectorAll('.overlay').forEach((o) => o.remove()); if (restore && dialogOpener?.isConnected) dialogOpener.focus(); }
document.addEventListener('keydown', (e) => {
  const o = $('.overlay');
  if (o && e.key === 'Tab') { const f = [...o.querySelectorAll             ('button:not([disabled]), input:not([disabled]), select, textarea, [tabindex="0"]')]; const i = f.indexOf(document.activeElement               ); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1]?.focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0]?.focus(); } }
  if (e.key === 'Escape') { if (o) { pendingEnv = null; closeDialog(); return; } if (panelStack.length) { panelStack.pop(); if (panelStack.length) void renderPanel(); else closePanel(); return; } hideAsk(); }
  if (e.key === 'Enter' && (e.target               ).matches('tr[data-open], li[data-open]')) { e.preventDefault(); void openPanel((e.target               ).dataset['open'] ?? '', e.target               ); }
  if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); openSearch(); }
  if (e.key === '/' && !(e.target               ).matches('input, textarea, select')) { e.preventDefault(); openAsk(); }
});

// ── commands: read-back first when the server says it is consequential ──
async function command(env      , opener                     )                {
  mood('thinking'); const prep = await api                             ('/x/prepare', { env, route });
  if (prep.readBack) { pendingEnv = env; dialogOpener = opener ?? (document.activeElement                      ); dialog(prep.readBack); mood('attentive'); return; }
  await execute(env);
}
async function execute(env      )                {
  const r = await api                                                                                                                                             ('/x/cmd', { env, route });
  toast(r.message, r.result.ok ? 'ok' : 'bad'); mood(r.result.ok ? 'responding' : r.result.code === 'FORBIDDEN' ? 'calm' : 'alert');
  const d = r.result.data; if (r.result.ok && d?.go) { go(d.go.route, d.go.param ?? null); return; } await render(); if (r.result.ok && d?.open && !stayAtTill(env)) void openPanel(d.open, null);
}
/** At the till a quick stock action stays on the till: the message says what happened; no detail panel opens over the basket. */
const QUICK_AT_TILL = new Set(['hold.create', 'stock.quarantine', 'transfer.propose', 'request.create', 'transfer.send']);
const stayAtTill = (env      )          => ['F1', 'F2', 'F6'].includes(route) && QUICK_AT_TILL.has(String(env['name']));
function argsFrom(el             )       { const raw = el.dataset['args']; try { return raw ? (JSON.parse(raw)        ) : {}; } catch { return {}; } }
function formArgs(form                 )       {
  const out       = {}; form.querySelectorAll                                                            ('[name]').forEach((i) => {
    if (i instanceof HTMLInputElement && i.type === 'checkbox') { out[i.name] = i.checked; return; } if (i instanceof HTMLInputElement && i.type === 'radio' && !i.checked) return;
    const t = i.dataset['type']; const v = i.value; if (t === 'number') out[i.name] = v === '' ? null : Number(v); else if (t === 'date') out[i.name] = v ? Date.parse(v + 'T00:00:00Z') - 3600e3 : null; else if (t === 'json') { try { out[i.name] = JSON.parse(v); } catch { out[i.name] = null; } } else if (t === 'list') out[i.name] = v.split(',').map((x) => x.trim()).filter(Boolean); else out[i.name] = v;
  });
  return { ...argsFrom(form), ...out };
}

// ── delegated clicks: the innermost control wins ──
document.addEventListener('click', (e) => {
  const t = (e.target               ).closest             ('[data-go], [data-open], [data-act]'); if (!t || (t                     ).disabled || t.getAttribute('aria-disabled') === 'true') return;
  if (t.dataset['go']) { e.preventDefault(); $('#nav')?.classList.remove('open'); if (t.dataset['act'] === 'dialog.close') closeDialog(false); go(t.dataset['go'], t.dataset['param'] ?? null); if (!t.dataset['act']) return; }
  if (t.dataset['open']) { e.preventDefault(); if (t.dataset['act'] === 'dialog.close') closeDialog(false); void openPanel(t.dataset['open'], t); if (!t.dataset['act'] || t.dataset['act'] === 'dialog.close') return; }
  const a = t.dataset['act']; if (!a) return; if (t.tagName === 'FORM') return; e.preventDefault(); void act(a, t);
});
document.addEventListener('submit', (e) => { const f = e.target                   ; e.preventDefault(); const a = f.dataset['act']; if (a === 'ask.submit') { const i = $                  ('#ask-in'); void ask(i?.value ?? '', 'text'); return; } if (a === 'cmd') { void command({ name: f.dataset['cmd'], args: formArgs(f), via: 'ui', ...(f.dataset['idem'] ? { idempotencyKey: f.dataset['idem'] } : {}) }, f.querySelector             ('button[type="submit"]')); return; } if (a) void act(a, f); });
let typing = 0;
document.addEventListener('input', (e) => { const el = e.target                    ; const b = el.dataset['bind']; if (!b || !(el.type === 'text' || el.type === 'search' || el.tagName === 'TEXTAREA')) return; window.clearTimeout(typing); typing = window.setTimeout(() => void bind(el, b), 260); });
document.addEventListener('change', (e) => {
  const el = e.target                    ; if (el.id === 'role') return;
  if (el.dataset['file']) { void uploadFiles(el, el.dataset['file']); return; }
  const b = el.dataset['bind']; if (b && !(el.type === 'text' || el.type === 'search' || el.tagName === 'TEXTAREA')) void bind(el, b);
});
async function bind(el                  , key        )                { const value = el.type === 'checkbox' ? el.checked : el.type === 'number' || el.type === 'range' ? (el.value === '' ? null : el.valueAsNumber) : el.value; await api('/x/ui', { key, value, route }); await render(); }

async function act(a        , t             )                {
  const d = t.dataset;
  switch (a) {
    case 'cmd': await command({ name: d['cmd'], args: argsFrom(t), via: 'ui', ...(d['idem'] ? { idempotencyKey: d['idem'] } : {}) }, t); return;
    case 'confirm.yes': { const env = pendingEnv; pendingEnv = null; closeDialog(); if (env) await execute(env); return; }
    case 'confirm.no': pendingEnv = null; closeDialog(); toast('Cancelled. Nothing changed.'); return;
    case 'dialog.close': closeDialog(); return;
    case 'ui': await api('/x/ui', { key: d['key'], value: d['value'] ?? null, route }); await render(); return;
    case 'tab': await api('/x/ui', { key: `tab.${d['group'] ?? ''}`, value: d['key'], route }); await render(); return;
    case 'table.sort': await api('/x/ui', { key: `sort.${d['table'] ?? ''}`, value: { key: d['key'], dir: d['dir'] }, route }); await render(); return;
    case 'panel.tab': { const c = panelStack[panelStack.length - 1]; if (c) { c.tab = d['tab'] ?? 'quick'; await renderPanel(); $             (`#panel [data-act="panel.tab"][data-tab="${c.tab}"]`)?.focus(); } return; }
    case 'panel.back': panelStack.pop(); if (panelStack.length) await renderPanel(); else closePanel(); return;
    case 'panel.close': closePanel(); return;
    case 'panel.to': panelStack = panelStack.slice(0, Number.parseInt(d['index'] ?? '0', 10) + 1); await renderPanel(); return;
    case 'hub.card': { const sel = (await api                 ('/x/ui', { key: 'hub.selected', value: t.getAttribute('aria-expanded') === 'true' ? null : d['id'], route }), t.getAttribute('aria-expanded') !== 'true'); const r = t.getBoundingClientRect(); if (sel) stage.impact(((r.left + r.width / 2) / innerWidth) * 2 - 1, ((r.top + r.height / 2) / innerHeight) * 2 - 1); mood(sel ? 'responding' : 'calm'); await render(); if (sel) $             ('.window h2')?.focus(); return; }
    case 'hub.close': { const id = (await api('/x/ui', { key: 'hub.selected', value: null, route }), $             ('.mcard.on')?.dataset['k']); await render(); if (id) document.querySelector             (`[data-k="${CSS.escape(id)}"]`)?.focus(); return; }
    case 'hub.context': await api('/x/ui', { key: 'hub.context', value: d['context'], route }); await api('/x/ui', { key: 'hub.selected', value: null, route }); await render(); return;
    case 'nav.toggle': { const open = $('#nav')?.classList.toggle('open') ?? false; document.querySelectorAll('[data-act="nav.toggle"]').forEach((b) => { b.setAttribute('aria-expanded', String(open)); }); return; }
    case 'skip': { const m = $             ('#main'); m?.setAttribute('tabindex', '-1'); m?.focus(); return; }
    case 'rail.group': { const g = t.closest             ('.rail-group'); const open = !g?.classList.contains('open'); closeMenus(); if (g && open) { g.classList.add('open'); t.setAttribute('aria-expanded', 'true'); g.querySelector             ('.nav-item')?.focus(); } return; }
    case 'theme.toggle': { const next = document.documentElement.dataset['theme'] === 'light' ? 'dark' : 'light'; document.documentElement.dataset['theme'] = next; try { localStorage.setItem('orvum-x-theme', next); } catch { /* optional */ } await renderShell(); return; }
    case 'session.logout': try { await fetch('/api/logout', { method: 'POST', credentials: 'same-origin' }); } finally { location.replace('/?signed-out=1'); } return;
    case 'search.open': openSearch(); return;
    case 'filter.open': await openFilter(); return;
    case 'filter.apply': await applyFilter(); return;
    case 'filter.reset': await api('/x/scope', { scope: { legalEntities: '*', stores: '*', channels: '*', regions: '*', brands: '*', categories: '*', seasons: '*', suppliers: '*', period: 'W44' }, route }); closeDialog(); toast('Filter reset to your default scope.'); await render(); return;
    case 'ask.focus': openAsk(); return;
    case 'ask.about': await ask(d['q'] ?? '', 'text'); return;
    case 'ask.hide': hideAsk(); return;
    case 'ask.confirm': if (askEnv) { const env = askEnv; askEnv = null; hideAsk(); await command(env, t); } return;
    case 'moment.ok': await api('/x/cmd', { env: { name: 'moment.dismiss', args: { id: d['id'] }, via: 'ui' } }); closeDialog(); mood('calm'); return;
    case 'moment.off': await api('/x/cmd', { env: { name: 'moment.dismiss', args: { id: d['id'] }, via: 'ui' } }); await api('/x/cmd', { env: { name: 'persona.set', args: { prefs: { moments: false } }, via: 'ui' } }); closeDialog(); toast('Moments are off. Turn them back on in My Settings.'); mood('calm'); return;
    default: { const r = await api                                                                                                          ('/x/uiact', { action: a, data: { ...d }, route }); if (r.toast) toast(r.toast, 'ok'); if (!r.ok && r.message) toast(r.message, 'bad'); if (r.go) { go(r.go.route, r.go.param ?? null); return; } await render(); if (r.open) void openPanel(r.open, null); }
  }
}

// ── rail flyouts and the account menu: close on navigation, outside click and Escape ──
function closeMenus()       {
  document.querySelectorAll             ('.rail-group.open').forEach((g) => { g.classList.remove('open'); g.querySelector('.rail-btn')?.setAttribute('aria-expanded', 'false'); });
  document.querySelectorAll                    ('details.avatar-menu[open]').forEach((d) => { d.open = false; });
}
document.addEventListener('click', (e) => { const t = e.target               ; if (!t.closest('.rail-group, details.avatar-menu') || t.closest('[data-go], [data-act="session.logout"]')) closeMenus(); }, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.querySelector('.rail-group.open, details.avatar-menu[open]')) { const g = document.querySelector             ('.rail-group.open .rail-btn'); closeMenus(); g?.focus(); } }, true);

// ── search and global filter ──
function openSearch()       {
  const o = dialog(`<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="search-h"><h2 id="search-h">Search ORVUM</h2><input class="inp" id="search-q" placeholder="Product, SKU, barcode, client, order, receipt, brand, supplier…" aria-label="Search" autocomplete="off"><div id="search-res" aria-live="polite"></div><div class="toolbar dialog-actions"><button type="button" class="btn ghost" data-act="dialog.close">Close</button></div></div>`);
  const i = o.querySelector                  ('#search-q'); let t = 0; if (i) i.oninput = () => { window.clearTimeout(t); t = window.setTimeout(async () => { const r = await api                  (`/x/search?${q({ route, q: i.value })}`); const res = o.querySelector('#search-res'); if (res) res.innerHTML = r.html; }, 200); };
}
async function openFilter()                {
  const r = await api                  (`/x/filter?${q({ route })}`); const o = dialog(r.html);
  o.querySelectorAll                   ('[data-filter-period]').forEach((b) => { b.onclick = () => { o.querySelectorAll('[data-filter-period]').forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); }; });
  o.querySelectorAll                  ('[data-filter-dim]').forEach((c) => { c.onchange = () => { const all = o.querySelector                  (`[data-filter-all="${c.dataset['filterDim']}"]`); if (all && c.checked) all.checked = false; }; });
  o.querySelectorAll                   ('[data-filter-view]').forEach((b) => { b.onclick = async () => { const v = await api                                                   ('/x/uiact', { action: 'view.apply', data: { id: b.dataset['filterView'] ?? '' }, route }); closeDialog(); if (v.toast) toast(v.toast, /outside your access/.test(v.toast) ? 'bad' : 'ok'); else if (v.message) toast(v.message, 'bad'); await render(); }; });
}
async function applyFilter()                {
  const o = $('.overlay'); if (!o) return; const scope       = {};
  ['legalEntities', 'stores', 'channels', 'regions', 'brands', 'categories', 'seasons', 'suppliers'].forEach((d) => { const all = o.querySelector                  (`[data-filter-all="${d}"]`); const picked = [...o.querySelectorAll                  (`[data-filter-dim="${d}"]:checked`)].map((c) => c.value); scope[d] = all?.checked || !picked.length ? '*' : picked; });
  const per = o.querySelector             ('[data-filter-period][aria-pressed="true"]')?.dataset['filterPeriod']; if (per) scope['period'] = per;
  const r = await api                                                                                                   ('/x/scope', { scope, route });
  // a saved view stores the scope the server has already clamped; the server checks it again when it is saved and applied
  const name = o.querySelector                  ('#filter-save-name')?.value.trim(); const saved = name && r.scope ? await api                                              ('/x/cmd', { env: { name: 'view.save', args: { name, scope: r.scope }, via: 'ui' } }) : null;
  closeDialog(); if (r.removed?.length) toast(`Some values are outside your access and were not applied: ${r.removed.map((x) => x.values.join(', ')).join('; ')}.`, 'bad'); else toast('Filter applied to every eligible view.', 'ok'); if (saved) toast(saved.result.ok ? `Saved view “${name ?? ''}”.` : saved.message, saved.result.ok ? 'ok' : 'bad'); await render();
}

// ── uploads (synthetic files; processed by the server's demo adapter) ──
async function uploadFiles(input                  , target        )                {
  const files = [...(input.files ?? [])]; if (!files.length) return; mood('thinking');
  for (const f of files) {
    if (f.size > 10 * 1024 * 1024) { toast(`${f.name} is larger than 10 MB.`, 'bad'); continue; }
    const data = await new Promise        ((ok, bad) => { const r = new FileReader(); r.onload = () => ok((typeof r.result === 'string' ? r.result : '').split(',')[1] ?? ''); r.onerror = () => bad(r.error ?? new Error('The file could not be read.')); r.readAsDataURL(f); });
    const extra                         = {}; Object.entries(input.dataset).forEach(([k, v]) => { if (k !== 'file' && v !== undefined) extra[k] = v; });
    const r = await api                                                                                         ('/x/upload', { target, name: f.name, mime: f.type, data, extra, route });
    toast(r.message, r.ok ? 'ok' : 'bad'); if (r.ok && r.go) { go(r.go.route, r.go.param ?? null); input.value = ''; return; } if (r.ok && r.open) void openPanel(r.open, null);
  }
  input.value = ''; await render();
}
document.addEventListener('dragover', (e) => { const z = (e.target               ).closest             ('[data-drop]'); if (z) { e.preventDefault(); z.classList.add('drag'); } });
document.addEventListener('dragleave', (e) => { (e.target               ).closest             ('[data-drop]')?.classList.remove('drag'); });
document.addEventListener('drop', (e) => { const z = (e.target               ).closest             ('[data-drop]'); if (!z) return; e.preventDefault(); z.classList.remove('drag'); const input = z.querySelector                  ('input[type="file"]'); if (input && e.dataTransfer?.files.length) { const dt = new DataTransfer(); [...e.dataTransfer.files].forEach((f) => dt.items.add(f)); input.files = dt.files; void uploadFiles(input, z.dataset['drop'] ?? ''); } });

// ── Ask ORVUM (text and voice use the same router and the same commands) ──
let askEnv              = null;
/** Canon: on work pages Ask lives behind the top bar's "Ask ORVUM" button and opens on demand; on the hub it is always there. */
function openAsk()       { document.body.classList.add('ask-open'); $                  ('#ask-in')?.focus(); }
function hideAsk()       { const o = $('#ask-out'); if (o) { o.hidden = true; o.innerHTML = ''; } askEnv = null; document.body.classList.remove('ask-open'); }
async function ask(text        , via                  )                {
  const t = text.trim(); if (!t) return; document.body.classList.add('ask-open'); const out = $('#ask-out'); const i = $                  ('#ask-in'); if (i) i.value = ''; mood('thinking'); if (out) { out.hidden = false; out.innerHTML = `<p class="mono muted">${via === 'voice' ? 'I HEARD' : 'YOU ASKED'} · thinking…</p>`; }
  const r = await api                                                                                                         ('/x/ask', { q: t, via, route });
  if (out) out.innerHTML = r.html; askEnv = r.envelope; mood(r.mood);
  if (r.envelope && out) { const tb = document.createElement('div'); tb.className = 'toolbar'; tb.innerHTML = `<button type="button" class="btn primary sm" data-act="ask.confirm">Review and confirm</button><button type="button" class="btn ghost sm" data-act="ask.hide">Cancel</button>`; out.insertBefore(tb, out.lastElementChild); }
  if (r.navigate) window.setTimeout(() => go(r.navigate          ), 450); if (via === 'voice' && r.speak) voice.speak(r.speak);
}
const voice = createVoice({ onTranscript: (t) => void ask(t, 'voice'), onState: (s) => mood(s), toast, dialog, closeDialog });

/** a Moment greets a person on their own home (the hub, My Day or the brand workspace) */
async function moment()                { const at = route; const r = await api                         (`/x/moment?${q({ route: at })}`); if (r.html && route === at && at === landing && !$('.overlay')) { dialog(r.html); mood('celebration'); } }

// ── boot ──
try { const th = localStorage.getItem('orvum-x-theme'); if (th === 'light' || th === 'dark') document.documentElement.dataset['theme'] = th; } catch { /* optional */ }
if (!stage.available) document.documentElement.classList.add('no-gl');
// the top bar wraps onto two or three rows on narrow screens; the hub (whose top bar floats over the globe) keeps its
// content below it whatever its height
const topEl = $('#top'); if (topEl) new ResizeObserver(() => { document.documentElement.style.setProperty('--top-h', `${Math.ceil(topEl.getBoundingClientRect().height)}px`); }).observe(topEl);
// the entrance after the access code: the light of the website's warp settles (CSS #enter), the world materialises and
// the hub's parts arrive in order (body.entering); with reduced motion everything is simply there
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!calm) { document.body.classList.add('entering'); window.setTimeout(() => { document.body.classList.remove('entering'); $('#enter')?.remove(); }, 2600); }
parse(); void render(true).then(() => { if (calm) stage.skipArrival(); else stage.arrive(0.45); voice.mount($             ("#ask .mic")); });
window.setInterval(() => { void fetch('/api/session', { credentials: 'same-origin', cache: 'no-store' }).then((r) => { if (r.status === 401) location.replace('/?expired=1'); }); }, 60000);
