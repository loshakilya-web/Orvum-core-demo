// [Project] / Mockup — router, role switcher (exactly five roles), module rail, Simple mode, Ask or jump.
import { ROLES, routeAllowed, search, AccessDenied, personOf, storesFor, fmt } from './access.js';
import { AS_OF } from './data.js';
import { esc } from './ui.js';
import * as p0 from './screens/p0-core.js';
import * as p1 from './screens/p1-buying.js';
import * as p2 from './screens/p2-store.js';
import * as p3 from './screens/p3-advisor.js';
import * as p4 from './screens/p4-finance.js';
import * as dd from './screens/deepdives.js';

const REGISTRY = { ...p0.routes, ...p1.routes, ...p2.routes, ...p3.routes, ...p4.routes, ...dd.routes };
// The rail: every module by package; a role sees only what it may open (routeAllowed judges it, not this list).
const NAV = [
  ['Core & Governance', [['/owner', 'Owner Home'], ['/decisions', 'Decision Room · Atlas'], ['/tasks', 'Tasks & Jobs'], ['/connect', 'Connect & Data Trust'], ['/settings', 'Settings & Access']]],
  ['Buying & Merchandising', [['/buying', 'Buying Home'], ['/otb', 'Open-to-Buy'], ['/season', 'Season Progress'], ['/markdown', 'Intelligent Markdown'], ['/season-margin', 'Season Margin'], ['/brand-network', 'Brand Network']]],
  ['Store Operations & Stock', [['/store', 'Store Home'], ['/receiving', 'Receiving & Stock'], ['/receiving-queue', 'Receiving Queue'], ['/stores', 'Stores'], ['/till', 'Sales & Till'], ['/sell', 'Sell'], ['/team', 'Team & Academy']]],
  ['Clienteling & Advisor', [['/myday', 'My Day'], ['/matches', 'Delivery Match'], ['/clients', 'My Clients'], ['/ask-sales', 'Ask ORVUM Sales']]],
  ['Finance, Control & Release', [['/finance', 'Finance Home'], ['/bank', 'Finance & Reports'], ['/close', 'Close & VAT'], ['/release', 'Delivery Release']]],
  ['Deep Dive', [['/dd/sales', 'Sales & Margin'], ['/dd/stock', 'Stock'], ['/dd/otb', 'Open-to-Buy'], ['/dd/invoices', 'Supplier Invoices'], ['/dd/brands', 'Brands']]],
];
const state = {
  get role() { return localStorage.getItem('mx-role') || 'owner'; }, set role(v) { localStorage.setItem('mx-role', v); },
  get simple() { return localStorage.getItem('mx-simple') === '1'; }, set simple(v) { localStorage.setItem('mx-simple', v ? '1' : '0'); },
};
export const getState = () => ({ role: state.role, simple: state.simple });

function parse() {
  const raw = location.hash.slice(1) || ROLES[state.role]?.home || '/owner';
  const [path, qs] = raw.split('?');
  return { path, params: Object.fromEntries(new URLSearchParams(qs || '')) };
}
function match(path) {
  if (REGISTRY[path]) return [REGISTRY[path], {}];
  for (const [pat, fn] of Object.entries(REGISTRY)) {
    if (!pat.includes(':')) continue;
    const a = pat.split('/'); const b = path.split('/'); if (a.length !== b.length) continue;
    const args = {}; let ok = true;
    a.forEach((seg, i) => { if (seg.startsWith(':')) args[seg.slice(1)] = decodeURIComponent(b[i]); else if (seg !== b[i]) ok = false; });
    if (ok) return [fn, args];
  }
  return [null, {}];
}

