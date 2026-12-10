// [Проект] / Mockup — router, role switcher (exactly five roles), Simple mode, Ask or jump.
import { ROLES, routeAllowed, search, AccessDenied, personOf, storesFor, fmt } from './access.js';
import { AS_OF } from './data.js';
import { esc, proj } from './ui.js';
import * as p0 from './screens/p0-core.js';
import * as p1 from './screens/p1-buying.js';
import * as p2 from './screens/p2-store.js';
import * as p3 from './screens/p3-advisor.js';
import * as p4 from './screens/p4-finance.js';
import * as dd from './screens/deepdives.js';

const REGISTRY = { ...p0.routes, ...p1.routes, ...p2.routes, ...p3.routes, ...p4.routes, ...dd.routes };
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
  const R = ROLES[role]; const p = personOf(role);
  const advisor = role === 'advisor'; const storeOnly = role === 'store';
  const ctx = advisor ? [`<span class="mx-chip"><b>${esc(fmt.store(storesFor(role)[0]))}</b></span>`, '<span class="mx-chip">Смена: <b>сегодня</b></span>']
    : storeOnly ? [`<span class="mx-chip"><b>${esc(fmt.store('hg'))}</b></span>`, '<span class="mx-chip">Сегодня · смена · период</span>']
    : role === 'finance' ? ['<span class="mx-chip">Company: <b>Maison Solaris</b></span>', `<span class="mx-chip">Учётный период: <b>${AS_OF.period}</b></span>`]
    : ['<span class="mx-chip">Company: <b>Maison Solaris</b></span>', `<span class="mx-chip">Season: <b>${AS_OF.season}</b></span>`, `<span class="mx-chip">Period: <b>${AS_OF.week}</b></span>`];
  const ph = advisor ? 'Мои клиенты и наличие в магазине' : role === 'buyer' ? 'Бренд, заказ, товар' : role === 'finance' ? 'Счета, поставщики, строки банка' : 'Ask or jump';
  return `<a class="mx-logo" href="#${R.home}">ORVUM</a><span class="mx-tag mx-proj">Mockup</span>
    <div class="mx-ctx">${ctx.join('')}</div>
    ${advisor ? '<a class="mx-btn mx-primary" href="#/sell">Sell</a>' : ''}
    <div class="mx-search"><input id="mx-q" type="search" placeholder="${esc(ph)}" aria-label="Ask or jump" autocomplete="off"><div class="mx-results" id="mx-res" hidden></div></div>
    <label class="mx-role">Роль: <select id="mx-role">${Object.entries(ROLES).map(([k, v]) => `<option value="${k}" ${k === role ? 'selected' : ''}>${esc(v.label)} · ${esc(personOf(k).name)}</option>`).join('')}</select></label>
    <button class="mx-toggle" id="mx-simple" aria-pressed="${state.simple}" title="Только вид: данные, фильтры, права и доказательства не меняются">Simple</button>
    <span class="mx-muted">${esc(p.name)}</span>`;
}
function bottom(role, path) {
  const nav = document.getElementById('mx-bottom');
  if (role !== 'advisor') { nav.innerHTML = ''; return; }
  const items = [['/sell', 'Продать', 'mx-sell'], ['/myday', 'Мой день'], ['/clients', 'Клиенты'], ['/matches', 'Матчи']];
  nav.innerHTML = items.map(([r, t, c = '']) => `<a class="${c}" href="#${r}" ${path.startsWith(r) ? 'aria-current="page"' : ''}>${t}</a>`).join('');
}
const noRights = (what) => `<div class="mx-noaccess"><h2>Нет прав</h2><p>${esc(what)}</p><p class="mx-muted">Данные не загружены: проверка выполнена на уровне чтения, не скрытием.</p><a class="mx-btn" href="#${ROLES[state.role].home}">На свой стартовый экран</a></div>`;

export function render() {
  const role = state.role; const { path, params } = parse();
  document.body.classList.toggle('mx-simple', state.simple);
  document.getElementById('mx-top').innerHTML = header(role);
  bottom(role, path);
  const main = document.getElementById('mx-main');
  const [fn, args] = match(path);
  let out;
  if (!fn) out = { html: noRights(`Экран ${path} не найден или не входит в макет`) };
  else if (!routeAllowed(role, path)) out = { html: noRights(`Экран ${path} недоступен роли ${ROLES[role].label}`) };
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
window.addEventListener('hashchange', render);
if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) document.documentElement.dataset.reduced = '1';
render();
export { proj };
