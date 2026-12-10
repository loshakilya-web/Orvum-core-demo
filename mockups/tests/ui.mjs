// UI acceptance in a real browser: every route × every role (allowed and forbidden by direct URL), console errors,
// T-01, T-03, T-04 (UI and search), T-05 (Simple changes no data, filters, rights or evidence). Usage: node tests/ui.mjs <baseUrl>
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PW_ROOT ? `${process.env.PW_ROOT}/` : import.meta.url)('playwright');
import { ROLES, routeAllowed } from '../js/access.js';

const base = process.argv[2] || 'http://127.0.0.1:8765/';
const ROUTES = ['/owner', '/decisions', '/tasks', '/connect', '/settings', '/buying', '/otb', '/season', '/markdown', '/season-margin', '/brand-network',
  '/store', '/receiving', '/receiving-queue', '/stores', '/till', '/sell', '/team', '/myday', '/matches', '/clients', '/clients/c-001', '/clients/c-101', '/ask-sales',
  '/finance', '/bank', '/close', '/release', '/dd/sales', '/dd/stock', '/dd/otb', '/dd/invoices', '/dd/brands',
  '/dd/sales?store=ot&category=Трикотаж&style=SV-14&receipt=%234092', '/dd/stock?store=hg&category=Верхняя одежда&style=AV-08&sku=AV-08-38',
  '/dd/otb?brand=cb&order=CB-219&line=04', '/dd/invoices?supplier=av&invoice=INV-884&line=02', '/dd/brands?brand=cb&gender=Женское&category=Обувь&style=CB-Loafer', '/dd/sales?store=ot'];
const fails = []; const fail = (m) => { fails.push(m); };
const browser = await chromium.launch();
const page = await browser.newPage();
const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const go = async (role, route, simple = false) => {
  await page.evaluate(([r, s]) => { localStorage.setItem('mx-role', r); localStorage.setItem('mx-simple', s ? '1' : '0'); }, [role, simple]);
  await page.goto(`${base}#${route}`); await page.evaluate(() => new Promise((r) => setTimeout(r, 30)));
  return page.evaluate(() => document.getElementById('mx-main').innerText);
};
await page.goto(base);
let n = 0;
for (const role of Object.keys(ROLES)) {
  for (const route of ROUTES) {
    errors.length = 0; const text = await go(role, route); n++;
    const path = route.split('?')[0];
    const allowed = routeAllowed(role, path);
    const deniedShown = /Нет прав/.test(text) && /Данные не загружены|проверка выполнена на уровне чтения/.test(text);
    if (errors.length) fail(`${role} ${route}: console ${errors.join(' | ').slice(0, 200)}`);
    if (!allowed && !deniedShown) fail(`${role} ${route}: forbidden route rendered content`);
    if (allowed && text.trim().length < 40) fail(`${role} ${route}: empty`);
    if (/undefined|NaN|\[object/.test(text)) fail(`${role} ${route}: undefined/NaN in text`);
    if (role === 'store' && allowed && /себестоим|валовая прибыль|маржа|маржи|\bGP\b|\bGM\b|Old Town/i.test(text) && !deniedShown) fail(`T-03 ${role} ${route}: cost/margin/other store visible`);
    if (role === 'advisor' && allowed && /себестоим|маржа|выручка магазина/i.test(text) && !/Нет прав/.test(text)) fail(`T-01 ${role} ${route}: cost/margin visible`);
    if (role === 'buyer' && /312\s?500|Остаток на сч[её]те|Операционный сч[её]т/.test(text)) fail(`T-04 ${role} ${route}: bank balance visible`);
    if (allowed && route.startsWith('/dd/') && !deniedShown) for (const t of ['Источники', 'Расчёт', 'История']) if (!text.includes(t)) fail(`DD contract ${role} ${route}: tab ${t} missing`);
  }
}
// T-01 forbidden for the advisor through direct URLs.
for (const r of ['/clients/c-101', '/dd/sales', '/dd/stock', '/owner', '/buying']) { const t = await go('advisor', r); if (!/Нет прав/.test(t)) fail(`T-01 advisor ${r}: not refused`); }
// T-04 through Ask or jump.
await go('buyer', '/buying'); await page.fill('#mx-q', 'баланс банка'); await page.waitForTimeout(50);
const res = await page.evaluate(() => document.getElementById('mx-res').innerText);
if (!/Нет прав/.test(res) || /312\s?500/.test(res)) fail(`T-04 search: ${res}`);
// T-05: for every role and its home, Simple adds a priorities view only; every data cell and link without Simple is still there.
for (const role of Object.keys(ROLES)) {
  const home = ROLES[role].home;
  const snap = async (simple) => { await go(role, home, simple); return page.evaluate(() => ({ cells: [...document.querySelectorAll('#mx-main td, #mx-main .mx-kpi b')].map((e) => e.innerText.trim()).filter(Boolean),
    links: [...document.querySelectorAll('#mx-main a[href^="#/dd/"], #mx-main a[href^="#/decisions"]')].map((a) => a.getAttribute('href')), filters: [...document.querySelectorAll('#mx-main select, #mx-main input')].length,
    role: localStorage.getItem('mx-role') })); };
  const a = await snap(false); const b = await snap(true);
  const missing = a.cells.filter((c) => !b.cells.includes(c)); const lostLinks = a.links.filter((l) => !b.links.includes(l));
  if (missing.length || lostLinks.length || b.filters < a.filters || a.role !== b.role) fail(`T-05 ${role} ${home}: Simple lost ${missing.length} cells, ${lostLinks.length} evidence links, filters ${a.filters}->${b.filters}`);
}
// T-06 in the UI: no "Оплачено" control from a draft.
const fin = await go('finance', '/finance'); if (/Отметить оплачено|Оплачено\s*$/m.test(await page.evaluate(() => [...document.querySelectorAll('#mx-main button')].map((b) => b.innerText).join('\n')))) fail('T-06 UI: a pay button exists');
await browser.close();
console.log(`pages rendered: ${n}; failures: ${fails.length}`);
for (const f of fails) console.log('FAIL', f);
process.exit(fails.length ? 1 : 0);