function header(role) {
  const R = ROLES[role];
  const advisor = role === 'advisor'; const storeOnly = role === 'store';
  const ctx = advisor ? [`<span class="mx-chip"><b>${esc(fmt.store(storesFor(role)[0]))}</b></span>`, '<span class="mx-chip">Shift <b>today</b></span>']
    : storeOnly ? [`<span class="mx-chip"><b>${esc(fmt.store('hg'))}</b></span>`, '<span class="mx-chip">Today · shift · period</span>']
    : role === 'finance' ? ['<span class="mx-chip">Company <b>Maison Solaris</b></span>', `<span class="mx-chip">Accounting period <b>${AS_OF.period}</b></span>`]
    : ['<span class="mx-chip">Company <b>Maison Solaris</b></span>', `<span class="mx-chip">Season <b>${AS_OF.season}</b></span>`, `<span class="mx-chip">Period <b>${AS_OF.week}</b></span>`];
  const ph = advisor ? 'My clients and in-store availability' : role === 'buyer' ? 'Brand, order, product' : role === 'finance' ? 'Invoices, suppliers, bank lines' : 'Ask or jump';
  return `<a class="mx-logo" href="#${R.home}">ORV<i>U</i>M</a><span class="mx-tag mx-proj">Mockup</span>
    <div class="mx-ctx">${ctx.join('')}</div>
    ${advisor ? '<a class="mx-btn mx-primary" href="#/sell">Sell</a>' : ''}
    <div class="mx-search"><input id="mx-q" type="search" placeholder="${esc(ph)}" aria-label="Ask or jump" autocomplete="off"><div class="mx-results" id="mx-res" hidden></div></div>
    <label class="mx-role"><select id="mx-role" aria-label="Role">${Object.entries(ROLES).map(([k, v]) => `<option value="${k}" ${k === role ? 'selected' : ''}>${esc(v.label)} · ${esc(personOf(k).name)}</option>`).join('')}</select></label>
    <button class="mx-toggle" id="mx-simple" aria-pressed="${state.simple}" title="Display only: data, filters, rights and evidence stay the same">Simple</button>`;
}
function rail(role, path) {
  return NAV.map(([pkg, items]) => {
    const mine = items.filter(([r]) => routeAllowed(role, r));
    if (!mine.length) return '';
    return `<div class="mx-rh">${esc(pkg)}</div>${mine.map(([r, t0]) => { const t = role === 'store' && r === '/dd/sales' ? 'Sales' : t0; return `<a href="#${r}" ${path === r || (r !== '/' && path.startsWith(`${r}/`)) ? 'aria-current="page"' : ''}>${esc(t)}${r === ROLES[role].home ? '<small>home</small>' : ''}</a>`; }).join('')}`;
  }).join('');
}
function bottom(role, path) {
  const nav = document.getElementById('mx-bottom');
  if (role !== 'advisor') { nav.innerHTML = ''; return; }
  const items = [['/sell', 'Sell', 'mx-sell'], ['/myday', 'My day'], ['/clients', 'Clients'], ['/matches', 'Matches']];
  nav.innerHTML = items.map(([r, t, c = '']) => `<a class="${c}" href="#${r}" ${path.startsWith(r) ? 'aria-current="page"' : ''}>${t}</a>`).join('');
}
const noRights = (what) => `<div class="mx-noaccess"><div class="mx-eyebrow">Access</div><h2>No access</h2><p>${esc(what)}</p><p class="mx-muted">No data was loaded: the check runs at the read layer, not by hiding.</p><a class="mx-btn" href="#${ROLES[state.role].home}">Back to my home</a></div>`;

export function render() {
  const role = state.role; const { path, params } = parse();
  document.body.classList.toggle('mx-simple', state.simple);
  document.body.className = document.body.className.replace(/\bmx-role-\S+/g, '').trim() + ` mx-role-${role}`;
  document.getElementById('mx-top').innerHTML = header(role);
  document.getElementById('mx-rail').innerHTML = rail(role, path);
  bottom(role, path);
  const main = document.getElementById('mx-main');
  const [fn, args] = match(path);
  let out;
  if (!fn) out = { html: noRights(`Screen ${path} is not part of this mockup`) };
  else if (!routeAllowed(role, path)) out = { html: noRights(`${path} is not available to the ${ROLES[role].label} role`) };
  else {
    try { out = fn({ role, path, params: { ...params, ...args }, simple: state.simple }); }
    catch (e) { if (e instanceof AccessDenied) out = { html: noRights(e.message) }; else { out = { html: `<pre>${esc(e.stack)}</pre>` }; console.error(e); } }
  }
  main.innerHTML = out.html; out.bind?.(main, { role, params });
  bindChrome(role);
}
function bindChrome(role) {
  document.getElementById('mx-role').addEventListener('change', (e) => { state.role = e.target.value; location.hash = ROLES[e.target.value].home; render(); });
  document.getElementById('mx-simple').addEventListener('click', () => { state.simple = !state.simple; render(); });
  const q = document.getElementById('mx-q'); const res = document.getElementById('mx-res');
  q.addEventListener('input', () => {
    const hits = search(role, q.value); res.hidden = hits.length === 0;
    res.innerHTML = hits.map((h) => (h.denied || !h.route ? `<div class="mx-denied">${esc(h.kind)} · ${esc(h.label)}</div>` : `<a href="#${esc(h.route)}">${esc(h.kind)} · ${esc(h.label)}</a>`)).join('');
  });
}
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
render();
