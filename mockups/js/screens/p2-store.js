// [Project] / Mockup — Package 2: Store Operations & Stock (Store Home, Receiving & Stock, Receiving Queue, Stores,
// Sales & Till, Sell, Team & Academy). Every figure is read through read(); a field a role may not see is already cut
// there. These screens never render purchase cost, gross profit, gross margin or stock value, and a store manager never
// gets another store (read() restricts it; the screens also render no comparison UI for that role).
import { read, can, fmt, routeAllowed, storesFor, AccessDenied } from '../access.js';
import { closeTask } from '../actions.js';
import { AS_OF } from '../data.js';
import { screen, card, kpi, table, tag, link, btn, noSource, noOps, noAccess, eur, eurNet, esc, bindRows, proj } from '../ui.js';

const TODAY = AS_OF.snapshot.slice(0, 10);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const sum = (rows, k) => rows.reduce((a, r) => a + (r[k] ?? 0), 0);
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : null);
const dmy = (iso) => (iso ? `${Number(iso.slice(8, 10))} ${MON[Number(iso.slice(5, 7)) - 1]}` : '—');
const hm = (iso) => (iso && iso.length > 10 ? iso.slice(11, 16) : '—');
const stamp = (iso) => (iso ? `${dmy(iso)}, ${hm(iso)}` : '—');
const minutesBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 60000);
const daysSince = (iso) => Math.round((Date.parse(TODAY) - Date.parse(iso)) / 864e5);
/** A secondary block may be refused for this role: that is a "No access" state, never a 0. The main data still throws. */
function attempt(fn) { try { return { ok: true, v: fn() }; } catch (e) { if (e instanceof AccessDenied) return { ok: false, what: e.what }; throw e; } }
const sourceOf = (role, id) => read(role, 'sources').find((s) => s.id === id);
const section = (title) => `<div class="mx-eyebrow" style="margin:22px 0 10px">${esc(title)}</div>`;
const gap = '<div style="height:14px"></div>';
/** An empty state inside a KPI tile: readable, not headline-sized. */
const kEmpty = (txt) => `<span style="font-size:14px;font-weight:500">${noOps(txt)}</span>`;
const KPI4 = 'style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))"';

const SHIFT_STATE = { open: ['Open', 'warn'], closed_reconciled: ['Closed & reconciled', 'good'], no_source: ['No source', 'bad'] };
const shiftTag = (s) => { const [t, k] = SHIFT_STATE[s.state] ?? [s.state, '']; return tag(t, k); };
const STAGE = { expected: 'Expected', in_transit: 'In transit', received: 'On the ramp' };
const TASK_STATE = { new: 'New', in_progress: 'In progress', blocked: 'Blocked', done: 'Done' };
const shortfalls = (sh) => (sh.lines ?? []).filter((l) => l.counted !== l.expected);

