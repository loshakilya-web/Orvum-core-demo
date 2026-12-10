// [Project] / Mockup — the five Deep Dives: the path from a KPI down to the primary row. Not a second dashboard.
// Every level carries the context (company, season, period, As-of week, active filters), source, snapshot time,
// reconciliation status, crumbs + Back, and the three tabs Calculation / Sources / History.
// All figures come through read(); cut fields never reach this file, and table() drops columns absent from every row.
import { read, can, fmt } from '../access.js';
import { AS_OF } from '../data.js';
import { table, tag, link, btn, noSource, noOps, deepDive, bindTabs, esc, card, kpi } from '../ui.js';

/* ----------------------------------------------------------------- shared helpers */
const q = (base, params) => {
  const s = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '')).toString();
  return s ? `${base}?${s}` : base;
};
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const sum = (rs, k) => rs.reduce((a, r) => a + (r[k] ?? 0), 0);
const groupBy = (rs, f) => { const m = new Map(); for (const r of rs) { const k = f(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return m; };
const dt = (s) => (s ? String(s).slice(0, 16).replace('T', ' ') : '—');
const day = (s) => (s ? `${Number(s.slice(8, 10))} ${MON[Number(s.slice(5, 7)) - 1]} ${s.slice(0, 4)}` : '—');
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
const RECON = { ok: 'reconciled', gap: 'source gap', partial: 'partially reconciled' };
const eurS = (v) => (v < 0 ? `−${fmt.eur(-v)}` : fmt.eur(v));
const money = (v) => (v === undefined ? '' : v == null ? '<span class="mx-state">no data</span>' : eurS(v));
const when = (s) => (s ? `<span style="white-space:nowrap">${Number(s.slice(8, 10))} ${MON[Number(s.slice(5, 7)) - 1]} ${s.slice(11, 16)}</span>` : '—');
const num = (v) => (v === undefined ? '' : esc(v));
const txt = (v) => (v === undefined ? '' : esc(v ?? '—'));
const pct = (v) => (v === undefined ? '' : fmt.pct(v));
/** First column: a plain label, or an explicit Convergence (totals match) / Explanation (a difference is explained) row. */
const label = (v, r) => (r._explain
  ? `${tag(r._explain === 'ok' ? 'Convergence' : 'Explanation', r._explain === 'ok' ? 'good' : 'warn')} <span class="mx-muted">${esc(v)}</span>`
  : esc(v));
const explainFlag = (r) => r._explain === 'diff' || r._flag;
/** The Deep Dive hierarchy table (same markup as ui.table). Convergence rows close the table under the total, full width;
 *  an Explanation row spans the leading columns that carry no value and keeps its figures aligned with the columns. */
function ddTable(cols, rows, { total, flag, onRow } = {}) {
  const present = cols.filter((c) => c.always || rows.some((r) => c.key in r) || (total && c.key in total));
  const cell = (c, r) => `<td class="${c.num ? 'mx-num' : ''}">${c.fmt ? c.fmt(r[c.key], r) : esc(r[c.key] ?? '—')}</td>`;
  const tr = (r, cls = '') => {
    if (r._explain) {
      let span = 1; while (span < present.length && !(present[span].key in r)) span += 1;
      return `<tr class="${cls}"><td colspan="${span}"${span === 1 ? ' style="min-width:240px"' : ''}>${label(r.label, r)}</td>${present.slice(span).map((c) => cell(c, r)).join('')}</tr>`;
    }
    const route = onRow && !cls.includes('mx-total') ? onRow(r) : null;
    return `<tr class="${cls}" ${route ? `data-row="${esc(route)}" style="cursor:pointer"` : ''}>${present.map((c) => cell(c, r)).join('')}</tr>`;
  };
  const main = rows.filter((r) => r._explain !== 'ok'); const notes = rows.filter((r) => r._explain === 'ok');
  return `<div class="mx-scroll"><table class="mx-table"><thead><tr>${present.map((c) => `<th class="${c.num ? 'mx-num' : ''}">${esc(c.label)}</th>`).join('')}</tr></thead>
    <tbody>${main.map((r) => tr(r, flag && flag(r) ? 'mx-flag' : '')).join('')}${total ? tr(total, 'mx-total') : ''}${notes.map((r) => tr(r)).join('')}</tbody></table></div>`;
}
/** Row navigation that skips rows without a route (total and explanation rows), keeping the carried context in the URL. */
function bindRows(root) {
  root.querySelectorAll('tr[data-row]').forEach((tr) => {
    if (!tr.dataset.row) { tr.style.cursor = ''; return; }
    tr.addEventListener('click', () => { location.hash = tr.dataset.row; });
  });
}

/** Sources the role may see for this Deep Dive. The cost source is listed only for roles with the cost right. */
function sourceIds(role, ids) { return ids.filter((id) => id !== 'erp' || can(role, 'cost')); }
function srcInfo(role, ids) {
  const all = read(role, 'sources').filter((s) => sourceIds(role, ids).includes(s.id));
  const worst = all.find((s) => s.recon === 'gap') ?? all.find((s) => s.recon === 'partial');
  return { all, name: all.map((s) => s.name).join(' + ') || 'no source', recon: worst ? `${RECON[worst.recon]}: ${worst.name}` : 'reconciled' };
}
function sourcesPane(info, extra = '') {
  return card('Sources', table([{ key: 'name', label: 'Source' }, { key: 'freshness', label: 'Freshness', fmt: (v) => esc(dt(v)) },
    { key: 'recon', label: 'Reconciliation', fmt: (v) => tag(RECON[v] ?? v, v === 'ok' ? 'good' : v === 'gap' ? 'bad' : 'warn') },
    { key: 'connected', label: 'Connection', fmt: (v) => (v ? 'connected' : tag('[Project] not connected', 'proj')) }], info.all)
    + `<p class="mx-muted" style="margin-top:10px">Snapshot ${esc(dt(AS_OF.snapshot))}. Each source opens in Connect & Data Trust.</p>${extra}`);
}
function historyPane(items) {
  if (!items.length) return card('History', noOps('No changes recorded at this level for the period'));
  return card('History', `<ul class="mx-list">${items.map((h) => `<li class="mx-row"><span>${esc(h.text)}</span><span class="mx-muted">${esc(dt(h.at))}</span></li>`).join('')}</ul>`);
}
const atlasBox = (html) => card('Atlas proposal', `${html}<p class="mx-muted" style="margin-top:10px">Atlas proposes and explains; a person decides.</p>`, { hero: true });
const filtersOf = (p, labels) => Object.fromEntries(Object.entries(labels).filter(([k]) => p[k]).map(([k, [lab, f]]) => [lab, f ? f(p[k]) : p[k]]));
/** Body layout: warnings, the hierarchy card, then Atlas and side cards. */
const layout = ({ warn = '', title, main, side = [] }) => `${warn ? `<p>${warn}</p>` : ''}${card(title, main)}
  <div class="mx-grid" style="margin-top:14px">${side.filter(Boolean).join('')}</div>`;

/* ================================================================= 1. Sales & Margin */
function aggSales(rs) {
  const o = { units: sum(rs, 'units'), grossNet: sum(rs, 'grossNet'), discountNet: sum(rs, 'discountNet'), returnsNet: sum(rs, 'returnsNet'), net: sum(rs, 'net'), vat: sum(rs, 'vat') };
  if (rs.some((r) => 'cogs' in r)) {
    const wc = rs.filter((r) => r.cogs != null);
    o.cogs = wc.length ? sum(wc, 'cogs') : null; o.gp = wc.length ? sum(wc, 'gp') : null;
    const n = sum(wc, 'net'); o.gm = wc.length && n ? Math.round((o.gp / n) * 1000) / 10 : null;
    o._excluded = rs.length - wc.length;
  }
  return o;
}
const SALES_COLS = (first) => [
  { key: 'label', label: first, fmt: label },
  { key: 'units', label: 'Units', num: true, fmt: num },
  { key: 'grossNet', label: 'Gross sales', num: true, fmt: money },
  { key: 'discountNet', label: 'Discounts', num: true, fmt: money },
  { key: 'returnsNet', label: 'Returns', num: true, fmt: money },
  { key: 'net', label: 'Net sales', num: true, fmt: money },
  { key: 'vat', label: 'VAT (separate)', num: true, fmt: money },
  { key: 'cogs', label: 'Cost', num: true, fmt: money },
  { key: 'gp', label: 'Gross profit', num: true, fmt: money },
  { key: 'gm', label: 'GM %', num: true, fmt: pct },
];
const REASON = { manual: 'manual discount', bundle: 'bundle', size: 'return: size' };
const CUTS = { brand: 'brand', category: 'category', gender: 'gender' };

function ddSales({ role, params }) {
  const p = { ...params };
  const styles = read(role, 'styles');
  if (p.style && !p.category) p.category = styles.find((s) => s.id === p.style)?.category;
  const all = read(role, 'sales', p.store ? { store: p.store } : {});
  const inScope = (r) => (!p.store || r.store === p.store) && (!p.category || r.category === p.category) && (!p.style || r.style === p.style)
    && (!p.brand || r.brand === p.brand) && (!p.gender || r.gender === p.gender);
  const rows = all.filter(inScope);
  const showCost = can(role, 'cost');
  const carry = (extra) => q('/dd/sales', { cut: p.cut, brand: p.brand, gender: p.gender, store: p.store, category: p.category, style: p.style, ...extra });

  const levels = [{ label: 'Maison Solaris', route: q('/dd/sales', { cut: p.cut, brand: p.brand, gender: p.gender }) }];
  if (p.store) levels.push({ label: fmt.store(p.store), route: carry({ category: null, style: null }) });
  if (p.category) levels.push({ label: p.category, route: carry({ style: null }) });
  if (p.style) levels.push({ label: `Style ${p.style}`, route: carry({}) });
  if (p.receipt) levels.push({ label: `Receipt ${p.receipt}`, route: carry({ receipt: p.receipt }) });

  const info = srcInfo(role, ['pos', 'erp']);
  const lines = read(role, 'receiptLines').filter((x) => (!p.store || x.store === p.store) && (!p.style || x.style === p.style)
    && (!p.category || styles.find((s) => s.id === x.style)?.category === p.category));
  const manual = lines.filter((x) => x.reason === 'manual' && x.approved === false);
  const kpiNet = sum(rows, 'net');
  const lostWord = can(role, 'margin') ? 'cut margin the most' : 'cut net sales the most';

  let main; let title; const side = [];
  const nextKey = !p.store ? (p.cut && !p[p.cut] ? p.cut : 'store') : !p.category ? 'category' : !p.style ? 'style' : !p.receipt ? 'line' : 'receipt';

  // Primary rows: receipt lines (style level and receipt level)
  const lineRow = (x) => {
    const sign = x.kind === 'return' ? -1 : 1;
    const incl = x.listInclVat - x.discountInclVat; const net = fmt.netOf(incl);
    const r = { label: `${x.receipt} · line ${x.line}`, at: x.at, advisor: fmt.person(x.advisor), kind: x.kind === 'return' ? 'return' : 'sale',
      listNet: x.netList * sign, discNet: x.netDiscount ? x.netDiscount * sign : 0, lineNet: net * sign, lineVat: (incl - net) * sign,
      reason: x.reason ? REASON[x.reason] ?? x.reason : '—', approved: x.approved,
      _flag: x.reason === 'manual' && x.approved === false, _route: carry({ receipt: x.receipt }), style: x.style };
    if ('cost' in x) { r.lineCost = x.cost * sign; r.lineGp = r.lineNet - r.lineCost; } else if (showCost) { r.lineCost = null; r.lineGp = null; }
    return r;
  };
  const LINE_COLS = [
    { key: 'label', label: 'Receipt · line', fmt: label }, { key: 'at', label: 'Time', fmt: (v) => (v === undefined ? '' : when(v)) }, { key: 'advisor', label: 'Advisor', fmt: txt },
    { key: 'style', label: 'Style', fmt: txt }, { key: 'kind', label: 'Type', fmt: (v) => (v === undefined ? '' : tag(v, v === 'return' ? 'warn' : '')) },
    { key: 'listNet', label: 'List price', num: true, fmt: money }, { key: 'discNet', label: 'Discount', num: true, fmt: money },
    { key: 'lineNet', label: 'Net sales', num: true, fmt: money }, { key: 'lineVat', label: 'VAT (separate)', num: true, fmt: money },
    { key: 'lineCost', label: 'Cost', num: true, fmt: (v) => (v === null ? '<span class="mx-state">no cost</span>' : money(v)) }, { key: 'lineGp', label: 'Gross profit', num: true, fmt: (v) => (v === null ? '<span class="mx-state">excluded</span>' : money(v)) },
    { key: 'reason', label: 'Reason', fmt: (v, r) => (v === undefined ? '' : `${esc(v)}${r._flag ? ` ${tag('Not approved', 'bad')}` : r.approved ? ' <span class="mx-muted">· approved</span>' : ''}`) },
  ];
  const excludedBlock = (rs) => (showCost && rs.length ? card('Excluded from margin', `<ul class="mx-list">${rs.map((t) => `<li>${t}</li>`).join('')}</ul>
    <p class="mx-muted" style="margin-top:8px">No cost in ERP — these rows stay in net sales but not in GP or GM.</p>`) : '');

  if (nextKey === 'line' || nextKey === 'receipt') {
    const scoped = nextKey === 'receipt' ? read(role, 'receiptLines').filter((x) => x.receipt === p.receipt) : lines;
    title = nextKey === 'receipt' ? `Receipt ${p.receipt} · lines` : 'Receipt lines · excl. VAT';
    if (!scoped.length) {
      main = nextKey === 'receipt' ? noSource(`receipt ${p.receipt} in the POS export`, 'POS') : noSource('receipt lines for this style in the POS export', 'POS');
    } else {
      const lr = scoped.map(lineRow);
      const tot = { label: 'Total', listNet: sum(lr, 'listNet'), discNet: sum(lr, 'discNet'), lineNet: sum(lr, 'lineNet'), lineVat: sum(lr, 'lineVat') };
      if (lr.some((r) => 'lineCost' in r)) { tot.lineCost = sum(lr, 'lineCost'); tot.lineGp = sum(lr, 'lineGp'); }
      const out = [...lr];
      if (nextKey === 'line') {
        const diff = kpiNet - tot.lineNet;
        if (diff !== 0) out.push({ label: `Style KPI ${fmt.eur(kpiNet)} (${sum(rows, 'units')} units); the POS detail export holds ${lr.filter((r) => r.kind === 'sale').length} sales and ${lr.filter((r) => r.kind === 'return').length} return — other receipts are outside the export`, lineNet: diff, _explain: 'diff' });
        else out.push({ label: 'Total of lines = style KPI', _explain: 'ok' });
      } else {
        out.push({ label: `Total of lines = receipt ${p.receipt} total`, _explain: 'ok' });
      }
      main = ddTable(LINE_COLS, out, { total: tot, flag: explainFlag, onRow: (r) => (r._explain || nextKey === 'receipt' ? null : r._route) });
      if (nextKey === 'receipt') {
        const series = read(role, 'receiptLines').filter((x) => x.store === scoped[0].store && x.style === (p.style ?? scoped[0].style) && x.reason === 'manual' && x.approved === false);
        if (series.length) side.push(card('Unapproved manual discounts', `<ul class="mx-list">${series.map((x) => `<li class="mx-row"><span>${esc(`${x.receipt} · ${dt(x.at)} · ${fmt.person(x.advisor)}`)}</span><span>${fmt.eur(x.netDiscount)} <span class="mx-muted">excl. VAT</span></span></li>`).join('')}</ul>
          <p style="margin-top:8px">Total discounts: <b>${fmt.eur(sum(series, 'netDiscount'))}</b> <span class="mx-muted">excl. VAT · rule: a manual discount needs manager approval</span></p>`));
      }
      side.push(excludedBlock(showCost ? scoped.filter((x) => !('cost' in x)).map((x) => esc(`${x.receipt} · ${x.style}: ${fmt.eur(x.netList - x.netDiscount)} excl. VAT`)) : []));
    }
  } else {
    const LABEL = { store: ['Store', (r) => fmt.store(r.store)], category: ['Category', (r) => r.category], style: ['Style', (r) => `${r.name}`],
      brand: ['Brand', (r) => fmt.brand(r.brand)], gender: ['Gender', (r) => r.gender] };
    const KEYOF = { store: (r) => r.store, category: (r) => r.category, style: (r) => r.style, brand: (r) => r.brand, gender: (r) => r.gender };
    const first = LABEL[nextKey][0];
    title = `By ${first.toLowerCase()} · excl. VAT`;
    if (!rows.length) main = noOps('No sales recorded in this slice');
    else {
      const groups = [...groupBy(rows, KEYOF[nextKey]).entries()].map(([k, rs]) => ({ label: LABEL[nextKey][1](rs[0]), ...aggSales(rs), _route: carry({ [nextKey]: k }) }));
      const tot = { label: 'Total', ...aggSales(rows) }; delete tot._excluded;
      groups.forEach((g) => delete g._excluded);
      const out = [...groups, tot.net === kpiNet ? { label: `Total = KPI “Net sales excl. VAT” ${fmt.eur(kpiNet)}`, _explain: 'ok' } : { label: `Difference to KPI ${fmt.eur(kpiNet - tot.net)}`, _explain: 'diff' }];
      main = ddTable(SALES_COLS(first), out, { total: tot, flag: explainFlag, onRow: (r) => (r._explain ? null : r._route) });
      side.push(excludedBlock(showCost ? rows.filter((r) => r.cogs == null).map((r) => esc(`${r.name} · ${fmt.store(r.store)}: ${fmt.eur(r.net)} excl. VAT, ${r.units} units`)) : []));
    }
    if (!p.store && !p.cut) main = `<div class="mx-row" style="justify-content:flex-start;margin:0 0 12px"><span class="mx-muted">Alternative cut</span><span class="mx-seg">${Object.keys(CUTS).map((c) => link(q('/dd/sales', { cut: c }), CUTS[c], '')).join('')}</span></div>${main}`;
  }

  // Warnings: POS ↔ cost desync (only for roles that see cost), POS gap
  const pos = info.all.find((s) => s.id === 'pos'); const erp = info.all.find((s) => s.id === 'erp');
  const warn = [pos?.recon === 'gap' ? tag('POS source gap — see Connect & Data Trust', 'bad') : '',
    pos && erp && pos.freshness !== erp.freshness ? tag(`Update desync: POS ${dt(pos.freshness)}, cost ${dt(erp.freshness)}`, 'warn') : ''].filter(Boolean).join(' ');

  const atlas = atlasBox(manual.length ? `<p>Receipts <b>${esc(manual.map((x) => x.receipt).join(', '))}</b> carry unapproved manual discounts of <b>${fmt.eur(sum(manual, 'netDiscount'))}</b> excl. VAT; they ${lostWord} in this slice.</p>
    <div class="mx-actions">${link(q('/dd/sales', { store: manual[0].store, category: styles.find((s) => s.id === manual[0].style)?.category, style: manual[0].style, receipt: manual.at(-1).receipt }), 'Show receipt line', 'mx-btn mx-primary')}</div>`
    : noOps('No unapproved manual discounts in this slice'));

  const calc = `Net sales = gross sales − discounts − returns. All amounts excl. VAT; VAT in its own column (rate from the tax table).${showCost ? ' GP = net sales − cost; GM = GP / net sales of the same rows; rows without cost are excluded.' : ''} Totals are recomputed from rows, never averaged.`;
  const hist = historyPane([...manual.map((x) => ({ at: x.at, text: `${x.receipt}: manual discount ${fmt.eur(x.netDiscount)} excl. VAT, not approved` })),
    { at: pos?.freshness, text: `POS load (${RECON[pos?.recon] ?? '—'})` }].filter((h) => h.at));

  const html = deepDive({ role, title: showCost ? 'Sales & Margin' : 'Sales', question: showCost ? 'Which operations — sales, discounts, returns, taxes, cost — make up net sales and gross profit?' : 'Which operations — sales, discounts, returns, taxes — make up net sales?',
    levels, source: info.name, recon: info.recon, filters: { ...filtersOf(p, { store: ['Store', fmt.store], cut: ['Cut', (v) => CUTS[v] ?? v], brand: ['Brand', fmt.brand], gender: ['Gender'], category: ['Category'], style: ['Style'], receipt: ['Receipt'] }), VAT: 'excl., shown separately' },
    sources: sourcesPane(info), calc, history: hist,
    body: layout({ warn, title, main, side: [atlas, ...side] }) });
  return { html, bind(root) { bindTabs(root); bindRows(root); } };
}

/* ================================================================= 2. Stock */
function aggStock(rs) {
  const o = { onHand: sum(rs, 'onHand'), available: sum(rs, 'available'), reserved: sum(rs, 'reserved'), inTransit: sum(rs, 'inTransit'), receiving: sum(rs, 'receiving') };
  if (rs.some((r) => 'valueCostNet' in r)) { o.valueCostNet = sum(rs.filter((r) => r.valueCostNet != null), 'valueCostNet'); o._gap = rs.filter((r) => r.valueCostNet == null).length; }
  if (rs.some((r) => 'valueRetailInclVat' in r)) o.valueRetailInclVat = sum(rs, 'valueRetailInclVat');
  return o;
}
function stockFlags(rs, shipments) {
  const f = [];
  for (const r of rs) {
    if (r.reserved > 0 && r.reservedSince && daysBetween(r.reservedSince, AS_OF.snapshot) > 7) f.push(['Stale reserve', `${r.sku} · since ${day(r.reservedSince)}`]);
    if (r.receiving > 0) f.push(['Receiving open', `${r.sku} · ${r.receiving} u.`]);
    for (const s of shipments.filter((x) => x.store === r.store)) for (const l of s.lines) if (l.sku === r.sku && l.counted !== l.expected) f.push(['Receiving mismatch', `${s.id} · ${l.counted} of ${l.expected}${s.discrepancyAct ? ` · act ${s.discrepancyAct}` : ''}`]);
  }
  const seen = new Set(); return f.filter(([k, d]) => (seen.has(k + d) ? false : seen.add(k + d)));
}

function ddStock({ role, params }) {
  const p = { ...params };
  const styles = read(role, 'styles');
  if (p.style && !p.category) p.category = styles.find((s) => s.id === p.style)?.category;
  const all = read(role, 'stock', p.store ? { store: p.store } : {});
  const shipments = read(role, 'shipments');
  const rows = all.filter((r) => (!p.store || r.store === p.store) && (!p.category || r.category === p.category) && (!p.style || r.style === p.style) && (!p.sku || r.sku === p.sku) && (!p.brand || r.brand === p.brand));
  const carry = (extra) => q('/dd/stock', { brand: p.brand, store: p.store, category: p.category, style: p.style, sku: p.sku, ...extra });
  const levels = [{ label: 'Maison Solaris', route: q('/dd/stock', { brand: p.brand }) }];
  if (p.store) levels.push({ label: fmt.store(p.store), route: carry({ category: null, style: null, sku: null }) });
  if (p.category) levels.push({ label: p.category, route: carry({ style: null, sku: null }) });
  if (p.style) levels.push({ label: styles.find((s) => s.id === p.style)?.name ?? p.style, route: carry({ sku: null }) });
  if (p.sku) levels.push({ label: `SKU ${p.sku}`, route: carry({}) });
  const nextKey = !p.store ? 'store' : !p.category ? 'category' : !p.style ? 'style' : !p.sku ? 'sku' : 'doc';
  const info = srcInfo(role, ['scan', 'erp']);

  const COLS = (first) => [
    { key: 'label', label: first, fmt: label },
    { key: 'onHand', label: 'On hand', num: true, fmt: num }, { key: 'available', label: 'Available', num: true, fmt: (v) => (v === undefined ? '' : `<b>${esc(v)}</b>`) },
    { key: 'reserved', label: 'Reserved', num: true, fmt: num }, { key: 'inTransit', label: 'In transit', num: true, fmt: num }, { key: 'receiving', label: 'Receiving', num: true, fmt: num },
    { key: 'valueCostNet', label: 'At cost, excl. VAT', num: true, fmt: (v, r) => `${money(v)}${r._gap ? ` <span class="mx-tag mx-warn">${r._gap} SKU unvalued</span>` : ''}` },
    { key: 'valueRetailInclVat', label: 'At retail, incl. VAT', num: true, fmt: money },
    { key: 'flags', label: 'Reconciliation flags', fmt: (v) => (v === undefined ? '' : v?.length ? v.map(([k, d]) => `<div>${tag(k, 'warn')} <span class="mx-muted">${esc(d)}</span></div>`).join('') : '—') },
  ];
  const LABEL = { store: ['Store', (r) => fmt.store(r.store), (r) => r.store], category: ['Category', (r) => r.category, (r) => r.category],
    style: ['Style', (r) => r.name, (r) => r.style], sku: ['SKU · size', (r) => `${r.sku} · ${r.size}`, (r) => r.sku], doc: ['SKU · size', (r) => `${r.sku} · ${r.size}`, (r) => r.sku] };
  const [first, lab, key] = LABEL[nextKey];
  let main; const side = [];
  if (!rows.length) main = noOps('No stock recorded in this slice');
  else {
    const groups = [...groupBy(rows, key).entries()].map(([k, rs]) => ({ label: lab(rs[0]), ...aggStock(rs), flags: stockFlags(rs, shipments), _route: nextKey === 'doc' ? null : carry({ [nextKey]: k }) }));
    const tot = { label: 'Total', ...aggStock(rows) };
    const out = [...groups, { label: `Available ${tot.available} u. = sellable-stock KPI; in transit (${tot.inTransit}) and receiving (${tot.receiving}) are not added`, _explain: 'ok' }];
    main = ddTable(COLS(first), out, { total: tot, flag: (r) => r.flags?.length, onRow: (r) => r._route });
    const gaps = rows.filter((r) => 'valueCostNet' in r && r.valueCostNet == null);
    if (gaps.length) side.push(card('Valuation gap', `<ul class="mx-list">${gaps.map((r) => `<li>${esc(`${r.sku} · ${fmt.store(r.store)}: ${r.onHand} u. counted in units; not valued at cost — no cost in ERP`)}</li>`).join('')}</ul>`));
    if (nextKey === 'doc') {
      const r = rows[0]; const docs = [];
      if (r.reserved > 0) docs.push(`Reserve: ${r.reserved} u. since ${day(r.reservedSince)} (${daysBetween(r.reservedSince, AS_OF.snapshot)} days) · client reserve; the client profile is not shown in Deep Dive`);
      if (r.inTransit > 0) docs.push(`In transit: ${r.inTransit} u. — not in Available`);
      if (r.receiving > 0) docs.push(`Receiving: ${r.receiving} u. — available only once receiving closes`);
      for (const s of shipments.filter((x) => x.store === r.store)) for (const l of s.lines) if (l.sku === r.sku) docs.push(`Receiving ${s.id} (order ${s.order}, ${dt(s.arrivedAt)}): expected ${l.expected}, accepted ${l.counted}${s.discrepancyAct && l.counted !== l.expected ? `, act ${s.discrepancyAct}` : ''}`);
      side.push(card('Movement documents', docs.length ? `<ul class="mx-list">${docs.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : noOps('No movements on this SKU in the period')));
    }
  }
  const stuck = rows.filter((r) => r.reserved > 0 && r.reservedSince && daysBetween(r.reservedSince, AS_OF.snapshot) > 7);
  const openRecv = rows.filter((r) => r.receiving > 0);
  const atlas = atlasBox(stuck.length || openRecv.length ? `<ul class="mx-list">
    ${stuck.map((r) => `<li class="mx-row"><span>Stale reserve: <b>${esc(`${r.name} ${r.size}`)}</b>, ${esc(`${fmt.store(r.store)} — since ${day(r.reservedSince)}, ${daysBetween(r.reservedSince, AS_OF.snapshot)} days`)}</span>${link(q('/dd/stock', { store: r.store, category: r.category, style: r.style, sku: r.sku }), 'SKU')}</li>`).join('')}
    ${openRecv.map((r) => `<li>Open receiving blocks sales: <b>${esc(`${r.name} ${r.size}`)}</b>, ${r.receiving} u.</li>`).join('')}</ul>
    <p class="mx-muted" style="margin-top:8px">Option: contact the client to release or extend the reserve (store manager decides).</p>` : noOps('No stale reserves or open receiving in this slice'));
  const scan = info.all.find((s) => s.id === 'scan');
  const lag = scan && new Date(scan.freshness) < new Date(AS_OF.snapshot) ? tag(`Warehouse / scanner behind snapshot: data as of ${dt(scan.freshness)}`, 'warn') : '';
  const hist = historyPane([...rows.filter((r) => r.reservedSince).map((r) => ({ at: r.reservedSince, text: `Reserve on ${r.sku} created (${fmt.store(r.store)})` })),
    ...shipments.filter((s) => s.arrivedAt && rows.some((r) => r.store === s.store && s.lines.some((l) => l.sku === r.sku))).map((s) => ({ at: s.arrivedAt, text: `Receiving ${s.id}` }))]);
  const calc = `On hand = physically counted. Available = accepted and free to sell. Reserved, in transit and receiving are separate columns, never added to Available.${can(role, 'stockValue') ? ' Valuation at cost excl. VAT and at retail incl. VAT, kept apart; SKUs without cost are shown in units with a valuation-gap row.' : ''} Snapshot ${dt(AS_OF.snapshot)}.`;
  const html = deepDive({ role, title: 'Stock', question: 'Which SKUs make up the stock, what is actually available to sell, and where does receiving need reconciling?',
    levels, source: info.name, recon: info.recon, filters: filtersOf(p, { brand: ['Brand', fmt.brand], store: ['Store', fmt.store], category: ['Category'], style: ['Style'], sku: ['SKU'] }),
    sources: sourcesPane(info), calc, history: hist, body: layout({ warn: lag, title: `By ${first.toLowerCase()} · units`, main, side: [atlas, ...side] }) });
  return { html, bind(root) { bindTabs(root); bindRows(root); } };
}

/* ================================================================= 3. Open-to-Buy */
const STRENGTH = { confirmed: 'confirmed', ordered: 'ordered', received: 'received', cancelled: 'cancelled', proposed: 'proposed (draft)' };

function ddOtb({ role, params }) {
  const otb = read(role, 'otb'); const orders = read(role, 'orders'); const styles = read(role, 'styles');
  const p = { season: otb.season, ...params };
  const knownOrder = orders.find((o) => o.id === p.order);
  if (p.order && !p.brand) p.brand = knownOrder?.brand;
  const carry = (extra) => q('/dd/otb', { season: p.season, brand: p.brand, order: p.order, line: p.line, ...extra });
  const levels = [{ label: `Season ${p.season}`, route: q('/dd/otb', { season: p.season }) }];
  if (p.brand) levels.push({ label: fmt.brand(p.brand), route: carry({ order: null, line: null }) });
  if (p.order) levels.push({ label: `Order ${p.order}`, route: carry({ line: null }) });
  if (p.line) levels.push({ label: `Line ${p.line}`, route: carry({}) });
  const sname = (id) => styles.find((s) => s.id === id)?.name ?? id;
  const brandRow = (b) => ({ label: fmt.brand(b.brand), limit: b.limit, ordered: b.ordered, confirmed: b.confirmed, received: b.received, free: b.limit - b.ordered, cancelled: b.cancelled, proposed: b.proposed, _route: carry({ brand: b.brand }) });
  const COLS = (first) => [
    { key: 'label', label: first, fmt: label },
    { key: 'limit', label: 'Limit', num: true, fmt: money },
    { key: 'ordered', label: 'Used (ordered)', num: true, fmt: money },
    { key: 'confirmed', label: '· confirmed', num: true, fmt: money },
    { key: 'received', label: '· received', num: true, fmt: money },
    { key: 'free', label: 'Open to buy', num: true, fmt: (v) => (v === undefined ? '' : v == null ? '—' : v < 0 ? `<span class="mx-tag mx-bad">${eurS(v)}</span>` : fmt.eur(v)) },
    { key: 'cancelled', label: 'Cancelled', num: true, fmt: money },
    { key: 'proposed', label: 'Proposed', num: true, fmt: money },
  ];
  let main; let atlasHtml; let title; let head = '';
  const cb219 = orders.find((o) => o.lines.some((l) => l.duplicate));
  const dup = cb219?.lines.find((l) => l.duplicate);
  if (!p.brand) {
    title = 'By brand · cost excl. VAT';
    const rs = otb.brands.map(brandRow);
    const tot = { label: `Total season ${otb.season}`, limit: otb.approvedLimit, ordered: sum(rs, 'ordered'), confirmed: sum(rs, 'confirmed'), received: sum(rs, 'received'), free: otb.approvedLimit - sum(rs, 'ordered'), cancelled: sum(rs, 'cancelled'), proposed: sum(rs, 'proposed') };
    const delta = otb.approvedLimit - sum(rs, 'limit');
    rs.push({ label: `Season reserve, unallocated · approved by ${fmt.person(otb.approvedBy)}`, limit: delta, free: delta, _explain: 'diff' });
    main = ddTable(COLS('Brand'), rs, { total: tot, flag: (r) => r._explain || r.free < 0, onRow: (r) => r._route })
      + '<p class="mx-muted" style="margin-top:10px">Confirmed and received are part of used; cancelled and proposed (drafts) sit outside it.</p>';
    atlasHtml = rs.filter((r) => !r._explain && r.free < 0).map((r) => `<p><b>${esc(r.label)}</b> is ${fmt.eur(-r.free)} over its limit — see the order lines.</p><div class="mx-actions">${link(r._route, 'Open brand', 'mx-btn mx-primary')}</div>`).join('') || noOps('No limit overruns');
  } else if (!p.order) {
    title = 'Orders · cost excl. VAT';
    const b = otb.brands.find((x) => x.brand === p.brand);
    const os = orders.filter((o) => o.brand === p.brand);
    const ors = os.map((o) => { const amt = o.lines.reduce((a, l) => a + l.units * l.cost, 0); return { label: o.id, strength: STRENGTH[o.status] ?? o.status, lines: o.lines.length, units: o.lines.reduce((a, l) => a + l.units, 0), amount: amt, _route: carry({ order: o.id }) }; });
    const detailed = sum(ors, 'amount');
    if (b) ors.push({ label: 'Undetailed commitment: ordered for the brand without a line split in the data', amount: b.ordered - detailed, _explain: 'diff' });
    head = `<div class="mx-kpis" style="margin-bottom:14px">${b ? [kpi('Brand limit', fmt.eur(b.limit)), kpi('Ordered (used)', fmt.eur(b.ordered)), kpi('Open to buy', eurS(b.limit - b.ordered), b.limit - b.ordered < 0 ? 'over limit' : ''), kpi('Cancelled', fmt.eur(b.cancelled), 'outside used'), kpi('Proposed', fmt.eur(b.proposed), 'drafts, outside used')].join('') : noSource('brand limit', 'Buying / OTB')}</div>`;
    main = ddTable([{ key: 'label', label: 'Order', fmt: label }, { key: 'strength', label: 'Commitment', fmt: txt }, { key: 'lines', label: 'Lines', num: true, fmt: num }, { key: 'units', label: 'Units', num: true, fmt: num }, { key: 'amount', label: 'Amount', num: true, fmt: money }],
      ors, { total: b ? { label: 'Total = brand “Ordered”', amount: b.ordered } : undefined, flag: explainFlag, onRow: (r) => r._route });
    atlasHtml = dup && cb219.brand === p.brand ? `<p>Line <b>${esc(dup.no)}</b> of order ${esc(cb219.id)} (${esc(sname(dup.style))} ×${dup.units}) duplicates another line of the same style: cutting it returns <b>${fmt.eur(dup.units * dup.cost)}</b> with minimal damage to the assortment.</p><div class="mx-actions">${link(carry({ order: cb219.id, line: dup.no }), 'Show line', 'mx-btn mx-primary')}</div>` : noOps('No lines identified for cutting');
  } else if (!knownOrder) {
    title = `Order ${p.order}`;
    main = `${noSource(`lines of order ${p.order}`, 'Buying / OTB')}<p style="margin-top:8px">${tag('Undetailed commitment', 'warn')} <span class="mx-muted">The order counts in brand commitments without a line split.</span></p>`;
    atlasHtml = noOps('Without order lines Atlas proposes no cuts');
  } else {
    title = p.line ? `Order ${knownOrder.id} · line ${p.line}` : `Order ${knownOrder.id} · lines`;
    const b = otb.brands.find((x) => x.brand === knownOrder.brand);
    const ls = knownOrder.lines.filter((l) => !p.line || l.no === p.line).map((l) => ({ label: l.no, style: sname(l.style), sizes: l.sizes, units: l.units, unitCost: l.cost, amount: l.units * l.cost, retail: l.units * l.retail, strength: STRENGTH[knownOrder.status] ?? knownOrder.status, note: l.duplicate ? `Duplicate: ${l.note}` : l.secondary ? 'secondary line' : '—', _dup: l.duplicate, _route: carry({ line: l.no }) }));
    const tot = { label: p.line ? `Line ${p.line}` : `Total order ${knownOrder.id}`, units: sum(ls, 'units'), amount: sum(ls, 'amount'), retail: sum(ls, 'retail') };
    const out = [...ls, { label: p.line ? `Line ${p.line} is part of order ${knownOrder.id}, counted in brand “Ordered”` : `Order total = sum of its lines`, _explain: 'ok' }];
    main = ddTable([{ key: 'label', label: 'Line', fmt: label }, { key: 'style', label: 'Style', fmt: txt }, { key: 'sizes', label: 'Sizes', fmt: txt }, { key: 'units', label: 'Units', num: true, fmt: num },
      { key: 'unitCost', label: 'Unit cost', num: true, fmt: money }, { key: 'amount', label: 'Amount, cost', num: true, fmt: money },
      { key: 'retail', label: 'Retail incl. VAT (ref.)', num: true, fmt: money }, { key: 'strength', label: 'Commitment', fmt: txt }, { key: 'note', label: 'Note', fmt: (v, r) => (r._dup ? tag('Duplicate', 'bad') + ` <span class="mx-muted">${esc(v.replace(/^Duplicate: /, ''))}</span>` : txt(v)) }],
      out, { total: tot, flag: (r) => r._dup, onRow: (r) => (p.line || r._explain ? null : r._route) });
    if (b) {
      const free = b.limit - b.ordered; const target = ls.find((l) => l._dup);
      head = `<div class="mx-kpis" style="margin-bottom:14px">${kpi('Brand open to buy now', eurS(free), free < 0 ? 'over limit' : '')}
        ${target ? kpi(`If line ${target.label} is cut`, eurS(free + target.amount), free + target.amount < 0 ? 'still over limit' : 'within limit') : ''}</div>`;
    }
    const d = ls.find((l) => l._dup);
    atlasHtml = d ? `<p>The exact overrun line: <b>${esc(d.label)}</b> — ${esc(d.style)} ×${d.units}, <b>${fmt.eur(d.amount)}</b> excl. VAT. The Buyer prepares the cut; the Owner approves it in Decision Room.</p><div class="mx-actions">${link('/decisions', 'Decision Room', 'mx-btn mx-primary')}</div>` : noOps('Atlas does not flag this line as a cut candidate');
  }
  const info = { all: read(role, 'sources').filter((s) => sourceIds(role, ['erp']).includes(s.id)), name: 'Supplier orders + OTB plan (Buying)', recon: 'reconciled to orders; EUR, no FX delta' };
  const calc = 'Used = ordered. Confirmed and received are subsets of ordered, never added to it. Cancelled and proposed (drafts) are shown apart and are not in used. Open to buy = limit − ordered. Amounts at cost excl. VAT, EUR.';
  const html = deepDive({ role, title: 'Open-to-Buy', question: 'Why is the remaining budget what it is, and which order lines would change it?',
    levels, source: info.name, recon: info.recon, filters: { ...filtersOf(p, { brand: ['Brand', fmt.brand], order: ['Order'], line: ['Line'] }), Currency: 'EUR' },
    sources: sourcesPane(info, `<p class="mx-muted">Orders and OTB plan: ${tag('[Project] not connected', 'proj')} · limit approved by ${esc(fmt.person(otb.approvedBy))}.</p>`), calc,
    history: historyPane([{ at: AS_OF.snapshot, text: `OTB snapshot ${otb.season} (${AS_OF.week})` }]),
    body: `${head}${layout({ title, main, side: [atlasBox(atlasHtml)] })}` });
  return { html, bind(root) { bindTabs(root); bindRows(root); } };
}

/* ================================================================= 4. Supplier Invoices */
const INV_STATUS = { disputed: ['Disputed', 'bad'], matched: ['Matched', 'good'], unlinked: ['Unlinked', 'warn'] };
const NO_LINES = 'No line detail — reconciliation not possible';
const noLines = () => `<span class="mx-state mx-nosrc">${esc(NO_LINES)} · <a href="#/connect">Supplier Invoices</a></span>`;

function ddInvoices({ role, params }) {
  const invoices = read(role, 'invoices');
  const p = { ...params };
  const inv = invoices.find((i) => i.id === p.invoice);
  if (p.invoice && !p.supplier && inv) p.supplier = inv.supplier;
  const buyerView = role === 'buyer' || (invoices.length > 0 && !('net' in invoices[0]));
  const bankLines = can(role, 'bankBalance') ? read(role, 'bankLines') : [];
  const orders = read(role, 'orders');
  const shipments = read(role, 'shipments');
  const carry = (extra) => q('/dd/invoices', { supplier: p.supplier, invoice: p.invoice, line: p.line, ...extra });
  const levels = [{ label: 'All', route: '/dd/invoices' }];
  if (p.supplier) levels.push({ label: fmt.brand(p.supplier), route: carry({ invoice: null, line: null }) });
  if (p.invoice) levels.push({ label: `Invoice ${p.invoice}`, route: carry({ line: null }) });
  if (p.line) levels.push({ label: `Line ${p.line}`, route: carry({}) });
  const linkStatus = (i) => (i.order == null ? tag('No link to receiving established', 'warn') : i.status === 'disputed' ? tag('Order + receiving · mismatch', 'bad') : i.noLines ? tag('Order linked · lines not detailed', 'warn') : tag('Order + receiving linked', 'good'));
  const qtyDiff = (i) => (i.lines ?? []).reduce((a, l) => a + (l.billed - (l.received ?? l.billed)), 0);
  let main; let title; let atlasHtml = ''; const side = [];
  const scope = invoices.filter((i) => !p.supplier || i.supplier === p.supplier);

  if (!p.supplier) {
    title = buyerView ? 'Disputes by supplier' : 'By supplier';
    const g = [...groupBy(invoices, (i) => i.supplier).entries()].map(([s, is]) => {
      const r = { label: fmt.brand(s), count: is.length, disputed: is.filter((i) => i.status === 'disputed').length, unlinked: is.filter((i) => i.status === 'unlinked').length, qty: is.reduce((a, i) => a + qtyDiff(i), 0), _route: carry({ supplier: s }) };
      if (!buyerView) { r.net = sum(is, 'net'); r.vat = sum(is, 'vat'); r.diff = sum(is, 'diff'); }
      return r;
    });
    const tot = { label: 'Total', count: invoices.length, disputed: sum(g, 'disputed'), unlinked: sum(g, 'unlinked'), qty: sum(g, 'qty') };
    if (!buyerView) { tot.net = sum(invoices, 'net'); tot.vat = sum(invoices, 'vat'); tot.diff = sum(invoices, 'diff'); }
    const conv = buyerView ? { label: `Total = ${invoices.length} disputes visible to Buying`, _explain: 'ok' } : { label: `Total ${fmt.eur(tot.net)} excl. VAT = “Payables” KPI in Finance & Reports`, _explain: 'ok' };
    main = g.length ? ddTable([{ key: 'label', label: 'Supplier', fmt: label }, { key: 'count', label: buyerView ? 'Disputes' : 'Invoices', num: true, fmt: num }, { key: 'net', label: 'Excl. VAT', num: true, fmt: money },
      { key: 'vat', label: 'VAT (separate)', num: true, fmt: money }, { key: 'diff', label: 'Abs. difference', num: true, fmt: money },
      { key: 'qty', label: 'Diff., units', num: true, fmt: num }, { key: 'disputed', label: 'Disputed', num: true, fmt: num }, { key: 'unlinked', label: 'Unlinked', num: true, fmt: num }],
    [...g, conv], { total: tot, onRow: (r) => r._route })
      : noOps(buyerView ? 'No quantity or price disputes on your brands' : 'No invoices recorded for the period');
  } else if (!p.invoice) {
    title = `${fmt.brand(p.supplier)} · invoices`;
    const rs = scope.map((i) => {
      const r = { label: i.id, order: i.order, reason: i.reason ?? '—', owner: fmt.person(i.owner), status: i.status, qty: qtyDiff(i), _route: carry({ invoice: i.id }), _i: i };
      if (!buyerView) { r.net = i.net; r.vat = i.vat; r.due = i.due; r.paid = null; r.diff = i.diff; }
      return r;
    });
    const out = rs.length && !buyerView ? [...rs, { label: `Total = ${fmt.brand(p.supplier)} row at the All level`, _explain: 'ok' }] : rs;
    main = rs.length ? ddTable([{ key: 'label', label: 'Invoice', fmt: label }, { key: 'order', label: 'Order', fmt: (v, r) => (v ? esc(v) : r._i ? '<span class="mx-state">no link</span>' : '') },
      { key: 'net', label: 'Excl. VAT', num: true, fmt: money }, { key: 'vat', label: 'VAT (separate)', num: true, fmt: money },
      { key: 'due', label: 'Due date', fmt: (v, r) => (r._i ? esc(day(v)) : '') },
      { key: 'paid', label: 'Payment fact', fmt: (v, r) => { if (!r._i) return ''; const c = bankLines.find((l) => l.match === r.label); return c ? `${tag(`candidate ${c.id}`, 'info')} <span class="mx-muted">unconfirmed</span>` : '<span class="mx-state">not recorded</span>'; } },
      { key: 'diff', label: 'Abs. difference', num: true, fmt: (v, r) => (v == null && r._i ? '<span class="mx-state">not calculated</span>' : money(v)) },
      { key: 'qty', label: 'Diff., units', num: true, fmt: num }, { key: 'reason', label: 'Reason', fmt: txt }, { key: 'owner', label: 'Owner', fmt: txt },
      { key: 'status', label: 'Status · link', fmt: (v, r) => (r._i ? `${tag(...INV_STATUS[v])} ${linkStatus(r._i)}` : '') }],
    out, { total: buyerView ? undefined : { label: 'Total', net: sum(rs, 'net'), vat: sum(rs, 'vat'), diff: sum(rs, 'diff') }, flag: (r) => r._i && r.status !== 'matched', onRow: (r) => (r._explain ? null : r._route) })
      : noOps(buyerView ? 'No disputes with this supplier' : 'No invoices from this supplier in the period');
  } else if (!inv) {
    title = `Invoice ${p.invoice}`;
    main = noSource(`invoice ${p.invoice}`, 'Supplier Invoices');
  } else {
    title = p.line ? `Invoice ${inv.id} · line ${p.line}` : `Invoice ${inv.id} · lines`;
    const head = `<div class="mx-kpis" style="margin-bottom:12px">${!buyerView ? `${kpi('Invoice · excl. VAT', fmt.eur(inv.net))}${kpi('VAT (separate)', fmt.eur(inv.vat))}${kpi('Due date', esc(day(inv.due)), 'not a payment fact')}${kpi('Abs. difference', inv.diff == null ? '<span class="mx-state">not calculated</span>' : fmt.eur(inv.diff))}` : ''}
      ${kpi('Status', tag(...INV_STATUS[inv.status]))}${kpi('Owner', esc(fmt.person(inv.owner)))}</div><p>${linkStatus(inv)} <span class="mx-muted">${inv.reason ? esc(inv.reason) : ''}</span></p>`;
    if (inv.order == null) main = `${head}${inv.lines.length ? '' : `<p>${noLines()}</p>`}`;
    else if (inv.noLines || !inv.lines.length) main = `${head}<p>${noLines()}</p>`;
    else {
      const ls = inv.lines.filter((l) => !p.line || l.no === p.line).map((l) => {
        const r = { label: l.no, style: l.style, billed: l.billed, received: l.received ?? null, dq: l.billed - (l.received ?? l.billed), act: l.act ?? '—', _route: carry({ line: l.no }) };
        if (!buyerView) { r.unitNet = l.unitNet; r.amount = l.billed * l.unitNet; r.diffAmt = (l.billed - (l.received ?? l.billed)) * l.unitNet; }
        return r;
      });
      const out = [...ls];
      if (!buyerView && !p.line) {
        const linesNet = sum(ls, 'amount');
        out.push(linesNet !== inv.net
          ? { label: `Lines cover ${fmt.eur(linesNet)} of ${fmt.eur(inv.net)}; ${fmt.eur(inv.net - linesNet)} is invoice items without an itemised breakdown`, amount: inv.net - linesNet, _explain: 'diff' }
          : { label: 'Total of lines = invoice amount excl. VAT', _explain: 'ok' });
      } else if (p.line) out.push({ label: `Line ${p.line} of ${inv.id}; the invoice level reconciles all lines to the invoice amount`, _explain: 'ok' });
      main = head + ddTable([{ key: 'label', label: 'Line', fmt: label }, { key: 'style', label: 'Item', fmt: txt }, { key: 'billed', label: 'Billed, u.', num: true, fmt: num },
        { key: 'received', label: 'Accepted, u.', num: true, fmt: num }, { key: 'dq', label: 'Diff., u.', num: true, fmt: (v) => (v === undefined ? '' : v ? `<b>${esc(v)}</b>` : esc(v)) },
        { key: 'unitNet', label: 'Unit, excl. VAT', num: true, fmt: money }, { key: 'amount', label: 'Amount, excl. VAT', num: true, fmt: money }, { key: 'diffAmt', label: 'Abs. difference', num: true, fmt: money },
        { key: 'act', label: 'Receiving act', fmt: txt }], out, { total: buyerView ? undefined : { label: 'Total of lines', amount: sum(ls, 'amount'), diffAmt: sum(ls, 'diffAmt') }, flag: (r) => r._explain === 'diff' || r.dq, onRow: (r) => (p.line || r._explain ? null : r._route) });
      if (p.line) {
        const l = inv.lines.find((x) => x.no === p.line);
        const st = l?.style.split(' ')[0]; const size = l?.style.match(/size (\S+)/)?.[1];
        const order = orders.find((o) => o.id === inv.order);
        const oline = order?.lines.find((x) => x.style === st);
        const ship = shipments.find((s) => s.order === inv.order);
        const sline = size ? ship?.lines.find((x) => x.sku === `${st}-${size}`) : null;
        side.push(card('Linked order line', oline ? `<p>${esc(`${order.id} · line ${oline.no}: ${oline.style}, sizes ${oline.sizes}, ${oline.units} u.`)}</p><div class="mx-actions">${link(q('/dd/otb', { brand: order.brand, order: order.id, line: oline.no }), 'Deep Dive: Open-to-Buy')}</div>` : '<span class="mx-state">No link to an order line established</span>'));
        side.push(card('Linked receiving line', sline ? `<p>${esc(`${ship.id} · ${sline.sku}: expected ${sline.expected}, accepted ${sline.counted}${ship.discrepancyAct ? `, act ${ship.discrepancyAct}` : ''}`)}</p>` : '<span class="mx-state">No link to receiving established</span>'));
        if (['finance', 'owner'].includes(role) && inv.status === 'disputed') main += `<div class="mx-actions">${btn('Hold invoice until credit note', 'data-hold', true)}<span class="mx-muted" data-hold-msg></span></div>`;
      }
    }
    const act = inv.lines.find((l) => l.act)?.act;
    atlasHtml = act ? `<p>Quantity mismatch: a unit was billed that was not accepted at receiving. Likely document to check: act <b>${esc(act)}</b> (not auto-linked).</p>` : inv.order == null ? '<p>No likely document found: Atlas never links an invoice to receiving automatically.</p>' : noOps('No price or quantity mismatches found');
  }
  if (!atlasHtml) atlasHtml = scope.filter((i) => i.status === 'disputed').map((i) => `<p><b>${esc(i.id)}</b>: ${esc(i.reason)}</p><div class="mx-actions">${link(q('/dd/invoices', { supplier: i.supplier, invoice: i.id, line: i.lines.find((l) => l.act)?.no }), 'Show line', 'mx-btn mx-primary')}</div>`).join('') || noOps('No mismatches found');
  const info = srcInfo(role, can(role, 'bankBalance') ? ['scan', 'erp', 'bank'] : ['scan', 'erp']);
  const calc = `${buyerView ? 'Buying sees only quantity and price disputes on its own brands, without amounts or payment details. ' : 'Amount excl. VAT and VAT kept separate; the due date is separate from the payment fact (a fact needs a confirmed bank line). '}Abs. difference = (billed − accepted) × unit price. A link to an order or receiving line is shown only if it is actually established.`;
  const html = deepDive({ role, title: 'Supplier Invoices', question: 'Where exactly do the order, receiving and supplier invoice diverge?',
    levels, source: `Supplier invoices + receiving${can(role, 'bankBalance') ? ' + bank' : ''}`, recon: info.recon,
    filters: { ...filtersOf(p, { supplier: ['Supplier', fmt.brand], invoice: ['Invoice'], line: ['Line'] }), Currency: 'EUR' },
    sources: sourcesPane(info, `<p class="mx-muted">Invoice register: ${tag('[Project] not connected', 'proj')}</p>`), calc,
    history: historyPane(inv ? [{ at: shipments.find((s) => s.order === inv.order)?.arrivedAt, text: `Receiving for order ${inv.order}` }, { at: AS_OF.snapshot, text: `Invoice status: ${INV_STATUS[inv.status][0]}` }].filter((h) => h.at) : []),
    body: layout({ title, main, side: [atlasBox(atlasHtml), ...side] }) });
  return {
    html,
    bind(root) {
      bindTabs(root); bindRows(root);
      root.querySelector('[data-hold]')?.addEventListener('click', (e) => { root.querySelector('[data-hold-msg]').textContent = `Mock: invoice ${p.invoice} held until credit note; it will not enter the payment pack. No real effect.`; e.currentTarget.disabled = true; });
    },
  };
}

/* ================================================================= 5. Brands */
function ddBrands({ role, params }) {
  const p = { ...params };
  if (p.style && !p.item) p.item = p.style; // links from Brand Performance carry the style as `style`
  delete p.style;
  const brands = read(role, 'brands');
  const sales = read(role, 'sales', p.store ? { store: p.store } : {});
  const stock = read(role, 'stock', p.store ? { store: p.store } : {});
  const styles = read(role, 'styles');
  // One fact per (style, store): union of sales and stock, so a store with stock but no sales still appears.
  const facts = new Map();
  const fkey = (style, store) => `${style}|${store}`;
  for (const s of sales) facts.set(fkey(s.style, s.store), { style: s.style, store: s.store, brand: s.brand, gender: s.gender, category: s.category, name: s.name, sale: s, stk: [] });
  for (const x of stock) {
    const k = fkey(x.style, x.store);
    if (!facts.has(k)) facts.set(k, { style: x.style, store: x.store, brand: x.brand, gender: x.gender, category: x.category, name: x.name, sale: null, stk: [] });
    facts.get(k).stk.push(x);
  }
  const all = [...facts.values()].filter((f) => (!p.brand || f.brand === p.brand) && (!p.gender || f.gender === p.gender) && (!p.category || f.category === p.category) && (!p.item || f.style === p.item) && (!p.store || f.store === p.store));
  const agg = (fs) => {
    const ss = fs.map((f) => f.sale).filter(Boolean);
    const o = { units: sum(ss, 'units'), net: sum(ss, 'net'), plan: sum(ss, 'planNet'), vat: sum(ss, 'vat'), onHand: fs.reduce((a, f) => a + sum(f.stk, 'onHand'), 0), available: fs.reduce((a, f) => a + sum(f.stk, 'available'), 0) };
    o.delta = o.net - o.plan;
    o.sellout = o.units + o.onHand ? Math.round((o.units / (o.units + o.onHand)) * 1000) / 10 : null;
    if (ss.some((s) => 'gp' in s)) { const wc = ss.filter((s) => s.gp != null); o.gp = wc.length ? sum(wc, 'gp') : null; const n = sum(wc, 'net'); o.gm = wc.length && n ? Math.round((o.gp / n) * 1000) / 10 : null; }
    o._none = !ss.length && !o.onHand;
    return o;
  };
  const carry = (extra) => q('/dd/brands', { brand: p.brand, gender: p.gender, category: p.category, item: p.item, store: p.store, ...extra });
  const levels = [{ label: 'All brands', route: q('/dd/brands', {}) }];
  if (p.brand) levels.push({ label: fmt.brand(p.brand), route: carry({ gender: null, category: null, item: null, store: null }) });
  if (p.gender) levels.push({ label: p.gender, route: carry({ category: null, item: null, store: null }) });
  if (p.category) levels.push({ label: p.category, route: carry({ item: null, store: null }) });
  if (p.item) levels.push({ label: `Style ${p.item}`, route: carry({ store: null }) });
  if (p.store && p.item) levels.push({ label: fmt.store(p.store), route: carry({}) });
  const nextKey = !p.brand ? 'brand' : !p.gender ? 'gender' : !p.category ? 'category' : !p.item ? 'item' : !p.store ? 'store' : 'final';
  const LABEL = { brand: ['Brand', (f) => fmt.brand(f.brand), (f) => f.brand], gender: ['Gender', (f) => f.gender, (f) => f.gender], category: ['Category', (f) => f.category, (f) => f.category],
    item: ['Style', (f) => f.name, (f) => f.style], store: ['Store', (f) => fmt.store(f.store), (f) => f.store], final: ['Store', (f) => fmt.store(f.store), (f) => f.store] };
  const [first, lab, key] = LABEL[nextKey];
  const tot = { label: 'Total', ...agg(all) }; delete tot._none;
  let groups = [...groupBy(all, key).entries()].map(([k, fs]) => ({ label: lab(fs[0]), ...agg(fs), _route: nextKey === 'final' ? null : carry({ [nextKey]: k }), _fs: fs }));
  if (nextKey === 'brand') for (const b of brands) if (!groups.some((g) => g.label === b.name)) groups.push({ label: b.name, _none: true, _route: null });
  groups = groups.map((g) => ({ ...g, contrib: g._none || !tot.units ? null : Math.round(((g.units ?? 0) / tot.units) * 1000) / 10 }));
  const dash = (f) => (v, r) => (r._none ? '—' : f(v, r));
  const COLS = [
    { key: 'label', label: first, fmt: (v, r) => (r._none ? `${esc(v)} · <span class="mx-state">No sales / No receipts</span>` : `<span style="white-space:nowrap">${label(v, r)}</span>`) },
    { key: 'units', label: 'Sold', num: true, fmt: dash((v) => (v === undefined ? '' : v === 0 ? '<span class="mx-state">No sales</span>' : esc(v))) },
    { key: 'contrib', label: 'Share %', num: true, fmt: pct },
    { key: 'sellout', label: 'Sell-out %', num: true, fmt: pct },
    { key: 'net', label: `Actual ${AS_OF.week}`, num: true, fmt: dash(money) },
    { key: 'plan', label: `Plan ${AS_OF.week}`, num: true, fmt: dash(money) },
    { key: 'delta', label: 'vs plan', num: true, fmt: dash((v) => (v === undefined ? '' : v < 0 ? `<span class="mx-tag mx-bad">${eurS(v)}</span>` : fmt.eur(v))) },
    { key: 'vat', label: 'VAT (separate)', num: true, fmt: dash(money) },
    { key: 'gp', label: 'Gross profit', num: true, fmt: dash(money) },
    { key: 'gm', label: 'GM %', num: true, fmt: pct },
    { key: 'onHand', label: 'On hand', num: true, fmt: dash((v) => (v === undefined ? '' : v === 0 ? '<span class="mx-state">No stock</span>' : esc(v))) },
    { key: 'available', label: 'Available', num: true, fmt: dash(num) },
  ];
  const conv = { label: 'Total recomputed from items (sums, not averages) = level KPI', _explain: 'ok' };
  let main = all.length || nextKey === 'brand' ? ddTable(COLS, [...groups, conv], { total: tot, flag: (r) => r.delta < 0, onRow: (r) => r._route }) : noOps('No sales / No receipts in this slice');
  if (p.item) {
    const st = styles.find((s) => s.id === p.item);
    const storesHere = [...new Set(all.map((f) => f.store))];
    main += `<div class="mx-actions">${storesHere.map((s) => link(q('/dd/stock', { store: s, category: st?.category, style: p.item }), `Sizes · ${fmt.store(s)} → Deep Dive: Stock`)).join('')}</div>`;
  }
  // Atlas: at item/store level explain the driver when more than one store is in scope (never for a single-store role).
  let atlasHtml = noOps('No lag driver isolated at this level');
  const byStore = p.item ? [...groupBy([...facts.values()].filter((f) => f.style === p.item), (f) => f.store).entries()].map(([s, fs]) => ({ store: s, ...agg(fs) })) : [];
  if (byStore.length > 1) {
    const stuck = byStore.reduce((a, b) => (b.onHand > a.onHand ? b : a));
    const short = byStore.reduce((a, b) => (b.units > a.units ? b : a));
    if (stuck.store !== short.store) atlasHtml = `<p>Store imbalance: <b>${esc(fmt.store(short.store))}</b> sold ${short.units} u., ${short.onHand} on hand; <b>${esc(fmt.store(stuck.store))}</b> sold ${stuck.units}, ${stuck.onHand} on hand.</p>
      <ul class="mx-list"><li>Transfer to ${esc(fmt.store(short.store))} <span class="mx-muted">— assumes the sales pace holds</span></li><li>Reorder <span class="mx-muted">— assumes the supplier confirms a date</span></li><li>Do nothing <span class="mx-muted">— assumes ${esc(fmt.store(stuck.store))} demand recovers before markdown</span></li></ul>`;
  }
  const info = srcInfo(role, ['pos', 'scan', 'erp']);
  const calc = `Totals are recomputed from items (sums, not averages). Sell-out is in units: sold / (sold + on hand); transit is not counted. Share = the row's sold units as a share of the level total. Net sales excl. VAT, VAT separate; actual and plan kept apart.${can(role, 'margin') ? ' Margin uses only rows with cost.' : ''}`;
  const html = deepDive({ role, title: 'Brands', question: 'What exactly pulls the brand down or up on sell-out and stock?',
    levels, source: info.name, recon: info.recon, filters: filtersOf(p, { brand: ['Brand', fmt.brand], gender: ['Gender'], category: ['Category'], item: ['Style'], store: ['Store', fmt.store] }),
    sources: sourcesPane(info, '<p class="mx-muted">Filters carry over from Brand Performance (company, season, brand, store, As-of week); the reference screen itself is unchanged.</p>'),
    calc, history: historyPane([{ at: AS_OF.snapshot, text: `Snapshot ${AS_OF.season} ${AS_OF.week}` }]),
    body: layout({ title: `By ${first.toLowerCase()} · net excl. VAT · sell-out in units`, main, side: [atlasBox(atlasHtml)] }) });
  return { html, bind(root) { bindTabs(root); bindRows(root); } };
}

export const routes = {
  '/dd/sales': ddSales,
  '/dd/stock': ddStock,
  '/dd/otb': ddOtb,
  '/dd/invoices': ddInvoices,
  '/dd/brands': ddBrands,
};