// ───────────────────────────── Store Home ─────────────────────────────
function storeHome({ role, simple }) {
  const own = storesFor(role);
  const sid = own.includes('hg') ? 'hg' : own[0];
  const asExample = role !== 'store';
  const storeName = fmt.store(sid);

  const shifts = read(role, 'shifts').filter((s) => s.store === sid);
  const todayShift = shifts.find((s) => s.date === TODAY);
  const sales = read(role, 'sales', { store: sid });
  const ships = read(role, 'shipments').filter((s) => s.store === sid);
  const ramp = ships.filter((s) => s.stage === 'received');
  const tasks = read(role, 'tasks').filter((t) => t.store === sid && t.status !== 'done');
  const pos = sourceOf(role, 'pos');
  const clients = attempt(() => read(role, 'clients').filter((c) => c.store === sid));

  // 1. Today in my store: the main deviation is the hero.
  let today;
  if (!todayShift) {
    const expected = ships.filter((s) => s.stage !== 'received');
    today = card('Today in my store', `<p class="mx-big">Shift not opened yet</p>
      <p class="mx-muted">Day plan, expected deliveries and visits. No "sales drop" before the shift opens.</p>
      ${expected.length ? `<ul class="mx-list">${expected.map((s) => `<li class="mx-row"><span><b>${esc(s.id)}</b> · ${esc(fmt.brand(s.brand))} · due ${dmy(s.due)}</span>${tag(STAGE[s.stage], 'info')}</li>`).join('')}</ul>` : noOps('No deliveries expected')}
      <div class="mx-actions">${link('/till', 'Open shift', 'mx-btn mx-primary')}</div>`, { hero: true });
  } else {
    const v = todayShift.variance;
    const synced = todayShift.state !== 'no_source';
    const overdueN = clients.ok ? clients.v.reduce((a, c) => a + c.promises.filter((p) => p.state === 'overdue').length, 0) : null;
    const shiftLine = `<div class="mx-row"><span>Shift <b>${esc(todayShift.id)}</b> · cashier ${esc(fmt.person(todayShift.cashier))}</span>${shiftTag(todayShift)}</div>
      <p class="mx-muted" style="margin-top:8px">POS updated ${esc(stamp(pos?.freshness))}${synced ? '' : ' · POS out of sync: final shift close is blocked'}</p>
      <div class="mx-kpis" style="margin-top:12px;grid-template-columns:repeat(3,minmax(0,1fr))">${kpi('On ramp', ramp.length ? String(ramp.length) : kEmpty('None'), 'shipments')}${kpi('Tasks', tasks.length ? String(tasks.length) : kEmpty('None'), 'open')}${kpi('Overdue', overdueN == null ? noAccess('promises') : overdueN ? String(overdueN) : kEmpty('None'), 'promises')}</div>`;
    if (v) {
      const net = fmt.netOf(v.amount);
      today = `<div class="mx-grid mx-g2">${card('Deviation · terminal vs till', `
        <p class="mx-big">Card terminal is ${eur(v.amount)} off the till</p>
        <p>${esc(v.cause)}.</p>
        <p>Card difference <b>${eur(v.amount)}</b> <span class="mx-muted">incl. VAT</span> · ${eur(net)} <span class="mx-muted">excl. VAT</span> · VAT ${eur(v.amount - net)}</p>
        <p class="mx-muted">Opening a discrepancy is not a write-off or a refund. Shift close stays blocked until it is corrected.</p>
        <div class="mx-actions">${link(`/till?shift=${todayShift.id}`, 'Resolve discrepancy', 'mx-btn mx-primary')}${link('/till', 'Open EOD reconciliation')}${link('/tasks', 'Hand over as task')}</div>`,
      { hero: true, extra: `${tag('Close blocked', 'bad')} ` })}
        ${card('Today in my store', shiftLine)}</div>`;
    } else {
      today = card('Today in my store', `${shiftLine}<p>${noOps('No shift deviations recorded')}</p>
        <div class="mx-actions">${link(`/till?shift=${todayShift.id}`, 'Open EOD reconciliation')}</div>`, { hero: true });
    }
  }

  // 2. Store KPIs: revenue with its VAT base; net and VAT separately; no cost-side figure exists in this read.
  const net = sum(sales, 'net'); const vat = sum(sales, 'vat'); const grossNet = sum(sales, 'grossNet');
  const disc = sum(sales, 'discountNet'); const ret = sum(sales, 'returnsNet'); const units = sum(sales, 'units'); const plan = sum(sales, 'planNet');
  const closeStatus = !todayShift ? 'Shift not opened' : todayShift.state === 'closed_reconciled' ? 'Closed & reconciled'
    : todayShift.variance ? 'Blocked' : todayShift.state === 'no_source' ? 'No source' : 'Open';
  const closeNote = todayShift?.variance ? 'shift open · discrepancy to resolve' : '';
  const kpis = sales.length ? `<div class="mx-kpis" ${KPI4}>
      ${kpi('Net sales · excl. VAT', eur(net), 'after discounts and returns')}
      ${kpi('VAT · separate', eur(vat), 'not included in net sales')}
      ${kpi('Full-price sales · excl. VAT', eur(grossNet), 'before discounts and returns')}
      ${kpi('Discounts · excl. VAT', disc ? eur(disc) : kEmpty('No discounts recorded'))}
      ${kpi('Returns · excl. VAT', ret ? eur(ret) : kEmpty('No returns recorded'))}
      ${kpi('Units sold', String(units), 'season to date')}
      ${kpi(`Sell-out vs target · ${AS_OF.season}`, fmt.pct(pct(net, plan)), `${fmt.eur(net)} vs ${fmt.eur(plan)}, both excl. VAT`)}
      ${kpi('Shift close', esc(closeStatus), closeNote)}
    </div>` : noOps('No sales recorded for the period');

  // 3. Needs the manager's attention
  const overdue = clients.ok ? clients.v.flatMap((c) => c.promises.filter((p) => p.state === 'overdue').map((p) => ({ c, p }))) : [];
  const promisesHtml = !clients.ok ? noAccess(`team client promises (${clients.what})`)
    : overdue.length ? `<ul class="mx-list">${overdue.map(({ c, p }) => `<li><div class="mx-row"><b>${esc(c.name)}</b>${tag(`Overdue since ${dmy(p.due)}`, 'bad')}</div>
        <div class="mx-muted">${esc(p.text)} · advisor ${esc(fmt.person(c.advisor))}</div>
        ${routeAllowed(role, `/clients/${c.id}`) ? `<div class="mx-actions" style="margin-top:6px">${link(`/clients/${c.id}`, 'Client 360')}</div>` : ''}</li>`).join('')}</ul>`
    : noOps('No overdue promises');
  const rampHtml = ramp.length ? `<ul class="mx-list">${ramp.map((s) => `<li><div class="mx-row"><b>${esc(s.id)}</b>${shortfalls(s).length ? tag(`Discrepancy · ${s.discrepancyAct ?? 'act'}`, 'bad') : tag('No discrepancies', 'good')}</div>
      <div class="mx-muted">${esc(fmt.brand(s.brand))} · arrived ${hm(s.arrivedAt)} · due ${dmy(s.due)}</div></li>`).join('')}</ul>
      <div class="mx-actions">${link('/receiving-queue', 'Open Receiving Queue')}</div>` : noOps('Nothing on the ramp');
  const tasksHtml = tasks.length ? `<ul class="mx-list">${tasks.map((t) => `<li><div class="mx-row"><b>${esc(t.id)}</b>${tag(TASK_STATE[t.status] ?? t.status, t.status === 'blocked' ? 'bad' : t.due <= TODAY ? 'warn' : '')}</div>
      <div class="mx-muted">${esc(t.title)} · ${esc(fmt.person(t.owner))} · due ${dmy(t.due)}</div></li>`).join('')}</ul>
      <div class="mx-actions">${link('/tasks', 'Hand over a task')}</div>` : noOps('No open tasks or transfers');
  const attention = `<div class="mx-grid">${card('Overdue client promises', promisesHtml)}${card('Receiving Queue', rampHtml)}${card('Tasks & transfers', tasksHtml)}</div>`;

  // Collapsible breakdown
  const group = (key, label, name = (x) => x) => {
    const m = new Map(); for (const r of sales) { const k = r[key]; const g = m.get(k) ?? { k: name(k), net: 0, vat: 0, units: 0 }; g.net += r.net; g.vat += r.vat; g.units += r.units; m.set(k, g); }
    return `<h4>${esc(label)}</h4>${table([{ key: 'k', label }, { key: 'net', label: 'Net sales, excl. VAT', num: true, fmt: eur }, { key: 'vat', label: 'VAT', num: true, fmt: eur }, { key: 'units', label: 'Units', num: true }], [...m.values()])}`;
  };
  const breakdown = `<details class="mx-card"><summary>Sales breakdown · brand · category · gender ${proj}</summary>
    ${group('brand', 'Brand', fmt.brand)}${group('category', 'Category')}${group('gender', 'Gender')}</details>`;

  const exampleNote = asExample ? `<p class="mx-muted">Viewing as Owner: <b>${esc(storeName)}</b> is shown as an example. A store manager always sees only their own store.</p>` : '';
  const full = `${exampleNote}${today}${section(`Store KPIs · season ${AS_OF.season} to ${AS_OF.week}`)}${kpis}
    ${section('Needs the manager’s attention')}${attention}${breakdown}`;

  let body = full;
  if (simple) {
    const pr = [];
    if (todayShift?.variance) pr.push(`<li class="mx-row"><span><b>Till discrepancy</b> · ${esc(todayShift.id)} · ${eur(todayShift.variance.amount)} <span class="mx-muted">incl. VAT</span></span>${link(`/till?shift=${todayShift.id}`, 'Resolve discrepancy', 'mx-btn mx-primary')}</li>`);
    else if (todayShift && todayShift.state !== 'closed_reconciled') pr.push(`<li class="mx-row"><span><b>Shift</b> · ${esc(todayShift.id)} is open</span>${link('/till', 'Open shift')}</li>`);
    if (overdue[0]) pr.push(`<li class="mx-row"><span><b>Overdue promise</b> · ${esc(overdue[0].c.name)} · ${esc(overdue[0].p.text)}</span>${routeAllowed(role, '/clients') ? link(`/clients/${overdue[0].c.id}`, 'Open') : ''}</li>`);
    const t = tasks.filter((x) => x.due <= TODAY || x.status === 'blocked')[0] ?? tasks[0];
    if (t) pr.push(`<li class="mx-row"><span><b>Task</b> · ${esc(t.title)} · due ${dmy(t.due)}</span>${link('/tasks', 'Open')}</li>`);
    else if (ramp[0]) pr.push(`<li class="mx-row"><span><b>Receiving</b> · ${esc(ramp[0].id)} on the ramp</span>${link('/receiving-queue', 'Open')}</li>`);
    body = `${exampleNote}${card('Priorities', pr.length ? `<ul class="mx-list">${pr.slice(0, 3).join('')}</ul>` : noOps('Nothing urgent'), { hero: true })}
      <details style="margin-top:12px"><summary class="mx-btn">Show all</summary><div style="margin-top:12px">${full.replace(exampleNote, '')}</div></details>`;
  }
  return { html: screen({ eyebrow: 'Store Operations · Store Home', title: storeName, question: 'What is happening in my store today, and what needs fixing?', body }) };
}

// ───────────────────────────── Receiving & Stock / Stock by Store ─────────────────────────────
function receiving({ role }) {
  const ships = read(role, 'shipments');
  const stock = read(role, 'stock');
  const stores = read(role, 'stores');
  const multi = stores.length > 1;
  const scan = sourceOf(role, 'scan');
  const expected = ships.filter((s) => s.stage === 'expected');
  const transit = ships.filter((s) => s.stage === 'in_transit');
  const received = ships.filter((s) => s.stage === 'received');
  const disc = received.flatMap((s) => shortfalls(s).map((l) => ({ ...l, ship: s })));
  const counted = received.reduce((a, s) => a + sum(s.lines ?? [], 'counted'), 0);
  const step = (label, main, note, accent = false) => `<div${accent ? ' style="border-color:rgba(252,86,9,.55)"' : ''}><div class="mx-eyebrow" style="margin:0 0 8px">${esc(label)}</div><b>${main}</b><div class="mx-muted" style="margin-top:4px">${note || '&nbsp;'}</div></div>`;
  const ribbon = `<div class="mx-ribbon">
    ${step('1 · Expected', expected.length ? `${expected.length}` : kEmpty('None'), expected.length ? `${expected.length === 1 ? 'shipment' : 'shipments'}: ${expected.map((s) => esc(s.id)).join(', ')}` : '')}
    ${step('2 · Shipped', transit.length ? `${transit.length}` : kEmpty('None'), `in transit · ${sum(stock, 'inTransit')} units · shipped ≠ arrived`)}
    ${step('3 · Received', received.length ? `${received.length}` : kEmpty('None'), `${counted} units counted · ${sum(stock, 'receiving')} in receiving`)}
    ${step('4 · Discrepancies', disc.length ? `${disc.length}` : kEmpty('None'), disc.length ? `${disc.length === 1 ? 'line' : 'lines'}: ${disc.map((d) => esc(d.ship.discrepancyAct ?? d.sku)).join(', ')}` : '', disc.length > 0)}
    ${step('5 · Available', `${sum(stock, 'available')}`, 'units to sell · closed acts only')}
  </div>`;
  const skuLabel = (sku) => { const x = stock.find((r) => r.sku === sku); return x ? `${x.name} ${x.size}` : sku; };
  const headline = disc.length
    ? `${esc(skuLabel(disc[0].sku))}: ${disc[0].counted} of ${disc[0].expected} counted · act ${esc(disc[0].ship.discrepancyAct ?? '—')} open`
    : `${sum(stock, 'available')} units available to sell`;

  const BRANDS = [...new Set(stock.map((x) => x.brand))];
  const cols = [
    ...(multi ? [{ key: 'store', label: 'Store', fmt: (v) => esc(fmt.store(v)) }] : []),
    { key: 'name', label: 'Style' }, { key: 'size', label: 'Size' },
    { key: 'onHand', label: 'On hand', num: true, always: true },
    { key: 'reserved', label: 'Reserved', num: true, always: true },
    { key: 'inTransit', label: 'In transit', num: true, always: true },
    { key: 'receiving', label: 'In receiving', num: true, always: true },
    { key: 'available', label: 'Available', num: true, always: true, fmt: (v) => `<b>${v}</b>` },
  ];
  const slim = (x) => ({ store: x.store, brand: x.brand, name: x.name, size: x.size, onHand: x.onHand, reserved: x.reserved, inTransit: x.inTransit, receiving: x.receiving, available: x.available, reservedSince: x.reservedSince });
  const rows = stock.map(slim);
  const flag = (r) => (r.reservedSince && daysSince(r.reservedSince) > 7) || (r.available === 0 && (r.inTransit || r.receiving));
  const matrix = (list) => table(cols, list, { flag });

  const stale = stock.filter((r) => r.reservedSince && daysSince(r.reservedSince) > 7);
  const blocked = stock.filter((r) => r.available === 0 && (r.inTransit || r.receiving));
  const where = (r) => (multi ? ` · ${esc(fmt.store(r.store))}` : '');
  const atlas = card('Atlas · what blocks sales', `${stale.length + blocked.length + disc.length ? `<ul class="mx-list">
    ${stale.map((r) => `<li><div class="mx-row"><b>${esc(r.name)} ${esc(r.size)}${where(r)}</b>${tag('Stale hold', 'warn')}</div><div class="mx-muted">Reserved since ${dmy(r.reservedSince)} (${daysSince(r.reservedSince)} days). Check with the advisor.</div></li>`).join('')}
    ${blocked.map((r) => `<li><div class="mx-row"><b>${esc(r.name)} ${esc(r.size)}${where(r)}</b>${tag('None available', 'bad')}</div><div class="mx-muted">${r.inTransit ? `${r.inTransit} in transit` : `${r.receiving} in receiving`}; sellable only after the act is closed.</div></li>`).join('')}
    ${disc.map((d) => `<li><div class="mx-row"><b>${esc(skuLabel(d.sku))}</b>${tag(`Act ${d.ship.discrepancyAct ?? '—'}`, 'bad')}</div><div class="mx-muted">Expected ${d.expected}, counted ${d.counted}.</div></li>`).join('')}
    </ul>` : noOps('No signals')}`);

  // Discrepancy acts → signal to Supplier Invoices
  const inv = attempt(() => read(role, 'invoices'));
  const tasks = attempt(() => read(role, 'tasks'));
  const actsHtml = disc.length ? disc.map((d) => {
    const act = d.ship.discrepancyAct;
    const invHit = inv.ok ? inv.v.find((i) => (i.lines ?? []).some((l) => l.act === act)) : null;
    const task = tasks.ok ? tasks.v.find((t) => t.source === d.ship.id) : null;
    const canClose = ['store', 'warehouse'].includes(role) && task;
    return card(`Discrepancy act ${act ?? '—'}`, `
      ${table([{ key: 'ship', label: 'Shipment' }, { key: 'order', label: 'Order' }, { key: 'sku', label: 'SKU line' }, { key: 'expected', label: 'Expected', num: true }, { key: 'counted', label: 'Counted', num: true }, { key: 'diff', label: 'Difference', num: true }],
        [{ ship: d.ship.id, order: d.ship.order, sku: d.sku, expected: d.expected, counted: d.counted, diff: `${d.counted - d.expected < 0 ? '−' : '+'}${Math.abs(d.counted - d.expected)}` }])}
      <p style="margin-top:10px">A shortfall creates a discrepancy document automatically and <b>signals Supplier Invoices</b>${invHit && routeAllowed(role, '/dd/invoices') ? ` → ${link(`/dd/invoices?invoice=${invHit.id}`, `invoice ${invHit.id}`, '')}` : ' (handled by Finance; financial terms are hidden from store and warehouse)'}.</p>
      <p class="mx-muted">The ${d.counted} accepted units become available to sell only once the receiving act is closed.</p>
      ${canClose ? `<div class="mx-actions" data-close-act="${esc(task.id)}"><input class="mx-input" style="max-width:280px" placeholder="Confirming fact: closed act no." data-fact>${btn('Close receiving act', 'data-close', true)}</div><p class="mx-muted" data-out></p>` : ''}`,
    { extra: `${tag(task ? `Task ${task.id} · ${TASK_STATE[task.status] ?? task.status}` : 'Open', 'warn')} ` });
  }).join(gap) : noOps('No open discrepancies');

  const lines = received.flatMap((s) => (s.lines ?? []).map((l) => ({ ship: s.id, store: s.store, order: s.order, sku: l.sku, expected: l.expected, counted: l.counted })));
  const docCols = [{ key: 'ship', label: 'Shipment' }, ...(multi ? [{ key: 'store', label: 'Store', fmt: (v) => esc(fmt.store(v)) }] : []),
    { key: 'order', label: 'Order', fmt: (v) => (routeAllowed(role, '/dd/otb') ? `<a href="#/dd/otb?order=${esc(v)}">${esc(v)}</a>` : esc(v)) },
    { key: 'sku', label: 'SKU line' }, { key: 'expected', label: 'Expected', num: true }, { key: 'counted', label: 'Counted', num: true }];

  const scanLag = scan ? minutesBetween(scan.freshness, AS_OF.snapshot) : null;
  const filters = `<div class="mx-actions" style="margin:0 0 10px">
      ${multi ? `<label class="mx-muted">Store <select class="mx-input" data-f="store"><option value="">All</option>${stores.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select></label>` : ''}
      <label class="mx-muted">Brand <select class="mx-input" data-f="brand"><option value="">All</option>${BRANDS.map((b) => `<option value="${esc(b)}">${esc(fmt.brand(b))}</option>`).join('')}</select></label>
    </div>`;
  const body = `
    <p class="mx-muted">${multi ? `Stores: ${stores.map((s) => esc(s.name)).join(', ')}` : `Own store: <b>${esc(stores[0]?.name)}</b>`} · Warehouse scanner updated ${esc(stamp(scan?.freshness))}${scanLag != null && scanLag > 30 ? ` · ${tag('Scanner lag: no auto-move to available', 'bad')}` : ''}</p>
    ${card('Receiving ribbon', `<p class="mx-big">${headline}</p>${ribbon}`, { hero: true })}
    ${gap}<div class="mx-grid">
      ${atlas}
      ${card('Rule · when stock becomes available', `<ul class="mx-list"><li>Only a closed receiving act makes units available to sell and opens them to Delivery Match.</li>
        <li>No silent stock adjustments: every change goes through a receiving or discrepancy act.</li>
        <li>No ASN → receive as counted, linked to the order.</li><li>Advisors see availability only, from their own window.</li></ul>`)}
    </div>
    ${card('Stock by Store', `<p class="mx-muted">Columns never add up: available = physically accepted, act closed, not reserved. Transit, receiving and reserved never count as available.</p>
      ${filters}<div data-matrix>${matrix(rows)}</div>`, { extra: tag(`${rows.length} SKU rows`) + ' ' })}
    ${gap}${disc.length ? actsHtml : card('Discrepancy acts', actsHtml)}
    ${gap}${card('Receiving documents · shipment → SKU line → order', lines.length ? table(docCols, lines) : noOps('No physically received shipments'))}`;

  return {
    html: screen({ eyebrow: 'Store Operations · Receiving & Stock', title: 'Receiving & Stock', question: 'What has physically arrived, where are the discrepancies, and what is available to sell in each store?', body }),
    bind(root) {
      const apply = () => {
        const f = {}; root.querySelectorAll('[data-f]').forEach((s) => { f[s.dataset.f] = s.value; });
        root.querySelector('[data-matrix]').innerHTML = matrix(rows.filter((r) => (!f.store || r.store === f.store) && (!f.brand || r.brand === f.brand)));
      };
      root.querySelectorAll('[data-f]').forEach((s) => s.addEventListener('change', apply));
      root.querySelectorAll('[data-close-act]').forEach((box) => box.querySelector('[data-close]').addEventListener('click', () => {
        const out = box.nextElementSibling; const task = tasks.v.find((t) => t.id === box.dataset.closeAct);
        try { const r = closeTask(role, task, box.querySelector('[data-fact]').value.trim() || null); out.textContent = `Mockup: act closed (${r.fact}). Accepted units would move to available; stock does not change in the mockup.`; }
        catch (e) { out.textContent = e.message; }
      }));
    },
  };
}

// ───────────────────────────── Receiving Queue ─────────────────────────────
function receivingQueue({ role }) {
  const ships = read(role, 'shipments');
  const multi = storesFor(role).length > 1;
  const ramp = ships.filter((s) => s.stage === 'received').sort((a, b) => a.due.localeCompare(b.due) || (a.arrivedAt ?? '').localeCompare(b.arrivedAt ?? ''));
  const note = `<p class="mx-muted">The order of physical receiving on the ramp only. No clients are picked here and no payments are prioritised. This is not Delivery Match, and supplier release (Delivery Release) is decided elsewhere.</p>`;
  let body;
  if (!ramp.length) {
    const exp = ships.filter((s) => s.stage !== 'received');
    body = `${note}${card('Ramp', `<p class="mx-big">Nothing on the ramp</p><h4>Expected deliveries</h4>
      ${exp.length ? `<ul class="mx-list">${exp.map((s) => `<li class="mx-row"><span><b>${esc(s.id)}</b> · ${esc(fmt.brand(s.brand))} · due ${dmy(s.due)}${multi ? ` · ${esc(fmt.store(s.store))}` : ''}</span>${tag(STAGE[s.stage], 'info')}</li>`).join('')}</ul>` : noOps('No deliveries expected')}`, { hero: true })}`;
  } else {
    body = `${note}${ramp.map((s, i) => {
      const sf = shortfalls(s);
      const facts = `<div class="mx-kpis" style="margin:4px 0 12px">${kpi('Arrived', `${hm(s.arrivedAt)}`, dmy(s.arrivedAt))}${kpi('Receive by', dmy(s.due))}${kpi('Boxes', String(s.boxes))}${kpi('Owner', esc(s.owner ? fmt.person(s.owner) : 'Unassigned'), multi ? fmt.store(s.store) : '')}</div>`;
      return card(`${i + 1} · ${s.id} · ${fmt.brand(s.brand)}`, `
        ${i === 0 ? `<p class="mx-big">Scan this one first</p>` : ''}
        <p><b>Why ${i === 0 ? 'first' : `#${i + 1}`}:</b> ${esc(s.priority ?? 'No priority reason given')}</p>
        ${facts}
        <div class="mx-actions">${btn(i === 0 ? 'Start scanning first' : 'Start scanning', `data-scan="${esc(s.id)}"`, i === 0)}${routeAllowed(role, '/receiving') ? link('/receiving', 'Receiving document & SKU lines') : ''}</div>
        <p class="mx-muted" data-scan-out="${esc(s.id)}"></p>`,
      { hero: i === 0, extra: sf.length ? tag(`Short ${sf.map((l) => `${l.sku} ${l.counted - l.expected}`).join(', ')}${s.discrepancyAct ? ` · ${s.discrepancyAct}` : ''}`, 'bad') + ' ' : tag('No issues', 'good') + ' ' });
    }).join(gap)}
    <p class="mx-muted" style="margin-top:12px">Closing the receiving act removes a shipment from the queue and moves confirmed units to available stock.</p>`;
  }
  return {
    html: screen({ eyebrow: 'Store Operations · Receiving Queue', title: 'Receiving Queue', question: 'Which physical delivery on the ramp do we process first, and why?', body }),
    bind(root) { root.querySelectorAll('[data-scan]').forEach((b) => b.addEventListener('click', () => { root.querySelector(`[data-scan-out="${b.dataset.scan}"]`).textContent = 'Mockup: no scanner connected, scanning does not start.'; })); },
  };
}

// ───────────────────────────── Stores (LFL) ─────────────────────────────
const KEY_STYLES = ['AV-08', 'AV-21']; const BASE_SIZES = ['38', '40']; // [Project] mockup assumption: core sizes of the key capsule
function storeRow(st, { sales, stock, shifts, ships }) {
  const s = sales.filter((x) => x.store === st.id); const k = stock.filter((x) => x.store === st.id);
  const net = sum(s, 'net'); const plan = sum(s, 'planNet');
  const missing = KEY_STYLES.flatMap((style) => BASE_SIZES.filter((size) => !k.some((x) => x.style === style && x.size === size && x.available > 0)).map((size) => `${style} ${size}`));
  const sh = shifts.filter((x) => x.store === st.id); const sp = ships.filter((x) => x.store === st.id);
  return {
    id: st.id, store: st.name, net, plan, vs: pct(net, plan), vat: sum(s, 'vat'), returnsNet: sum(s, 'returnsNet'), discountNet: sum(s, 'discountNet'),
    sizes: k.length ? `${k.filter((x) => x.available > 0).length} of ${k.length}` : null, missing,
    exTill: sh.filter((x) => x.variance).length, exNoSrc: sh.filter((x) => x.state === 'no_source').length,
    exShifts: sh.filter((x) => x.state !== 'closed_reconciled').length,
    exRamp: sp.filter((x) => x.stage === 'received').length, exPending: sp.filter((x) => x.stage !== 'received'),
  };
}
function storesScreen({ role }) {
  const src = { sales: read(role, 'sales'), stock: read(role, 'stock'), shifts: read(role, 'shifts'), ships: read(role, 'shipments') };
  const stores = read(role, 'stores');
  const rows = stores.map((st) => storeRow(st, src));
  const zeroOps = (v, what) => (v ? eur(v) : kEmpty(what));
  const exc = (r) => `${tag(`Till ${r.exTill}`, r.exTill ? 'bad' : '')} ${tag(`Open shifts ${r.exShifts}`, r.exShifts ? 'warn' : '')} ${tag(`Ramp ${r.exRamp}`, r.exRamp ? 'warn' : '')}${r.exNoSrc ? ` ${noSource('POS shift', 'POS')}` : ''}`;

  if (role === 'store') {
    const r = rows[0];
    const body = `<p class="mx-muted">Own store only. No cross-store comparison for your role: other stores are blocked at the read and URL level.</p>
      ${card(r.store, `<p class="mx-big">${fmt.pct(r.vs)} of plan · season ${AS_OF.season} to ${AS_OF.week}</p>
        <div class="mx-kpis">${kpi('Net sales · excl. VAT', eur(r.net), 'actual')}${kpi('Plan · excl. VAT', eur(r.plan))}
        ${kpi('VAT · separate', eur(r.vat))}${kpi('Returns · excl. VAT', zeroOps(r.returnsNet, 'No returns recorded'))}${kpi('Discounts · excl. VAT', zeroOps(r.discountNet, 'No discounts recorded'))}
        ${kpi('Size availability', r.sizes ?? kEmpty('No stock'), 'SKU sizes with units')}</div>
        <p style="margin-top:12px">Core sizes not available: ${r.missing.length ? `<b>${esc(r.missing.join(', '))}</b>` : noOps('no gaps')}</p><p>Exceptions: ${exc(r)}</p>
        <div class="mx-actions">${link('/till', 'Shifts & receipts')}${routeAllowed(role, '/dd/stock') ? link(`/dd/stock?store=${r.id}`, 'Deep Dive: Stock') : ''}${routeAllowed(role, '/dd/sales') ? link(`/dd/sales?store=${r.id}`, 'Deep Dive: Sales') : ''}</div>`, { hero: true })}`;
    return { html: screen({ eyebrow: 'Store Operations · Stores', title: 'Stores · my store', question: 'Is my store behind, and is it sales, availability or operations?', body }) };
  }

  const lag = rows.filter((r) => r.vs != null && r.vs < 100).sort((a, b) => a.vs - b.vs)[0];
  const cols = [
    { key: 'store', label: 'Store', fmt: (v) => `<b style="white-space:nowrap">${esc(v)}</b>` },
    { key: 'net', label: 'Actual, excl. VAT', num: true, fmt: eur }, { key: 'plan', label: 'Plan, excl. VAT', num: true, fmt: eur },
    { key: 'vs', label: 'vs plan', num: true, fmt: (v) => fmt.pct(v) }, { key: 'vat', label: 'VAT', num: true, fmt: eur },
    { key: 'returnsNet', label: 'Returns, excl. VAT', num: true, fmt: (v) => (v ? eur(v) : noOps('none')) }, { key: 'discountNet', label: 'Discounts, excl. VAT', num: true, fmt: (v) => (v ? eur(v) : noOps('none')) },
    { key: 'sizes', label: 'Sizes available', fmt: (v) => v ?? noOps('No stock') },
    { key: 'exTill', label: 'Exceptions', fmt: (v, r) => `<div style="display:flex;gap:4px;flex-wrap:wrap;max-width:260px">${exc(r)}</div>` },
  ];
  const cause = lag ? card(`Atlas · why ${lag.store} is behind`, `<p class="mx-big">${esc(lag.store)} is at ${fmt.pct(lag.vs)} of plan</p>
      <ul class="mx-list">
      <li><b>Actual vs plan:</b> ${fmt.eur(lag.net)} vs ${fmt.eur(lag.plan)}, both excl. VAT.</li>
      <li><b>Availability:</b> core sizes not available: ${lag.missing.length ? esc(lag.missing.join(', ')) : '—'} <span class="mx-muted">(assumption: core sizes 38–40 of the Atelier Verve key capsule)</span>.</li>
      <li><b>Unprocessed receiving:</b> ${lag.exRamp ? `${lag.exRamp} on the ramp; ` : ''}${lag.exPending.length ? `${lag.exPending.map((s) => `${esc(s.id)} (${esc(STAGE[s.stage].toLowerCase())}, due ${dmy(s.due)})`).join(', ')} — not yet received or available to sell` : noOps('none')}.</li>
      <li><b>Operations:</b> ${lag.exNoSrc ? `${noSource('POS for the 14 Nov shift', 'POS')} — incomplete day flagged` : noOps('none')}${lag.discountNet ? `; manual discounts ${fmt.eur(lag.discountNet)} excl. VAT` : ''}.</li>
    </ul><p class="mx-muted">Atlas separates size gaps and unprocessed receiving from conversion and returns. The decision is the Owner’s.</p>
    <div class="mx-actions">${routeAllowed(role, '/dd/stock') ? link(`/dd/stock?store=${lag.id}`, 'Deep Dive: Stock', 'mx-btn mx-primary') : ''}${routeAllowed(role, '/dd/sales') ? link(`/dd/sales?store=${lag.id}`, 'Deep Dive: Sales & Margin') : ''}${link('/till', 'Shifts & receipts')}${routeAllowed(role, '/receiving') ? link('/receiving', 'Receiving & Stock') : ''}</div>`, { hero: true }) : '';
  const body = `${cause}${gap}
    ${card(`Like-for-like · season ${AS_OF.season} to ${AS_OF.week}`, `${table(cols, rows, { flag: (r) => r === lag, onRow: (r) => (routeAllowed(role, '/dd/sales') ? `/dd/sales?store=${r.id}` : '/till') })}
      <p class="mx-muted" style="margin-top:10px">A day without POS source is flagged incomplete; non-comparable days (refit, closure) are excluded from LFL.</p>`)}`;
  return { html: screen({ eyebrow: 'Store Operations · Stores', title: 'Stores · like-for-like', question: 'Which store is behind, and is it sales, assortment and availability, or operations?', body }), bind: (root) => bindRows(root) };
}

// ───────────────────────────── Sales & Till (EOD) ─────────────────────────────
function till({ role, params }) {
  const shifts = read(role, 'shifts');
  const multi = new Set(shifts.map((s) => s.store)).size > 1;
  const head = { eyebrow: 'Store Operations · Sales & Till', title: 'Sales & Till · end of day' };
  if (!shifts.length) return { html: screen({ ...head, question: 'How do I close the shift without discrepancies?', body: noOps('No operations recorded') }) };
  const rank = (s) => (s.variance || s.state === 'no_source' ? 2 : s.state === 'open' ? 1 : 0);
  const sorted = [...shifts].sort((a, b) => rank(b) - rank(a) || b.date.localeCompare(a.date));
  let focus = sorted[0];
  if (params.shift) { focus = shifts.find((s) => s.id === params.shift); if (!focus) throw new AccessDenied(`shift ${params.shift} is outside your access`); }
  const pos = sourceOf(role, 'pos');
  const ns = (r, f) => (r.state === 'no_source' ? noSource('POS for the shift', 'POS') : f());
  const cols = [
    { key: 'id', label: 'Shift', fmt: (v) => `<a href="#/till?shift=${esc(v)}">${esc(v)}</a>` },
    ...(multi ? [{ key: 'store', label: 'Store', fmt: (v) => esc(fmt.store(v)) }] : []),
    { key: 'date', label: 'Date', fmt: (v) => dmy(v) }, { key: 'cashier', label: 'Cashier', fmt: (v) => esc(fmt.person(v)) },
    { key: 'state', label: 'Status', fmt: (v, r) => shiftTag(r) },
    { key: 'terminalCard', label: 'Terminal (card)', num: true, always: true, fmt: (v, r) => ns(r, () => eur(v)) },
    { key: 'receiptsCard', label: 'Receipts (card)', num: true, always: true, fmt: (v, r) => ns(r, () => eur(v)) },
    { key: 'tillCash', label: 'Till (cash)', num: true, always: true, fmt: (v, r) => ns(r, () => eur(v)) },
    { key: 'variance', label: 'Variance', always: true, fmt: (v, r) => ns(r, () => (v ? `${tag(eur(v.amount).replace(/<[^>]+>/g, ''), 'bad')}` : noOps('none'))) },
  ];
  const shiftTable = card('Shifts', `${table(cols, sorted, { flag: (r) => rank(r) === 2 })}<p class="mx-muted" style="margin-top:10px">Shift amounts are payment amounts, incl. VAT. The excl. VAT / VAT split is in the reconciliation panel.</p>`,
    { extra: tag('incl. VAT', 'info') + ' ' });

  let panel; let actions = '';
  if (focus.state === 'no_source') {
    panel = card(`Reconciliation · ${focus.id}`, `<p class="mx-big">No POS data for this shift</p><p>${noSource('POS shift data — till, terminal and receipts not received', 'POS')}</p>
      <p>${tag('POS out of sync: final shift close is blocked', 'bad')}</p><p class="mx-muted">This is not "0 sales": without a source, amounts are neither shown nor estimated.</p>`, { hero: true });
  } else {
    const v = focus.variance;
    const diffCard = focus.terminalCard - focus.receiptsCard;
    const vatRow = (label, incl) => ({ k: label, incl, net: fmt.netOf(incl), vat: incl - fmt.netOf(incl) });
    const vatRows = [vatRow('Card receipts', focus.receiptsCard), vatRow('Cash receipts', focus.receiptsCash), vatRow('Card refunds', focus.returnsCard), vatRow('Cash refunds', focus.returnsCash)];
    const lines = attempt(() => read(role, 'receiptLines'));
    const manual = lines.ok ? lines.v.filter((l) => l.store === focus.store && l.at.slice(0, 10) === focus.date && l.reason === 'manual') : [];
    const returns = lines.ok ? lines.v.filter((l) => l.store === focus.store && l.at.slice(0, 10) === focus.date && l.kind === 'return') : [];
    const synced = Boolean(pos);
    const signed = (x) => (x < 0 ? `−${eur(-x)}` : `+${eur(x)}`);
    const panelBody = `
      <p class="mx-big">${diffCard ? `Card terminal is ${eur(Math.abs(diffCard))} ${diffCard < 0 ? 'below' : 'above'} card receipts` : 'Terminal, till and receipts agree'}</p>
      <div class="mx-kpis" style="grid-template-columns:repeat(auto-fit,minmax(112px,1fr))">
        ${kpi('Till · cash', eur(focus.tillCash))}
        ${kpi('Terminal · card', eur(focus.terminalCard))}
        ${kpi('Receipts · card', eur(focus.receiptsCard))}
        ${kpi('Receipts · cash', eur(focus.receiptsCash))}
        ${kpi('Terminal − receipts', diffCard ? signed(diffCard) : kEmpty('Matches'), 'card')}
      </div>
      <p class="mx-muted" style="margin-top:12px">POS updated ${esc(stamp(pos?.freshness))}${synced ? '' : ' · out of sync: final close is blocked'}</p>`;
    const vatSplit = card('VAT split', table([{ key: 'k', label: 'Operation' }, { key: 'incl', label: 'Incl. VAT', num: true, fmt: (x) => (x ? eur(x) : noOps('none')) }, { key: 'net', label: 'Excl. VAT', num: true, fmt: (x, r) => (r.incl ? eur(x) : '—') }, { key: 'vat', label: 'VAT', num: true, fmt: (x, r) => (r.incl ? eur(x) : '—') }], vatRows));
    const refunds = card('Refunds with reason', focus.returnsCash || focus.returnsCard ? `<ul class="mx-list">${returns.length ? returns.map((r) => `<li>Receipt ${esc(r.receipt)} · reason: ${esc(r.reason ?? '—')} · ${esc(r.tender)}</li>`).join('')
      : v ? `<li>${esc(v.cause)}<br><b>${eur(v.amount)}</b> <span class="mx-muted">incl. VAT</span></li><li>Refund reason: ${noSource('reason on the receipt line', 'POS')}</li>` : ''}</ul>` : noOps('No refunds recorded'));
    const discounts = card('Manual discounts', !lines.ok ? noAccess(`store receipt lines (${lines.what})`) : manual.length ? `<ul class="mx-list">${manual.map((l) => `<li class="mx-row"><span>Receipt ${esc(l.receipt)} · ${eur(l.netDiscount)} <span class="mx-muted">excl. VAT</span></span>${l.approved ? tag('Approved', 'good') : tag('Not approved', 'bad')}</li>`).join('')}</ul>` : noOps('No manual discounts recorded'));

    if (role === 'store' && focus.state !== 'closed_reconciled') {
      actions = `<div class="mx-actions">${v ? btn('Record correction', 'data-fix', true) : ''}${btn('Close shift', `data-close ${v || !synced ? 'disabled' : ''}`)}</div>
        <p class="mx-muted" data-out>${v ? 'Close is blocked until the discrepancy is corrected.' : ''}</p>`;
    } else if (role === 'advisor' && v) {
      actions = `<p style="margin-top:12px">${tag('Cashier cannot close this discrepancy', 'warn')}</p><p class="mx-muted">The store manager confirms the correction and the shift close.</p>`;
    } else if (focus.state !== 'closed_reconciled') {
      actions = `<p class="mx-muted" style="margin-top:12px">View only: the store manager with the right confirms the correction and the shift close.</p>`;
    }
    const atlasCard = v ? card('Atlas · exact cause', `<p>${esc(v.cause)}. Card difference <b>${eur(v.amount)}</b> <span class="mx-muted">incl. VAT</span>.</p>
      <ol style="margin:0 0 10px;padding-left:18px;color:var(--mx-text2);line-height:1.8"><li>Open the refund receipt and the original sale; compare tender.</li><li>Correct the refund method (to card, like the original sale).</li><li>Re-check terminal against card receipts.</li><li>Close the shift as “Closed &amp; reconciled”.</li></ol>
      <p class="mx-muted">Opening a discrepancy is not a write-off or a refund. Above the threshold (set in Settings), Finance is notified.</p>`) : '';
    panel = card(`Reconciliation · ${focus.id}`, `${panelBody}${atlasCard ? actions : ''}`, { hero: true, extra: `${shiftTag(focus)} ` });
    if (atlasCard) actions = '';
    panel = `${atlasCard ? `<div class="mx-grid mx-g2">${panel}${atlasCard}</div>` : panel}${atlasCard ? '' : actions}${gap}<div class="mx-grid">${vatSplit}${refunds}${discounts}</div>`;
    actions = '';
  }

  const body = `${panel}${actions}${gap}${shiftTable}
    <p class="mx-muted" style="margin-top:12px">Purchase prices are never shown at the till. Check: shift “Closed &amp; reconciled”, amounts match Deep Dive Sales.</p>`;
  return {
    html: screen({ ...head, question: 'How do I process a refund or close the shift without discrepancies?', body }),
    bind(root) {
      const out = root.querySelector('[data-out]'); const close = root.querySelector('[data-close]');
      root.querySelector('[data-fix]')?.addEventListener('click', (e) => { e.target.disabled = true; if (close) close.disabled = false; out.textContent = 'Mockup: correction recorded within the manager’s rights (nothing saved). The shift can now be closed.'; });
      close?.addEventListener('click', () => { close.disabled = true; out.textContent = 'Mockup: shift is “Closed & reconciled” (this page only).'; });
    },
  };
}

// ───────────────────────────── Sell ─────────────────────────────
function sell({ role, params }) {
  const avail = read(role, 'stock', { purpose: 'availability' }).filter((x) => x.available > 0);
  const styles = read(role, 'styles');
  const price = (styleId) => styles.find((s) => s.id === styleId)?.retail ?? null;
  const store = storesFor(role)[0];
  const list = avail.length ? `<ul class="mx-list">${avail.map((x) => `<li class="mx-row">
      <span style="display:flex;gap:12px;align-items:center"><span class="mx-img" style="width:40px;height:52px" title="${esc(styles.find((s) => s.id === x.style)?.img ?? '')}"></span>
      <span><b>${esc(x.name)}</b><br><span class="mx-muted">Size ${esc(x.size)} · ${x.available} available · ${eur(price(x.style))} incl. VAT</span></span></span>${btn('Add', `data-add="${esc(x.sku)}"`)}</li>`).join('')}</ul>`
    : noOps('No units available to sell');
  const body = `<p>${tag('Mockup', 'warn')} <span class="mx-muted">No payment is taken, no receipt printed, stock stays unchanged.</span></p>
    <div class="mx-grid mx-g2" style="margin-top:12px">
      ${card(`Confirmed availability · ${fmt.store(store)}`, `<p class="mx-muted">Physically accepted, unreserved units of your store only. In transit, in receiving and reserved are not for sale.</p>${list}`)}
      ${card('Basket & receipt', `<div data-basket>${noOps('Basket is empty')}</div>
        <div class="mx-actions" style="margin-top:14px">
        <label class="mx-muted">Discount <select class="mx-input" data-disc><option value="0">0% — no approval</option><option value="10" disabled>10% — needs manager approval</option></select></label>
        <label class="mx-muted">Payment <select class="mx-input" data-pay><option value="card">Card (terminal)</option><option value="cash">Cash</option></select></label></div>
        <p class="mx-muted" style="margin-top:8px">No store discount rule is set in the mockup; a manual discount needs manager approval.</p>
        <div class="mx-actions"><button class="mx-btn mx-primary" data-sell style="flex:1;justify-content:center;padding:14px">Complete sale (mockup)</button></div><p class="mx-muted" data-out></p>`, { hero: true })}
    </div>`;
  return {
    html: screen({ eyebrow: 'Store Operations · Sell', title: 'Sell', question: 'How do I complete a sale without discrepancies?', body }),
    bind(root) {
      const basket = [];
      const draw = () => {
        const box = root.querySelector('[data-basket]');
        if (!basket.length) { box.innerHTML = noOps('Basket is empty'); return; }
        const total = basket.reduce((a, x) => a + price(x.style), 0); const net = fmt.netOf(total);
        box.innerHTML = `<ul class="mx-list">${basket.map((x) => `<li class="mx-row"><span>${esc(x.name)} · ${esc(x.size)}</span><span>${eur(price(x.style))}</span></li>`).join('')}</ul>
          <p class="mx-big" style="margin-top:10px">Total ${eur(total)} <span class="mx-muted">incl. VAT</span></p><p class="mx-muted">of which ${eur(net)} excl. VAT · VAT ${eur(total - net)}</p>`;
      };
      const add = (sku) => { const x = avail.find((a) => a.sku === sku); if (!x) return; if (basket.filter((b) => b.sku === sku).length >= x.available) return; basket.push(x); draw(); };
      root.querySelectorAll('[data-add]').forEach((b) => b.addEventListener('click', () => add(b.dataset.add)));
      if (params.sku) add(params.sku);
      root.querySelector('[data-sell]').addEventListener('click', () => {
        const pay = root.querySelector('[data-pay]').value;
        root.querySelector('[data-out]').textContent = basket.length ? `Mockup: receipt created (${pay === 'card' ? 'card' : 'cash'}), no payment taken. In the live system, the Delivery Match card for this item is withdrawn after the sale.` : 'Basket is empty.';
      });
    },
  };
}

// ───────────────────────────── Team & Academy ─────────────────────────────
const SKILLS = [['ru', 'Russian'], ['en', 'English'], ['av-fit', 'Atelier Verve fit']];
function team({ role }) {
  const t = read(role, 'team');
  let body;
  if (role === 'advisor') {
    const m = t.mine;
    body = `<div class="mx-grid">
      ${card('My Performance', m ? `<div class="mx-kpis">${kpi('Promises kept', String(m.promisesKept))}${kpi('Promises open', String(m.promisesOpen))}${kpi('Follow-ups', String(m.followUps))}${kpi('Fittings', String(m.fittings))}</div>
        <p style="margin-top:12px">Skills: ${m.skills.map((s) => tag(SKILLS.find(([k]) => k === s)?.[1] ?? s, 'good')).join(' ')}</p>
        <p class="mx-muted">Sales in money only if the company decides to show them. No commissions, no colleagues’ figures.</p>` : `<p>Onboarding plan for a new team member</p>${noOps('No personal progress yet')}`, { hero: true })}
      ${feedCard(t.feed)}${recognitionCard(t.recognition)}${academyCard(t.academy, false)}
    </div><p class="mx-muted" style="margin-top:12px">The store manager owns the rota and the skills matrix. ${noAccess('manager’s HR notes')}</p>`;
  } else {
    const own = storesFor(role);
    const rota = t.rota.filter((r) => own.includes(r.store));
    const rows = rota.map((r) => {
      const o = { day: r.day, store: fmt.store(r.store), people: r.slots.map((s) => fmt.person(s.person)).join(', '), gap: r.gap };
      for (const [k] of SKILLS) o[k] = r.slots.some((s) => s.skills.includes(k));
      return o;
    });
    const cols = [{ key: 'day', label: 'Shift' }, ...(own.length > 1 ? [{ key: 'store', label: 'Store' }] : []), { key: 'people', label: 'Team' },
      ...SKILLS.map(([k, l]) => ({ key: k, label: l, fmt: (v) => (v ? tag('Covered', 'good') : tag('Gap', 'bad')) })),
      { key: 'gap', label: 'Gap', fmt: (v) => (v ? esc(v) : noOps('none')) }];
    const gaps = rota.filter((r) => r.gap);
    const proposal = gaps.length ? card('Atlas · proposal', `<p class="mx-big">Skill gap on ${esc(gaps.map((g) => g.day).join(', '))}</p>
        <ul class="mx-list">${gaps.map((g) => `<li><b>${esc(g.day)}</b> · ${esc(g.gap)}</li>`).join('')}</ul>
        <p class="mx-muted" style="margin-top:8px">Options: pair the shift with a colleague who has the skill, or assign a short Academy module.</p>
        ${role === 'store' ? `<div class="mx-actions">${btn('Assign Academy module', 'data-assign', true)}${btn('Credit a mentor in Recognition', 'data-recog')}</div><p class="mx-muted" data-out></p>` : '<p class="mx-muted">The store manager approves shifts and assigns training.</p>'}`, { hero: true }) : '';
    body = `${proposal}${proposal ? gap : ''}
      ${card('Rota · shift and skill coverage', rows.length ? table(cols, rows, { flag: (r) => Boolean(r.gap) }) : noOps('No shifts in the rota'))}
      <div class="mx-grid" style="margin-top:14px">
        ${card('My Performance', '<p class="mx-muted">Personal progress is visible only to the team member. No commissions or colleagues’ figures; not a sales ranking.</p>')}
        ${feedCard(t.feed)}${recognitionCard(t.recognition)}${academyCard(t.academy, true)}
      </div>`;
  }
  return {
    html: screen({ eyebrow: 'Store Operations · Team & Academy', title: 'Team & Academy', question: 'Where are shift or skill gaps, who needs help, and what should the team prepare?', body }),
    bind(root) {
      const out = root.querySelector('[data-out]');
      root.querySelector('[data-assign]')?.addEventListener('click', () => { out.textContent = 'Mockup: module assigned (this page only).'; });
      root.querySelector('[data-recog]')?.addEventListener('click', () => { out.textContent = 'Mockup: mentor credited in Recognition (this page only).'; });
    },
  };
}
const feedCard = (feed) => card('Team Feed', feed.length ? `<ul class="mx-list">${feed.map((f) => `<li><span class="mx-muted">${esc(stamp(f.at))} · ${esc(fmt.person(f.by))}</span><br>${esc(f.text)}</li>`).join('')}</ul>` : noOps('No posts'));
const recognitionCard = (rec) => card('Recognition', rec.length ? `<ul class="mx-list">${rec.map((r) => `<li><b>${esc(fmt.person(r.to))}</b> — ${esc(r.for)}<br><span class="mx-muted">from ${esc(fmt.person(r.by))}, ${dmy(r.at)}</span></li>`).join('')}</ul>` : noOps('No recognition yet'));
const academyCard = (ac, showAssignees) => card('Academy', ac.length ? `<ul class="mx-list">${ac.map((a) => `<li><div class="mx-row"><b>${esc(a.title)}</b>${tag(a.state === 'assigned' ? 'Assigned' : a.state, 'info')}</div><span class="mx-muted">${a.minutes} min${showAssignees ? ` · assigned to ${a.assigned.map((p) => esc(fmt.person(p))).join(', ')}` : ''}</span></li>`).join('')}</ul>` : noOps('No modules assigned'));

export const routes = {
  '/store': storeHome,
  '/receiving': receiving,
  '/receiving-queue': receivingQueue,
  '/stores': storesScreen,
  '/till': till,
  '/sell': sell,
  '/team': team,
};
