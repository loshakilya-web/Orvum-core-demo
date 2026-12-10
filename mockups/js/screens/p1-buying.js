// [Project] / Mockup — Package 1: Buying & Merchandising (Buying Home, Open-to-Buy, Season Progress, Intelligent Markdown,
// Season Margin, Brand Network). Every role-sensitive figure is read through read(); nothing here pays, sends or changes a price.
// Money: integer euro cents. OTB and cost bases are purchase cost excl. VAT; sales are shown excl. VAT unless labelled otherwise.
import { AS_OF, BRANDS, STORES } from '../data.js';
import { read, can, fmt, routeAllowed, AccessDenied } from '../access.js';
import { approveMarkdown } from '../actions.js';
import { screen, card, kpi, table, tag, link, btn, noSource, noOps, noAccess, eur, eurNet, bindRows, statusLabel, esc } from '../ui.js';

// ---------------------------------------------------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------------------------------------------------
const SNAP_DAY = AS_OF.snapshot.slice(0, 10);
/** No source carries the date sales of the season started; pace needs one. Stated everywhere it is used, never hidden. */
const ASSUMED_WEEKS = 10;
const PACE_NOTE = `assumes ${ASSUMED_WEEKS} weeks of season sales (W37–${AS_OF.week}); the source does not send the season sales start date`;
const TRANSFER_WEEKS = 1; // assumption for the transfer scenario, labelled where used

const T = {
  fact: tag('Fact', 'good'), plan: tag('Plan'), fc: tag('Forecast', 'info'), est: tag('Estimate', 'warn'),
  draft: tag('Unapproved budget', 'warn'), prelim: tag('Preliminary result', 'warn'),
};
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dmy = (iso) => { if (!iso) return '—'; const [y, m, d] = iso.slice(0, 10).split('-'); return `${Number(d)} ${MON[Number(m) - 1]} ${y}`; };
const weeksUntil = (iso) => Math.round(((Date.parse(iso) - Date.parse(SNAP_DAY)) / 864e5 / 7) * 10) / 10;
const n1 = (x) => (x == null ? '—' : x.toLocaleString('en-GB', { maximumFractionDigits: 1 }));
const sum = (arr, f) => arr.reduce((a, x) => a + (f(x) ?? 0), 0);
const pctOf = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : null);
const brandRec = (id) => BRANDS.find((b) => b.id === id);
const storeName = (id) => STORES.find((s) => s.id === id)?.name ?? id;
const linkIf = (role, route, text, cls) => (routeAllowed(role, route.split('?')[0]) ? link(route, text, cls) : '');
const asOfNote = `<span class="mx-muted">As of ${dmy(AS_OF.snapshot)}, ${AS_OF.snapshot.slice(11, 16)} · ${AS_OF.season} · ${AS_OF.week}</span>`;
const costBase = '<span class="mx-muted">at cost, excl. VAT</span>';
/** Optional context only (never the screen's main data): a refused read becomes a "No access" state, not a number. */
const tryRead = (role, kind, params) => { try { return { ok: true, v: read(role, kind, params) }; } catch (e) { if (e instanceof AccessDenied) return { ok: false, e }; throw e; } };

const TONE = { accent: 'var(--mx-accent)', bad: 'var(--mx-neg)', info: 'var(--mx-info)', good: 'var(--mx-pos)', warn: 'var(--mx-warn)', dim: 'rgba(255,255,255,.28)' };
/** A thin meter (value of max) in the status colour; the shared bar() is accent-only. */
function meter(value, max, kind = 'info') {
  const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  return `<div class="mx-bar" style="height:6px" aria-hidden="true"><i style="width:${pct}%;background:${TONE[kind] ?? TONE.info}"></i></div>`;
}
const units = (n) => `${n} unit${n === 1 ? '' : 's'}`;
const eurS = (c) => (c == null ? eur(c) : c < 0 ? `−${fmt.eur(-c)}` : fmt.eur(c));
const STAGE = { expected: 'Expected', shipped: 'Shipped', in_transit: 'In transit', received: 'Physically received', discrepancy: 'Discrepancy', available: 'Available to sell' };
const INV = { disputed: 'Disputed', matched: 'Matched', unlinked: 'Not linked to receiving' };
const grid = (inner, cls = 'mx-g2') => `<div class="mx-grid ${cls}">${inner}</div>`;
const gap = '<div style="height:14px"></div>';
const crumbs = (...parts) => `${parts.map((p, i) => (i < parts.length - 1 ? p : `<b>${p}</b>`)).join('<span>→</span>')}${asOfNote}`;
const kv = (k, v, strong = false) => `<div class="mx-row" style="padding:3px 0"><span class="mx-muted">${k}</span>${strong ? `<b>${v}</b>` : `<span>${v}</span>`}</div>`;

/** Aggregate rows of read('sales'). Cost-derived fields appear only if read() delivered them for this role. */
function aggSales(rows) {
  const out = { units: sum(rows, (r) => r.units), grossNet: sum(rows, (r) => r.grossNet), discountNet: sum(rows, (r) => r.discountNet),
    returnsNet: sum(rows, (r) => r.returnsNet), net: sum(rows, (r) => r.net), vat: sum(rows, (r) => r.vat), planNet: sum(rows, (r) => r.planNet) };
  out.ofPlan = pctOf(out.net, out.planNet);
  if (rows.some((r) => 'cogs' in r)) {
    const known = rows.filter((r) => r.cogs != null);
    out.missingCost = rows.length - known.length;
    out.cogs = known.length ? sum(known, (r) => r.cogs) : null;
    out.gp = known.length ? sum(known, (r) => r.gp) : null;
    out.gm = out.gp == null ? null : pctOf(out.gp, sum(known, (r) => r.net));
  }
  return out;
}
function groupBy(rows, keyFn) { const m = new Map(); for (const r of rows) { const k = keyFn(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return m; }

/** The over-limit case, found from data (not hard-coded): the brand whose orders exceed its OTB limit, its duplicated line. */
function otbCase(otb, orders, decisions) {
  const b = otb.brands.find((x) => x.ordered > x.limit || x.confirmed > x.limit);
  if (!b) return null;
  const order = orders.find((o) => o.brand === b.brand && o.lines.some((l) => l.duplicate)) ?? null;
  const dup = order?.lines.find((l) => l.duplicate) ?? null;
  const orig = dup ? order.lines.find((l) => l.style === dup.style && !l.duplicate) : null;
  const lineCost = dup ? dup.units * dup.cost : 0;
  const over = b.confirmed - b.limit;
  const afterCut = b.confirmed - lineCost - b.limit;
  const dec = order ? decisions.find((d) => d.title.includes(order.id)) ?? null : null;
  return { b, order, dup, orig, lineCost, over, afterCut, dec };
}

/** Stock × sales nodes (style × store). Pace is an estimate under PACE_NOTE; returned units are netted out of sold units. */
function seasonNodes(role) {
  const sales = read(role, 'sales'); const stock = read(role, 'stock'); const styles = read(role, 'styles');
  const keys = new Set([...stock.map((x) => `${x.style}|${x.store}`), ...sales.map((x) => `${x.style}|${x.store}`)]);
  const out = [];
  for (const k of keys) {
    const [style, store] = k.split('|'); const st = styles.find((s) => s.id === style); const br = brandRec(st.brand);
    const s = sales.find((x) => x.style === style && x.store === store);
    const rows = stock.filter((x) => x.style === style && x.store === store);
    const returned = s ? Math.round(s.returnsInclVat / st.retail) : 0;
    const sold = s ? s.units - returned : 0;
    const pace = sold / ASSUMED_WEEKS;
    const avail = sum(rows, (x) => x.available); const onHand = sum(rows, (x) => x.onHand);
    const wl = weeksUntil(br.markdownFrom);
    const fcSold = Math.min(avail, Math.floor(pace * wl));
    const leftover = avail - fcSold;
    const cover = pace > 0 ? Math.round((avail / pace) * 10) / 10 : null;
    const risk = avail > 0 && leftover / avail >= 0.5 ? 'stuck' : (cover != null && cover < wl && sold > 0) ? 'short' : 'ok';
    out.push({ style, store, st, brand: st.brand, sold, returned, pace, avail, onHand, wl, fcSold, leftover, cover, risk,
      inTransit: sum(rows, (x) => x.inTransit), receiving: sum(rows, (x) => x.receiving), reserved: sum(rows, (x) => x.reserved),
      sizes: rows.map((x) => ({ size: x.size, available: x.available, inTransit: x.inTransit, receiving: x.receiving, reserved: x.reserved })) });
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------------
// /buying — Buying Home (Buyer, desktop-first)
// ---------------------------------------------------------------------------------------------------------------------
function buyingHome(ctx) {
  const { role, simple } = ctx;
  const otb = read(role, 'otb'); const orders = read(role, 'orders'); const sales = read(role, 'sales');
  const stock = read(role, 'stock'); const releases = read(role, 'releases'); const decisions = read(role, 'decisions');
  const c = otbCase(otb, orders, decisions);

  // 1. Priority order question
  let hero;
  if (!c) hero = card('Priority order question', noOps('No OTB overrun or duplicate order lines recorded'), { hero: true });
  else {
    const bn = fmt.brand(c.b.brand);
    const cause = c.dup
      ? `Line ${c.dup.no} of order ${c.order.id} duplicates line ${c.orig?.no ?? '—'} for ${esc(c.dup.style)} (${esc(c.dup.sizes)}): ${c.dup.units} × ${fmt.eur(c.dup.cost)} = <b>${fmt.eur(c.lineCost)}</b> ${costBase}.`
      : 'No duplicate line found; the overrun needs a line-by-line review.';
    const effect = c.dup
      ? (c.afterCut > 0
        ? `Cutting line ${c.dup.no} brings the overrun from ${fmt.eur(c.over)} down to <b>${fmt.eur(c.afterCut)}</b>. Close the rest by reallocating or cutting further (see scenarios).`
        : c.afterCut === 0 ? `Cutting line ${c.dup.no} brings the brand back to exactly its limit.` : `Cutting line ${c.dup.no} brings the brand back within its limit (headroom ${fmt.eur(-c.afterCut)}).`)
      : '';
    hero = card('Priority order question', `<div class="mx-grid mx-g2" style="margin:0">
      <div><p class="mx-big">${bn} is ${fmt.eur(c.over)} over its OTB limit</p>
        <p>${cause}</p><p>${effect}</p>
        <p class="mx-muted">Due <b>${c.dec ? dmy(c.dec.due) : '—'}</b>${c.dec ? ` · draft ${esc(c.dec.id)} (${esc(statusLabel[c.dec.status])}) · approver ${esc(fmt.person(c.dec.approver))}` : ''}. Atlas prepared the draft and does not approve it.</p></div>
      <div class="mx-kpis" style="align-content:start">
        ${kpi('Confirmed', eur(c.b.confirmed), 'Fact · at cost, excl. VAT')}
        ${kpi('Approved limit', eur(c.b.limit), bn)}
        ${kpi('Over limit', `<span style="color:var(--mx-neg)">${fmt.eur(c.over)}</span>`, 'Fact')}
        ${kpi('Duplicate line', eur(c.lineCost), c.dup ? `${c.order.id} · line ${c.dup.no}` : '—')}
      </div></div>
      <div class="mx-actions">
        ${c.order ? linkIf(role, `/dd/otb?order=${c.order.id}`, 'Check order lines', 'mx-btn mx-primary') : ''}
        ${link('/otb', 'Compare scenarios')}
        ${link('/decisions', can(role, 'approveDecisions') ? 'Open for approval' : 'Submit for approval')}
      </div>`, { hero: true, extra: tag('OTB overrun', 'bad') });
  }

  // 2. OTB and pace
  const ordered = sum(otb.brands, (b) => b.ordered); const confirmed = sum(otb.brands, (b) => b.confirmed);
  const received = sum(otb.brands, (b) => b.received); const proposed = sum(otb.brands, (b) => b.proposed);
  const brandLimits = sum(otb.brands, (b) => b.limit);
  const remaining = otb.approvedLimit - ordered; const brandFree = brandLimits - ordered;
  const openAtCost = ordered - received;
  const tot = aggSales(sales);
  const availUnits = sum(stock, (x) => x.available);
  const soldUnits = sum(seasonNodes(role), (n) => n.sold);
  const pace = soldUnits / ASSUMED_WEEKS;
  const coverWeeks = pace > 0 ? Math.round((availUnits / pace) * 10) / 10 : null;
  const otbCard = card(`OTB and pace · ${otb.season} · ${AS_OF.week}`, `
    <div class="mx-kpis">
      ${kpi('OTB limit', eur(otb.approvedLimit), `Approved by ${fmt.person(otb.approvedBy)}`)}
      ${kpi('Confirmed', eur(confirmed), `Fact · ${fmt.eur(ordered)} ordered`)}
      ${kpi('Proposed plan', proposed ? eur(proposed) : `${fmt.eur(0)}`, proposed ? 'Unapproved budget, not committed' : 'Unapproved budget: no drafts')}
      ${kpi('OTB remaining', eurS(remaining), `Brands ${eurS(brandFree)} + reserve ${fmt.eur(otb.reserve)}`)}
      ${kpi('Open orders', eur(openAtCost), 'Ordered − received')}
      ${kpi('Weeks of cover', coverWeeks == null ? '<span class="mx-state">Not enough history</span>' : n1(coverWeeks), `Estimate · ${availUnits} units / ${n1(pace)} per week`)}
      ${kpi('Sell-out vs plan', `${n1(tot.ofPlan)}%`, `${fmt.eur(tot.net)} of ${fmt.eur(tot.planNet)} excl. VAT`)}
    </div>
    <div class="mx-row" style="margin:14px 0 6px"><span class="mx-muted">Ordered against the approved limit</span><span class="mx-muted"><b style="color:var(--mx-text)">${fmt.eur(ordered)}</b> of ${fmt.eur(otb.approvedLimit)}</span></div>
    ${meter(ordered, otb.approvedLimit, ordered > otb.approvedLimit ? 'bad' : 'accent')}
    <p class="mx-muted" style="margin:10px 0 0">OTB figures at cost, excl. VAT. Full-price sales ${fmt.eur(tot.grossNet)} ≠ net sales ${fmt.eur(tot.net)} (both excl. VAT): discounts ${fmt.eur(tot.discountNet)} and returns ${fmt.eur(tot.returnsNet)} shown apart; VAT ${fmt.eur(tot.vat)} not included. Cover ${PACE_NOTE}.</p>`,
  { extra: `${T.fact} ${T.plan}` });

  // 3. Brand exceptions + collapsible comparison
  const exc = [];
  for (const b of otb.brands) {
    const bn = fmt.brand(b.brand);
    if (b.ordered > b.limit) exc.push({ sev: 3, brand: b.brand, text: `${bn}: ${fmt.eur(b.ordered)} ordered against a ${fmt.eur(b.limit)} limit, ${fmt.eur(b.ordered - b.limit)} over`, kind: 'bad', t: 'Over limit' });
    if (b.ordered > b.confirmed) exc.push({ sev: 2, brand: b.brand, text: `${bn}: ${fmt.eur(b.ordered - b.confirmed)} ordered but not confirmed by the brand`, kind: 'warn', t: 'Unconfirmed' });
  }
  for (const o of orders) for (const l of o.lines.filter((x) => x.duplicate)) exc.push({ sev: 3, brand: o.brand, text: `${o.id} line ${l.no}: ${l.note ?? 'duplicate line'}`, kind: 'bad', t: 'Duplicate line', route: `/dd/otb?order=${o.id}` });
  for (const [b, rows] of groupBy(sales, (r) => r.brand)) {
    const a = aggSales(rows);
    if (a.ofPlan != null && a.ofPlan < 90) exc.push({ sev: 1, brand: b, text: `${fmt.brand(b)}: net sales ${fmt.eur(a.net)} excl. VAT, ${n1(a.ofPlan)}% of plan`, kind: 'warn', t: 'Below plan', route: `/dd/brands?brand=${b}` });
    if (a.missingCost) exc.push({ sev: 1, brand: b, text: `${fmt.brand(b)}: ${a.missingCost} line${a.missingCost > 1 ? 's' : ''} with no cost, margin incomplete`, kind: 'warn', t: 'No cost', route: '/connect' });
  }
  exc.sort((a, b) => b.sev - a.sev);
  const excList = exc.length ? `<ul class="mx-list">${exc.map((e) => `<li class="mx-row"><span>${tag(e.t, e.kind)} ${esc(e.text)}</span>${e.route ? linkIf(role, e.route, 'Open', 'mx-btn') : ''}</li>`).join('')}</ul>` : noOps('No brand exceptions');

  const cmpRows = [...groupBy(sales, (r) => `${r.brand}|${r.category}|${r.gender}`)].map(([k, rows]) => {
    const [b, category, gender] = k.split('|'); return { brand: fmt.brand(b), brandId: b, category, gender, ...aggSales(rows) };
  }).sort((a, b) => (a.ofPlan ?? 0) - (b.ofPlan ?? 0));
  const cols = [
    { key: 'brand', label: 'Brand' }, { key: 'category', label: 'Category' }, { key: 'gender', label: 'Gender' },
    { key: 'grossNet', label: 'Full price', num: true, fmt: eur },
    { key: 'net', label: 'Net sales (fact)', num: true, fmt: eur },
    { key: 'planNet', label: 'Plan', num: true, fmt: eur },
    { key: 'ofPlan', label: '% of plan', num: true, fmt: (v) => fmt.pct(v) },
    { key: 'cogs', label: 'Cost', num: true, fmt: (v, r) => (v == null ? '<span class="mx-state">No cost</span>' : `${eur(v)}${r.missingCost ? ` ${tag('Partial', 'warn')}` : ''}`) },
    { key: 'gp', label: 'Gross profit', num: true, fmt: (v, r) => (v == null ? '<span class="mx-state">No cost</span>' : `${eur(v)}${r.missingCost ? ` ${tag('Partial', 'warn')}` : ''}`) },
    { key: 'gm', label: 'Margin', num: true, fmt: (v) => fmt.pct(v) },
  ];
  const cmp = `<details ${simple ? '' : 'open'}><summary style="cursor:pointer;margin:16px 0 8px" class="mx-muted">Brand × category × gender · ${cmpRows.length} rows · all amounts excl. VAT · “Partial” excludes lines with no cost</summary>
    ${table(cols, cmpRows, { total: { brand: 'Total', category: '', gender: '', ...tot }, flag: (r) => (r.ofPlan ?? 100) < 90 || r.missingCost, onRow: (r) => `/dd/brands?brand=${r.brandId}` })}
    <p class="mx-muted" style="margin:8px 0 0">Lagging rows first. A row opens Deep Dive: Brands.</p></details>`;
  const excCard = card('Brand and confirmation exceptions', `${excList}${cmp}`, { extra: tag(`${exc.length}`, exc.length ? 'warn' : '') });

  // 4. Delivery Release readiness (status and reason only — no bank balances live here)
  const groups = [['ready', 'Ready', 'good'], ['waiting_finance', 'Waiting for Finance', 'warn'], ['held', 'Held', 'bad']];
  const relCols = groups.map(([s, label, kind]) => {
    const items = releases.filter((r) => r.status === s).sort((a, b) => a.buyerPriority - b.buyerPriority);
    return `<div><div class="mx-row" style="margin-bottom:8px">${tag(label, kind)}<b>${items.length}</b></div>${items.length ? items.map((r) => `<p style="margin:0 0 6px">
      <b>${esc(r.id)}</b> · ${esc(fmt.brand(r.brand))}</p>
      <p class="mx-muted" style="margin:0 0 6px">Order ${esc(r.order)} · priority ${r.buyerPriority} · due ${dmy(r.due)} · ${fmt.eur(r.commitment)} at cost, excl. VAT</p>
      <p style="margin:0 0 6px">${esc(r.effect)}</p>${r.hold ? `<p style="margin:0;color:var(--mx-neg)">Held: ${esc(r.hold)}</p>` : ''}
      ${s === 'waiting_finance' ? '<p class="mx-muted" style="margin:0">Waiting for Finance to confirm payment readiness</p>' : ''}`).join('') : noOps('No batches in this status')}</div>`;
  }).join('');
  const relCard = card('Delivery Release readiness', `<div class="mx-status" style="grid-template-columns:repeat(3,minmax(0,1fr))">${relCols}</div>
    <p class="mx-muted" style="margin:10px 0 0">Status and reason only. Company bank balances and payment details are not loaded here (no access).</p>
    <div class="mx-actions">${linkIf(role, '/release', 'Open Delivery Release')}</div>`);

  // Simple: independent "Priorities" block (up to 3 + "Show all"); nothing is removed below.
  let prio = '';
  if (simple) {
    const items = [];
    if (c) items.push(`${tag('Order', 'bad')} ${esc(c.order?.id ?? fmt.brand(c.b.brand))}: cut line ${esc(c.dup?.no ?? '—')}, ${fmt.eur(c.lineCost)}; due ${c.dec ? dmy(c.dec.due) : '—'}`);
    items.push(`${tag('OTB')} ${eurS(remaining)} remaining (brands ${eurS(brandFree)}, reserve ${fmt.eur(otb.reserve)})`);
    for (const e of exc.filter((x) => x.sev >= 2 && !x.t.startsWith('Duplicate'))) items.push(`${tag(e.t, e.kind)} ${esc(e.text)}`);
    for (const r of releases.filter((x) => x.status !== 'ready')) items.push(`${tag(r.status === 'held' ? 'Held' : 'Waiting for Finance', r.status === 'held' ? 'bad' : 'warn')} ${esc(r.id)}: ${esc(r.hold ?? r.effect)}`);
    prio = card('Priorities', `<ol class="mx-list" data-prio>${items.map((t, i) => `<li ${i >= 3 ? 'hidden data-more' : ''}>${t}</li>`).join('')}</ol>
      ${items.length > 3 ? `<div class="mx-actions">${btn(`Show all (${items.length})`, 'data-showall')}</div>` : ''}`, { hero: true });
  }

  const html = screen({ eyebrow: 'Buying & Merchandising · Buying Home', title: 'Buying Home', question: 'Where do I change an order, what do I replenish and what do I not buy?',
    body: `${prio}${prio ? gap : ''}${hero}${gap}${otbCard}${gap}${excCard}${gap}${relCard}` });
  return { html, bind(root) {
    bindRows(root);
    root.querySelector('[data-showall]')?.addEventListener('click', (e) => { root.querySelectorAll('[data-more]').forEach((li) => { li.hidden = false; }); e.currentTarget.remove(); });
  } };
}

// ---------------------------------------------------------------------------------------------------------------------
// /otb — Buying / Open-to-Buy
// ---------------------------------------------------------------------------------------------------------------------
function openToBuy(ctx) {
  const { role } = ctx;
  const otb = read(role, 'otb'); const orders = read(role, 'orders'); const decisions = read(role, 'decisions');
  const sales = read(role, 'sales'); const stock = read(role, 'stock');
  const c = otbCase(otb, orders, decisions);

  // Season plan bars — statuses never summed into one another.
  const statuses = (b, limit, reserve, limitLabel = 'Approved limit') => [
    [limitLabel, limit, 'accent'], ['Ordered', b.ordered, b.ordered > limit ? 'bad' : 'info'], ['Confirmed', b.confirmed, b.confirmed > limit ? 'bad' : 'info'],
    ['Received', b.received, 'good'], ['Cancelled', b.cancelled, 'dim'], ['Proposed (draft)', b.proposed, 'warn'],
    ['Free to buy', limit - b.ordered, limit - b.ordered < 0 ? 'bad' : 'good'], ...(reserve != null ? [['Reserve (unallocated)', reserve, 'dim']] : []),
  ];
  const company = { ordered: sum(otb.brands, (b) => b.ordered), confirmed: sum(otb.brands, (b) => b.confirmed), received: sum(otb.brands, (b) => b.received),
    cancelled: sum(otb.brands, (b) => b.cancelled), proposed: sum(otb.brands, (b) => b.proposed) };
  const brandLimits = sum(otb.brands, (b) => b.limit);
  const barBlock = (title, b, limit, reserve, limitLabel) => `<div><h4 style="margin:0 0 10px">${esc(title)}</h4>${statuses(b, limit, reserve, limitLabel).map(([label, v, kind]) => `
    <div style="margin-bottom:9px"><div class="mx-row" style="margin-bottom:4px"><span class="mx-muted">${esc(label)}</span><b style="font-variant-numeric:tabular-nums">${v === 0 && label.startsWith('Proposed') ? `${fmt.eur(0)} <span class="mx-muted">no drafts</span>` : eurS(v)}</b></div>
    ${meter(Math.abs(v), Math.max(limit, b.ordered), kind)}</div>`).join('')}</div>`;
  const bars = card(`Season plan ${otb.season} · commitment status`, `${grid([
    barBlock('Company', company, brandLimits, otb.reserve, 'Approved brand limits'),
    ...otb.brands.map((b) => barBlock(fmt.brand(b.brand), b, b.limit)),
  ].join(''), '')}<p class="mx-muted" style="margin:0">At cost, excl. VAT, ${otb.currency}. Company limit ${fmt.eur(otb.approvedLimit)} = brand limits ${fmt.eur(brandLimits)} + reserve ${fmt.eur(otb.reserve)}. “Ordered” includes confirmed; received and cancelled are shown apart, never summed. ${T.draft} marks proposed amounts.</p>`, { extra: T.fact });

  // Brand table with the limit-breach flag
  const hist = noSource('past-season category history', 'Connect & Data Trust');
  const bRows = otb.brands.map((b) => ({ id: b.brand, brand: fmt.brand(b.brand), limit: b.limit, ordered: b.ordered, confirmed: b.confirmed, received: b.received,
    cancelled: b.cancelled, proposed: b.proposed, free: b.limit - b.ordered, unconfirmed: b.ordered - b.confirmed,
    flag: b.ordered > b.limit || b.confirmed > b.limit ? `${fmt.eur(Math.max(b.ordered, b.confirmed) - b.limit)} over` : null }));
  const bTable = card('Brands against their limit', `${table([
    { key: 'brand', label: 'Brand', fmt: (v) => `<span style="white-space:nowrap">${esc(v)}</span>` }, { key: 'limit', label: 'Limit', num: true, fmt: eur }, { key: 'ordered', label: 'Ordered', num: true, fmt: eur },
    { key: 'confirmed', label: 'Confirmed', num: true, fmt: eur }, { key: 'unconfirmed', label: 'Unconfirmed', num: true, fmt: eur },
    { key: 'received', label: 'Received', num: true, fmt: eur }, { key: 'cancelled', label: 'Cancelled', num: true, fmt: eur },
    { key: 'proposed', label: 'Proposed', num: true, fmt: eur }, { key: 'free', label: 'Free to buy', num: true, fmt: eurS },
    { key: 'flag', label: 'Flag', fmt: (v) => (v ? tag(v, 'bad') : tag('Within limit', 'good')) }, { key: 'hist', label: 'Category history', always: true, fmt: () => hist },
  ], bRows, { flag: (r) => !!r.flag, onRow: (r) => `/dd/otb?brand=${r.id}` })}
    <p class="mx-muted" style="margin:8px 0 0">At cost, excl. VAT. A row opens Deep Dive: Open-to-Buy (brand → order → line).</p>`);

  // Order lines of the case
  let linesCard = '';
  if (c?.order) {
    const lr = c.order.lines.map((l) => ({ ...l, total: l.units * l.cost, retailTotal: l.units * l.retail }));
    linesCard = card(`Order ${c.order.id} · lines`, `${table([
      { key: 'no', label: 'No.' }, { key: 'style', label: 'Style', fmt: (v) => `<span style="white-space:nowrap">${esc(v ?? '')}</span>` }, { key: 'sizes', label: 'Sizes', fmt: (v) => `<span style="white-space:nowrap">${esc(v ?? '')}</span>` }, { key: 'units', label: 'Units', num: true },
      { key: 'cost', label: 'Unit cost, excl. VAT', num: true, fmt: (v) => (v === undefined ? '' : eur(v)) }, { key: 'total', label: 'Cost total, excl. VAT', num: true, fmt: eur },
      { key: 'retailTotal', label: 'Retail, incl. VAT', num: true, fmt: eur }, { key: 'note', label: 'Note', fmt: (v, r) => (r.duplicate ? `${tag('Duplicate', 'bad')} <span class="mx-muted">${esc(v ?? '')}</span>` : esc(v ?? '')) },
    ], lr, { total: { no: 'Total', style: '', sizes: '', note: '', units: sum(lr, (l) => l.units), total: sum(lr, (l) => l.total), retailTotal: sum(lr, (l) => l.retailTotal) }, flag: (r) => r.duplicate, onRow: () => `/dd/otb?order=${c.order.id}` })}
      <p class="mx-muted" style="margin:8px 0 0">Cost base (excl. VAT) and retail base (incl. VAT) are separate columns and never summed.</p>`);
  }

  // Scenario panel: Accept / Cut / Reallocate / Keep the reserve
  let scen = '';
  if (c && c.dup) {
    const donor = otb.brands.filter((b) => b.brand !== c.b.brand && b.limit - b.ordered > 0).sort((a, b) => (b.limit - b.ordered) - (a.limit - a.ordered))[0];
    const donorFree = donor ? donor.limit - donor.ordered : 0;
    const gapLeft = Math.max(0, c.afterCut);
    // Slowest other line of the same order, by sold vs on-hand units (fact), for the "keep the reserve" option.
    const others = c.order.lines.filter((l) => !l.duplicate && l.style !== c.dup.style).map((l) => {
      const sold = sum(sales.filter((s) => s.style === l.style), (s) => s.units); const onHand = sum(stock.filter((x) => x.style === l.style), (x) => x.onHand);
      return { ...l, sold, onHand, st: sold + onHand ? sold / (sold + onHand) : 1 };
    }).sort((a, b) => a.st - b.st);
    const slow = others[0]; const slowUnits = slow && gapLeft ? Math.ceil(gapLeft / slow.cost) : 0;
    const rel = read(role, 'releases').filter((r) => r.brand === c.b.brand);
    const sched = rel.length ? rel.map((r) => `${esc(r.order)}: ${fmt.eur(r.commitment)} by ${dmy(r.due)} (${r.status === 'held' ? 'held' : r.status === 'waiting_finance' ? 'waiting for Finance' : 'ready'})`).join('; ') : noOps('No releases for this brand');
    const col = (id, title, lines, assume, verdict, kind) => `<div data-scen="${id}">
      <label class="mx-row" style="cursor:pointer;margin-bottom:8px"><b>${esc(title)}</b><input type="radio" name="otb-scen" value="${id}" aria-label="${esc(title)}"></label>
      <div class="mx-fact">${lines.map((l) => kv(l[0], l[1], true)).join('')}</div>
      <p class="mx-muted" style="margin:0 0 8px">Assumes ${assume}</p>${tag(verdict, kind)}</div>`;
    const cut = c.lineCost;
    scen = card(`Scenarios · bringing ${fmt.brand(c.b.brand)} back within its limit`, `<div class="mx-scen">
      ${col('accept', 'Accept', [['Confirmed after', fmt.eur(c.b.confirmed)], ['Brand limit', `${fmt.eur(c.b.limit)} → ${fmt.eur(c.b.confirmed)}`], ['Reserve after', fmt.eur(otb.reserve - c.over)], ['Commitments', `+0; line ${c.dup.no} stays`]],
        `the ${fmt.eur(c.over)} overrun is covered from the reserve; Owner approves the higher limit`, otb.reserve >= c.over ? 'Within reserve' : 'Reserve too small', otb.reserve >= c.over ? 'warn' : 'bad')}
      ${col('cut', 'Cut', [['Confirmed after', fmt.eur(c.b.confirmed - cut)], ['Brand limit', fmt.eur(c.b.limit)], [gapLeft ? 'Still over' : 'Headroom', fmt.eur(Math.abs(c.afterCut))], ['Commitments', `−${fmt.eur(cut)} (line ${c.dup.no})`]],
        `the brand accepts cancelling line ${c.dup.no} without a penalty (terms not confirmed)`, gapLeft ? `Still ${fmt.eur(gapLeft)} over` : 'Within limit', gapLeft ? 'warn' : 'good')}
      ${col('move', 'Reallocate', [['Confirmed after', fmt.eur(c.b.confirmed - cut)], ['Brand limit', `${fmt.eur(c.b.limit)} → ${fmt.eur(c.b.limit + gapLeft)}`], [donor ? `${fmt.brand(donor.brand)} free` : 'Donor', donor ? `${fmt.eur(donorFree)} → ${fmt.eur(donorFree - gapLeft)}` : '—'], ['Commitments', `−${fmt.eur(cut)}; +${fmt.eur(gapLeft)} moved`]],
        gapLeft ? `line ${c.dup.no} is cut and ${fmt.eur(gapLeft)} of ${donor ? fmt.brand(donor.brand) : '—'} free budget moves across; the donor still covers its open lines` : `line ${c.dup.no} is cut; the cut alone closes the gap, so no budget needs to move`, donor && donorFree >= gapLeft ? 'Within limit, reserve intact' : 'No donor', donor && donorFree >= gapLeft ? 'good' : 'bad')}
      ${col('reserve', 'Keep the reserve', [['Confirmed after', fmt.eur(c.b.confirmed - cut - (slow ? slowUnits * slow.cost : 0))], ['Reserve', `${fmt.eur(otb.reserve)} unchanged`], ['Extra cut', slow && gapLeft ? `line ${slow.no} ${esc(slow.style)}: ${slowUnits} × ${fmt.eur(slow.cost)}` : '—'], ['Commitments', `−${fmt.eur(cut + (slow ? slowUnits * slow.cost : 0))}`]],
        slow ? `${esc(slow.style)} is the slowest remaining line: ${slow.sold} sold, ${slow.onHand} on hand (fact)` : 'no other lines', 'Within limit, reserve intact', 'good')}
    </div>
    <div class="mx-grid mx-g2" style="margin:14px 0 0">
      <div class="mx-card mx-ask" style="margin:0"><b>Atlas: why this matters</b>
        <ul class="mx-list" style="margin-top:6px"><li>${fmt.eur(c.b.confirmed)} confirmed against a ${fmt.eur(c.b.limit)} limit: the brand is already above its approved budget (fact).</li>
        <li>Line ${c.dup.no} repeats line ${c.orig?.no ?? '—'} (${esc(c.dup.style)}) and adds no range (fact).</li>
        <li>Category markdown history: ${hist}</li>
        <li>Atlas compares options and drafts; ${esc(fmt.person(c.dec?.approver ?? otb.approvedBy))} approves.</li></ul></div>
      <div><h4 style="margin-top:0">Commitment schedule</h4><p class="mx-muted">From Delivery Release, no bank balances: ${sched}. Finance confirms payment dates for ${esc(c.order.id)}.</p>
        <p data-scen-out class="mx-muted">No scenario selected.</p>
        <div class="mx-actions">
          ${can(role, 'approveDecisions') ? link('/decisions', `Open ${c.dec?.id ?? 'decision'} for approval`, 'mx-btn mx-primary') : role === 'buyer' ? link('/decisions', 'Send to Owner for approval', 'mx-btn mx-primary') : '<span class="mx-muted">Finance confirms the commitment schedule; Owner approves the budget.</span>'}
          ${linkIf(role, `/dd/otb?brand=${c.b.brand}`, 'Lines in Deep Dive')}
        </div></div>
    </div>`, { hero: true, extra: T.fc });
  } else scen = card('Scenarios', noOps('No limit overrun, nothing to compare'));

  const html = screen({ eyebrow: 'Buying & Merchandising · Open-to-Buy', title: 'Open-to-Buy', question: 'How much more can we buy this season, where does a brand request break the limit and how do we reallocate the budget?',
    crumbs: crumbs('<a href="#/buying">Buying Home</a>', 'Open-to-Buy'),
    body: `${bars}${gap}${bTable}${gap}${scen}${gap}${linesCard}` });
  return { html, bind(root) {
    bindRows(root);
    root.querySelectorAll('input[name="otb-scen"]').forEach((r) => r.addEventListener('change', () => {
      const t = r.closest('[data-scen]').querySelector('b').textContent;
      root.querySelector('[data-scen-out]').textContent = `“${t}” selected and will be attached to the draft decision. Nothing changes until Owner approves.`;
    }));
  } };
}

// ---------------------------------------------------------------------------------------------------------------------
// /season — Season Progress
// ---------------------------------------------------------------------------------------------------------------------
function seasonProgress(ctx) {
  const { role } = ctx;
  const nodes = seasonNodes(role); const brands = read(role, 'brands'); const shipments = read(role, 'shipments');
  const decisions = read(role, 'decisions');
  const own = role === 'store';
  const riskLabel = { stuck: ['Stuck before markdown', 'bad'], short: ['Short before markdown', 'warn'], ok: ['On track', 'good'] };

  // Risk matrix: brands (remaining time to markdown start) × risk (pace vs stock), fact and forecast in separate columns.
  const bRows = brands.map((b) => {
    const ns = nodes.filter((n) => n.brand === b.id); const sold = sum(ns, (n) => n.sold); const avail = sum(ns, (n) => n.avail); const onHand = sum(ns, (n) => n.onHand);
    const fcSold = sum(ns, (n) => n.fcSold);
    return { id: b.id, brand: b.name, sold, onHand, avail, st: pctOf(sold, sold + onHand), from: b.markdownFrom, wl: weeksUntil(b.markdownFrom), pace: sold / ASSUMED_WEEKS, fcSold, fcLeft: avail - fcSold };
  }).filter((r) => r.sold || r.onHand);
  const mHead = `<tr><th>Risk · forecast</th>${bRows.map((r) => `<th>${esc(r.brand)}<br><span style="text-transform:none;letter-spacing:0">markdown from ${dmy(r.from)} · ${n1(r.wl)} wks</span></th>`).join('')}</tr>`;
  const mBody = Object.entries(riskLabel).map(([k, [label, kind]]) => `<tr><td>${tag(label, kind)}</td>${bRows.map((r) => {
    const ns = nodes.filter((n) => n.brand === r.id && n.risk === k);
    return `<td>${ns.length ? ns.map((n) => `<div>${esc(n.style)} · ${esc(storeName(n.store))} <span class="mx-muted">${units(n.avail)}</span></div>`).join('') : '<span class="mx-muted">—</span>'}</td>`;
  }).join('')}</tr>`).join('');
  const matrix = card('Risk matrix · sales pace against time to markdown', `
    <div class="mx-scroll"><table class="mx-table"><thead>${mHead}</thead><tbody>${mBody}</tbody></table></div>
    <h4 style="margin-top:16px">By brand</h4>
    ${table([
      { key: 'brand', label: 'Brand', fmt: (v) => `<span style="white-space:nowrap">${esc(v)}</span>` }, { key: 'sold', label: 'Sold, net', num: true }, { key: 'onHand', label: 'On hand', num: true },
      { key: 'st', label: 'Sell-through', num: true, fmt: (v) => fmt.pct(v) }, { key: 'wl', label: 'Wks to markdown', num: true, fmt: (v) => n1(v) },
      { key: 'pace', label: 'Pace/wk · est.', num: true, fmt: (v) => n1(v) }, { key: 'fcSold', label: 'Sales · forecast', num: true },
      { key: 'fcLeft', label: 'Left · forecast', num: true },
    ], bRows, { flag: (r) => r.fcLeft > r.avail / 2, onRow: (r) => `/dd/brands?brand=${r.id}` })}
    <p class="mx-muted" style="margin:8px 0 0">Units. Sold (net of returns), on hand and sell-through are fact; risk, pace and sales/left up to the markdown date are forecast, ${PACE_NOTE}. Without a brand markdown date only fact and stock would be shown.</p>`, { hero: true, extra: `${T.fact} ${T.fc}` });

  // Ranked problem nodes brand → model → store
  const ranked = nodes.filter((n) => n.risk !== 'ok').sort((a, b) => (b.risk === 'stuck') - (a.risk === 'stuck') || b.leftover - a.leftover || (a.cover ?? 99) - (b.cover ?? 99));
  const incoming = (n) => shipments.filter((s) => s.store === n.store && s.brand === n.brand && s.stage !== 'available');
  const nodeLi = (n) => {
    const [label, kind] = riskLabel[n.risk];
    const twin = nodes.find((x) => x.style === n.style && x.store !== n.store);
    const sizes = n.sizes.map((s) => `${esc(s.size)}: ${s.available}${s.inTransit ? ` (+${s.inTransit} in transit)` : ''}${s.receiving ? ` (+${s.receiving} in receiving)` : ''}${s.reserved ? ` (${s.reserved} reserved)` : ''}`).join(' · ') || 'no sizes in stock';
    const ship = incoming(n);
    return `<li><div class="mx-row" style="margin-bottom:4px"><span>${esc(fmt.brand(n.brand))} → <b>${esc(n.st.name)}</b> → ${esc(storeName(n.store))}</span>${tag(label, kind)}</div>
      <div class="mx-muted">Fact: ${n.sold} sold${n.returned ? ` (${n.returned} returned)` : ''}, ${n.avail} available · sizes ${sizes}</div>
      <div class="mx-muted">Receiving: ${ship.length ? ship.map((s) => `${esc(s.id)} ${esc((STAGE[s.stage] ?? s.stage).toLowerCase())}`).join(', ') : 'nothing in transit'} · cover ${n.cover == null ? 'not enough history' : `${n1(n.cover)} wks`} (est.) · forecast left at ${dmy(brandRec(n.brand).markdownFrom)}: ${n.leftover}</div>
      ${twin ? `<div class="mx-muted">Compare ${esc(storeName(twin.store))}: ${twin.sold} sold, ${twin.avail} available (fact)</div>` : ''}
      <div class="mx-row" style="justify-content:flex-start;gap:14px;margin-top:6px">${linkIf(role, `/dd/stock?style=${n.style}`, 'Sizes · Deep Dive Stock', 'mx-muted')}${linkIf(role, `/dd/brands?brand=${n.brand}`, 'Deep Dive Brands', 'mx-muted')}</div></li>`;
  };
  const list = card('Problem nodes · brand → style → store', ranked.length ? `<ol class="mx-list">${ranked.map(nodeLi).join('')}</ol>` : noOps('No problem nodes'), { extra: tag(`${ranked.length}`, ranked.length ? 'warn' : '') });

  // Atlas: commercial hierarchy — replenish, transfer, client work, only then markdown.
  const top = ranked.find((n) => n.risk === 'stuck') ?? ranked[0];
  let atlasCard = '';
  if (top) {
    const twin = nodes.find((x) => x.style === top.style && x.store !== top.store);
    const shortAll = nodes.filter((x) => x.risk === 'short'); const shortHere = (shortAll.some((x) => x.style === top.style) ? shortAll.filter((x) => x.style === top.style) : shortAll).slice(0, 3);
    const d = decisions.find((x) => x.title.includes(top.style) && x.status !== 'verified');
    const steps = [
      ['1 · Replenish', top.risk === 'short' ? `Check replenishment of ${esc(top.style)} in ${esc(storeName(top.store))}: ${top.inTransit} in transit, ${top.receiving} in receiving`
        : shortHere.length ? `No need to replenish ${esc(top.style)} in ${esc(storeName(top.store))}. Short: ${shortHere.map((x) => `${esc(x.style)} · ${esc(storeName(x.store))} (${x.inTransit} in transit)`).join(', ')}` : 'No replenishment needed'],
      ['2 · Transfer between stores', twin && twin.pace > top.pace ? `Move from ${esc(storeName(top.store))} to ${esc(storeName(twin.store))}: ${twin.sold} sold there against ${top.sold}${d ? ` · decision ${esc(d.id)}, ${esc(statusLabel[d.status])}` : ''}`
        : own ? 'The other store is outside your scope; the buyer assesses transfers' : 'No store with a faster pace'],
      ['3 · Client work', top.avail ? `Signal advisors in ${esc(storeName(top.store))} on sizes ${top.sizes.filter((s) => s.available).map((s) => esc(s.size)).join(', ')}; nothing is sent automatically` : 'No available units; advisors get a signal only after receiving (Delivery Match)'],
      ['4 · Intelligent Markdown', `Only if steps 1–3 do not close the risk; brand markdown no earlier than ${dmy(brandRec(top.brand).markdownFrom)}, no deeper than ${brandRec(top.brand).markdownFloorPct}%`],
    ];
    atlasCard = `<div class="mx-card mx-ask" style="align-self:start"><h3><span>Atlas · next steps</span>${tag('In commercial order', 'info')}</h3>
      <p class="mx-big" style="font:600 16px/1.3 var(--mx-display);color:var(--mx-text);margin:0 0 4px">${esc(top.st.name)} · ${esc(storeName(top.store))}</p>
      <dl style="margin:0">${steps.map(([t, v]) => `<dt>${t}</dt><dd>${v}</dd>`).join('')}</dl>
      <p class="mx-muted" style="margin-top:12px">Atlas drafts; the buyer and owner decide. Atlas does not approve.</p>
      <div class="mx-actions">${linkIf(role, `/dd/brands?brand=${top.brand}`, 'Check in Deep Dive Brands')}${linkIf(role, `/dd/stock?style=${top.style}`, 'Check sizes in Deep Dive Stock')}${d ? link('/decisions', `Open ${d.id}`) : ''}${linkIf(role, '/markdown', 'Send to Intelligent Markdown')}</div></div>`;
  }

  const html = screen({ eyebrow: 'Buying & Merchandising · Season Progress', title: 'Season Progress', question: 'Where is the season off plan, and where can we still fix it before markdown?',
    crumbs: own ? `${tag(`Your store only: ${STORES.filter((s) => read(role, 'stores').some((x) => x.id === s.id)).map((s) => s.name).join(', ')}`, 'info')}${asOfNote}` : crumbs('<a href="#/buying">Buying Home</a>', 'Season Progress'),
    body: `${matrix}${gap}${grid(`${list}${atlasCard}`)}` });
  return { html, bind: (root) => bindRows(root) };
}

// ---------------------------------------------------------------------------------------------------------------------
// /markdown — Intelligent Markdown
// ---------------------------------------------------------------------------------------------------------------------
const MD_ITEMS = [{ style: 'AV-08', size: '42', store: 'ot' }, { style: 'CB-Loafer', size: '38', store: 'ot' }];

function markdown(ctx) {
  const { role } = ctx;
  const styles = read(role, 'styles'); const stock = read(role, 'stock'); const sales = read(role, 'sales');
  const approver = can(role, 'approveDecisions');

  const items = MD_ITEMS.map((it, idx) => {
    const st = styles.find((s) => s.id === it.style); const br = brandRec(st.brand);
    const row = stock.find((x) => x.style === it.style && x.size === it.size && x.store === it.store);
    const qty = row?.available ?? 0;
    const paceIn = (store) => { const s = sales.find((x) => x.style === it.style && x.store === store); const ret = s ? Math.round(s.returnsInclVat / st.retail) : 0; return { sold: s ? s.units - ret : 0, pace: s ? (s.units - ret) / ASSUMED_WEEKS : 0 }; };
    const here = paceIn(it.store);
    const other = STORES.filter((s) => s.id !== it.store).map((s) => ({ id: s.id, ...paceIn(s.id) })).sort((a, b) => b.pace - a.pace)[0];
    const wl = weeksUntil(br.markdownFrom);
    const netUnit = fmt.netOf(st.retail); const cost = st.cost; const gpUnit = netUnit - cost;
    const mdRetail = Math.round(st.retail * (100 - br.markdownFloorPct) / 100); const mdNet = fmt.netOf(mdRetail); const mdGp = mdNet - cost;
    const fc = (sold) => ({ sold, gp: sold * gpUnit, left: qty - sold, money: sold * netUnit, leftCost: (qty - sold) * cost });
    const hold = fc(Math.min(qty, Math.floor(here.pace * wl)));
    const move = fc(Math.min(qty, Math.floor(other.pace * Math.max(0, wl - TRANSFER_WEEKS))));
    const offer = fc(Math.min(qty, hold.sold + 1));
    const fact = (extra = []) => `<div class="mx-fact"><div style="margin-bottom:6px">${T.fact}</div>
      ${[['Stock', units(qty)], ['Pace', `${n1(here.pace)}/wk · ${here.sold} sold`], ['To brand markdown', `${n1(wl)} wks`],
        ['Season end', '<a href="#/connect" class="mx-state mx-nosrc" style="text-decoration:none">No source</a>'], ...extra]
        .map(([k, v]) => kv(k, v)).join('')}</div>`;
    const cons = (f, assume) => `<div style="margin-bottom:6px">${T.fc}</div>${[['Sales', units(f.sold)], ['Gross profit', fmt.eur(f.gp)], ['Left', `${f.left} · ${fmt.eur(f.leftCost)} at cost`], ['Revenue', fmt.eur(f.money)]]
      .map(([k, v]) => kv(k, v, true)).join('')}<p class="mx-muted" style="margin:6px 0 0">Assumes ${assume}</p>`;
    const scen = `<div class="mx-scen">
      <div><b>Hold price</b>${fact()}${cons(hold, `${n1(here.pace)}/wk holds for ${n1(wl)} wks, rounded down; ${PACE_NOTE}`)}</div>
      <div><b>Move to ${esc(storeName(other.id))}</b>${fact([[`Pace in ${esc(storeName(other.id))}`, `${n1(other.pace)}/wk · ${other.sold} sold`]])}${cons(move, `the move takes ${TRANSFER_WEEKS} wk and the style’s ${esc(storeName(other.id))} pace carries to this size; transfer cost has no source`)}</div>
      <div><b>Targeted offer</b>${fact()}${cons(offer, `base pace + 1 unit from client work (buyer estimate); the buyer cannot see clients, advisors get a signal only, nothing is sent automatically`)}</div>
      <div data-md-cut="${idx}"><b>Mark down ${br.markdownFloorPct}%</b>${fact([['Price after', `${fmt.eur(mdRetail)} incl. VAT · ${fmt.eur(mdNet)} excl.`], ['GP per unit', `${fmt.eur(mdGp)} (full price ${fmt.eur(gpUnit)})`]])}
        <div style="margin-bottom:6px">${T.fc}</div><p style="margin:0 0 6px"><span class="mx-state">Not enough data to estimate elasticity; buyer estimate needed</span></p>
        <label class="mx-muted">Buyer estimate, units sold after ${dmy(br.markdownFrom)}<input class="mx-input" type="number" min="0" max="${qty}" data-est="${idx}" data-gp="${mdGp}" data-net="${mdNet}" data-cost="${cost}" data-units="${qty}" style="margin-top:4px"></label>
        <div data-est-out="${idx}" class="mx-muted" style="margin-top:6px">Enter an estimate to see forecast GP and revenue.</div>
        <p class="mx-muted" style="margin:6px 0 0">Brand terms forbid markdown before ${dmy(br.markdownFrom)}.</p></div>
    </div>`;
    const best = [['hold', hold], ['move', move], ['offer', offer]].sort((a, b) => b[1].gp - a[1].gp)[0];
    const names = { hold: 'Hold price', move: 'Move', offer: 'Targeted offer', cut: 'Mark down' };
    return card(`${st.name} · size ${it.size} · ${storeName(it.store)}`, `
      <p class="mx-big" ${idx === 0 ? '' : 'style="font:600 17px/1.3 var(--mx-display);color:var(--mx-text);margin:0 0 8px"'}>Best forecast before markdown: ${names[best[0]]}</p>
      <p class="mx-muted" style="margin:0 0 14px">Atlas: ${fmt.eur(best[1].gp)} gross profit excl. VAT, ${best[1].left} left. ${esc(br.name)} terms: no markdown before ${dmy(br.markdownFrom)}, no deeper than ${br.markdownFloorPct}%. Season end: ${noSource('season end date')}. Atlas drafts and does not approve.</p>
      ${scen}
      <div class="mx-row" style="margin-top:14px;align-items:flex-end;justify-content:flex-start;gap:14px">
        <label class="mx-muted">Scenario<br><select class="mx-input" data-pick="${idx}" style="margin-top:4px">${Object.entries(names).map(([k, v]) => `<option value="${k}" ${k === best[0] ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label class="mx-muted">Recheck date <b style="color:var(--mx-neg)">*</b><br><input class="mx-input" type="date" required data-recheck="${idx}" min="${SNAP_DAY}" style="margin-top:4px;width:auto"></label>
        <div class="mx-actions" style="margin-top:0">${approver ? btn('Approve decision', `data-approve="${idx}" data-item="${esc(`${it.style}-${it.size}-${it.store}`)}"`, true) : btn('Submit for approval', `data-handoff="${idx}"`, true)}
          ${linkIf(role, `/dd/stock?style=${it.style}`, 'Sizes · Deep Dive Stock')}${linkIf(role, `/dd/sales?style=${it.style}&store=${it.store}`, 'History and cost · Deep Dive Sales')}</div>
      </div><p data-md-out="${idx}" class="mx-muted"></p>`, { hero: idx === 0, extra: tag(`GP/unit ${fmt.eur(gpUnit)} excl. VAT`, 'info') });
  });

  const html = screen({ eyebrow: 'Buying & Merchandising · Intelligent Markdown', title: 'Intelligent Markdown', question: 'Wait at full price, move the stock, offer it to clients or mark it down?',
    crumbs: crumbs('<a href="#/buying">Buying Home</a>', '<a href="#/season">Season Progress</a>', 'Intelligent Markdown'),
    body: `<div class="mx-card" style="padding:12px 18px;margin-bottom:14px"><div class="mx-row" style="justify-content:flex-start">${tag('Price never changes automatically', 'warn')}<span class="mx-muted">An approved markdown is a decision record; a person changes the price. Only Owner approves markdowns. Client offers reach advisors as a signal only.</span></div></div>
      ${items.join(gap)}<p class="mx-muted" style="margin-top:14px">Above the dashed line: fact. Below: forecast with assumptions. Amounts excl. VAT unless marked “incl. VAT”.</p>` });
  return { html, bind(root, bctx) {
    root.querySelectorAll('[data-est]').forEach((inp) => inp.addEventListener('input', () => {
      const out = root.querySelector(`[data-est-out="${inp.dataset.est}"]`); const v = Number(inp.value); const u = Number(inp.dataset.units);
      if (inp.value === '' || !(v >= 0)) { out.textContent = 'Enter an estimate to see forecast GP and revenue.'; return; }
      const sold = Math.min(u, Math.floor(v));
      out.textContent = `Forecast (buyer estimate): ${units(sold)} · GP ${fmt.eur(sold * Number(inp.dataset.gp))} excl. VAT · revenue ${fmt.eur(sold * Number(inp.dataset.net))} excl. VAT · ${u - sold} left (${fmt.eur((u - sold) * Number(inp.dataset.cost))} at cost)`;
    }));
    root.querySelectorAll('[data-handoff]').forEach((b) => b.addEventListener('click', () => {
      const i = b.dataset.handoff; const out = root.querySelector(`[data-md-out="${i}"]`);
      if (!root.querySelector(`[data-recheck="${i}"]`).value) { out.innerHTML = '<span class="mx-state mx-noacc">A recheck date is required before the pack can go for approval</span>'; return; }
      location.hash = '/decisions';
    }));
    root.querySelectorAll('[data-approve]').forEach((b) => b.addEventListener('click', () => {
      const i = b.dataset.approve; const out = root.querySelector(`[data-md-out="${i}"]`);
      const recheckDate = root.querySelector(`[data-recheck="${i}"]`).value; const scenario = root.querySelector(`[data-pick="${i}"]`).value;
      try {
        const r = approveMarkdown(bctx.role, { id: b.dataset.item, scenario, recheckDate });
        out.innerHTML = `${tag('Approved', 'good')} ${esc(scenario)} · recheck ${esc(dmy(r.recheckDate))} · price unchanged (priceChanged: ${r.priceChanged}). A person carries it out as a task.`;
        b.disabled = true;
      } catch (e) { out.innerHTML = `<span class="mx-state mx-noacc">${esc(e.message)}</span>`; }
    }));
  } };
}

// ---------------------------------------------------------------------------------------------------------------------
// /season-margin — Season Margin
// ---------------------------------------------------------------------------------------------------------------------
function seasonMargin(ctx) {
  const { role } = ctx;
  const sales = read(role, 'sales'); const stock = read(role, 'stock'); const styles = read(role, 'styles');
  const complete = sales.filter((r) => r.cogs != null); const missing = sales.filter((r) => r.cogs == null);
  const stockKnown = stock.filter((x) => x.valueCostNet != null); const stockMissing = stock.filter((x) => x.valueCostNet == null);
  const keys = new Set([...complete.map((r) => `${r.brand}|${r.category}`), ...stockKnown.map((x) => `${x.brand}|${x.category}`)]);
  const rows = [...keys].map((k) => {
    const [b, category] = k.split('|');
    const a = aggSales(complete.filter((r) => r.brand === b && r.category === category));
    const sk = stockKnown.filter((x) => x.brand === b && x.category === category);
    return { brandId: b, brand: fmt.brand(b), category, ...a, stockUnits: sum(sk, (x) => x.onHand), stockCost: sum(sk, (x) => x.valueCostNet) };
  }).sort((a, b) => a.brand.localeCompare(b.brand) || (a.gm ?? 0) - (b.gm ?? 0));
  const total = { brand: 'Total', category: 'Excl. discrepancy rows', ...aggSales(complete), stockUnits: sum(stockKnown, (x) => x.onHand), stockCost: sum(stockKnown, (x) => x.valueCostNet) };
  const cols = [
    { key: 'brand', label: 'Brand' }, { key: 'category', label: 'Category' },
    { key: 'grossNet', label: 'Full price', num: true, fmt: eur },
    { key: 'discountNet', label: 'Discounts', num: true, fmt: eur },
    { key: 'returnsNet', label: 'Returns', num: true, fmt: eur },
    { key: 'net', label: 'Net sales', num: true, fmt: eur },
    { key: 'cogs', label: 'Cost of sales', num: true, fmt: eur },
    { key: 'gp', label: 'Realised GP', num: true, fmt: eur },
    { key: 'gm', label: 'GM', num: true, fmt: (v) => fmt.pct(v) },
    { key: 'stockUnits', label: 'Unsold units', num: true },
    { key: 'stockCost', label: 'Unsold at cost', num: true, fmt: eur },
  ];
  const disc = missing.length || stockMissing.length ? `<ul class="mx-list">${[...new Set([...missing.map((r) => r.style), ...stockMissing.map((x) => x.style)])].map((s) => {
    const st = styles.find((x) => x.id === s); const ms = missing.filter((r) => r.style === s); const sm = stockMissing.filter((x) => x.style === s);
    return `<li><div class="mx-row" style="justify-content:flex-start;margin-bottom:4px">${tag('Discrepancy', 'warn')}<b>${esc(st.name)}</b><span class="mx-muted">${esc(fmt.brand(st.brand))} · ${esc(st.category)}</span></div>
      ${kv('Net sales (fact)', eurNet(sum(ms, (r) => r.net)))}${kv('Cost', noSource('cost in ERP', 'Connect & Data Trust'))}${kv('Gross profit', '<span class="mx-state">Not calculated</span>')}${kv('Unsold', `${sum(sm, (x) => x.onHand)} units · value at cost not calculated`)}</li>`;
  }).join('')}</ul>` : noOps('No items without cost');

  const close = tryRead(role, 'close');
  const closeState = close.ok ? `Period ${esc(close.v.period)} is not closed: ${close.v.checklist.filter((x) => x.state !== 'done').length} of ${close.v.checklist.length} checklist items open`
    : `Period ${AS_OF.period} is not closed · close checklist: ${noAccess('period close (Finance / Owner)')}`;

  // Conclusions for the next OTB, computed from facts
  const nodes = seasonNodes(role);
  const concl = [];
  for (const style of new Set(nodes.map((n) => n.style))) {
    const ns = nodes.filter((n) => n.style === style); if (ns.length < 2) continue;
    const [lo, hi] = [...ns].sort((a, b) => a.sold - b.sold);
    if (hi.sold >= 3 * Math.max(1, lo.sold) && lo.onHand > hi.onHand) {
      const sz = lo.sizes.filter((s) => s.available > 0).map((s) => `${s.size}×${s.available}`).join(', ');
      concl.push(`${esc(lo.st.name)}: ${esc(storeName(lo.store))} sold ${lo.sold} against ${hi.sold} in ${esc(storeName(hi.store))}, with ${lo.onHand} on hand (${sz}). In the next OTB, shift depth in these sizes to ${esc(storeName(hi.store))} and cut it in ${esc(storeName(lo.store))}.`);
    }
  }
  for (const r of sales) if (r.grossNet && r.discountNet / r.grossNet >= 0.15) concl.push(`${esc(r.name)} · ${esc(storeName(r.store))}: discounts ${fmt.eur(r.discountNet)} excl. VAT = ${n1(pctOf(r.discountNet, r.grossNet))}% of full-price sales. Review manual discounts before next season’s order.`);
  for (const b of new Set(complete.map((r) => r.brand))) { const a = aggSales(complete.filter((r) => r.brand === b)); concl.push(`${esc(fmt.brand(b))}: realised GM ${fmt.pct(a.gm)} (fact, ${n1(a.ofPlan)}% of sales plan). Use as the benchmark for the brand’s OTB limit.`); }
  for (const s of new Set(missing.map((r) => r.style))) concl.push(`${esc(s)}: no cost. Keep out of the OTB Plan until reconciled with ERP.`);

  const figures = `<div class="mx-kpis" style="margin-bottom:16px">
    ${kpi('Net sales', eurNet(total.net), 'Fact · full price − discounts − returns')}
    ${kpi('Realised gross profit', eurNet(total.gp), 'Fact · excl. discrepancy rows')}
    ${kpi('Gross margin', fmt.pct(total.gm), 'Realised, fact')}
    ${kpi('Unsold stock at cost', eurNet(total.stockCost), `${total.stockUnits} units on hand`)}
  </div>`;

  const html = screen({ eyebrow: 'Buying & Merchandising · Season Margin', title: 'Season Margin', question: 'What did the season really earn, and how much capital is still tied up in stock?',
    crumbs: crumbs('<a href="#/buying">Buying Home</a>', 'Season Margin'),
    body: `<div class="mx-card" style="padding:12px 18px;margin-bottom:14px"><div class="mx-row" style="justify-content:flex-start">${T.prelim}<span class="mx-muted">${closeState}. Returns after the snapshot may change the result.</span></div></div>
      ${card(`Realised result ${AS_OF.season} · brand × category`, `${figures}${table(cols, rows, { total, onRow: (r) => `/dd/sales?brand=${r.brandId}` })}
        <p class="mx-muted" style="margin:8px 0 0">All amounts excl. VAT; VAT ${fmt.eur(sum(sales, (r) => r.vat))} shown apart. GP is realised fact; forecast GP is never added here (see Intelligent Markdown). Unsold stock is on hand, at cost.</p>`, { hero: true, extra: T.fact })}${gap}
      ${grid(`${card('Discrepancy rows · no cost', disc, { extra: tag(`${new Set([...missing, ...stockMissing].map((x) => x.style)).size}`, 'warn') })}
      ${card('Takeaways for the next OTB', `<ol class="mx-list">${concl.map((t) => `<li>${t}</li>`).join('')}</ol>
        <p class="mx-muted" style="margin-top:8px">Atlas drew these from the facts on this screen. Owner, Finance and the buyer (commercial part) approve them.</p>
        <div class="mx-actions">${btn('Attach to next OTB Plan draft', 'data-attach', true)}${linkIf(role, '/otb', 'Open OTB')}${linkIf(role, '/dd/stock', 'Unsold stock · Deep Dive')}</div>
        <p data-attach-out class="mx-muted"></p>`)}`, '')}` });
  return { html, bind(root) {
    bindRows(root);
    root.querySelector('[data-attach]')?.addEventListener('click', (e) => {
      root.querySelector('[data-attach-out]').innerHTML = `${tag('Ready draft', 'info')} ${concl.length} takeaway${concl.length === 1 ? '' : 's'} attached to next season’s OTB Plan draft [Project]. Budget unchanged; Owner approves.`;
      e.currentTarget.disabled = true;
    });
  } };
}

// ---------------------------------------------------------------------------------------------------------------------
// /brand-network — Brand Network
// ---------------------------------------------------------------------------------------------------------------------
const ATTENTION_ORDER = ['Meeting needed', 'Open discrepancy', 'Showroom deadline'];

function brandNetwork(ctx) {
  const { role, params } = ctx;
  const net = read(role, 'brandNetwork'); const orders = read(role, 'orders'); const otb = read(role, 'otb');
  const shipments = read(role, 'shipments'); const invoices = read(role, 'invoices'); const styles = read(role, 'styles');
  const ranked = [...net].sort((a, b) => ATTENTION_ORDER.indexOf(a.attention) - ATTENTION_ORDER.indexOf(b.attention));
  const sel = ranked.find((x) => x.brand === params.brand) ?? ranked[0];
  const bid = sel.brand; const bn = fmt.brand(bid);
  const fresh = `<span class="mx-muted" style="font-weight:400">· as of ${dmy(AS_OF.snapshot)} ${AS_OF.snapshot.slice(11, 16)}</span>`;

  const list = card('Brands by attention', `<ul class="mx-list">${ranked.map((x) => `<li><div class="mx-row" style="margin-bottom:4px"><a href="#/brand-network?brand=${x.brand}" ${x.brand === bid ? 'aria-current="page" style="color:var(--mx-ort)"' : ''}><b style="color:inherit">${esc(fmt.brand(x.brand))}</b></a>${tag(x.attention, x.attention === 'Open discrepancy' ? 'bad' : 'warn')}</div>
    <div class="mx-muted">${x.items.map(esc).join(' · ')}</div></li>`).join('')}</ul>`);

  const bOrders = orders.filter((o) => o.brand === bid);
  const bOtb = otb.brands.find((x) => x.brand === bid);
  const bShip = shipments.filter((s) => s.brand === bid);
  const acts = bShip.flatMap((s) => s.lines.filter((l) => l.counted < l.expected).map((l) => ({ ship: s.id, order: s.order, act: s.discrepancyAct ?? null, sku: l.sku, expected: l.expected, counted: l.counted })));
  const bInv = invoices.filter((i) => i.supplier === bid);
  const dossier = card(`Dossier · ${bn}`, `
    <h4 style="margin-top:0">Agreements ${fresh}</h4>
    ${sel.agreements.length ? `<ul class="mx-list">${sel.agreements.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : `<p class="mx-state">No agreements recorded. Manual entry template:</p><textarea class="mx-input" rows="2" placeholder="No discount before …, no deeper than … %; prepayment terms …"></textarea>`}
    <h4>Open orders ${fresh}</h4>
    ${bOrders.length ? `<ul class="mx-list">${bOrders.map((o) => `<li class="mx-row"><span><b>${esc(o.id)}</b> · ${o.lines.length} lines · ${fmt.eur(sum(o.lines, (l) => l.units * l.cost))} at cost, excl. VAT${o.lines.some((l) => l.duplicate) ? ` ${tag('Duplicate line', 'bad')}` : ''}</span>${linkIf(role, `/dd/otb?order=${o.id}`, 'Lines', 'mx-muted')}</li>`).join('')}</ul>` : noOps('No open orders')}
    ${bOtb ? `<p class="mx-muted" style="margin-top:6px">OTB: ${fmt.eur(bOtb.ordered)} ordered against a ${fmt.eur(bOtb.limit)} limit${bOtb.ordered > bOtb.limit ? ` ${tag('Over limit', 'bad')}` : ''}</p>` : ''}
    <h4>Shipments ${fresh}</h4>
    ${bShip.length ? `<ul class="mx-list">${bShip.map((s) => `<li class="mx-row"><span>${esc(s.id)} · order ${esc(s.order)} · ${esc(storeName(s.store))}</span><span class="mx-muted">${esc(STAGE[s.stage] ?? s.stage)} · due ${dmy(s.due)}</span></li>`).join('')}</ul>` : noOps('No shipments')}
    <h4>Discrepancies ${fresh}</h4>
    ${acts.length ? `<ul class="mx-list">${acts.map((a) => `<li class="mx-row"><span>${tag('Receiving', 'warn')} ${esc(a.act ?? 'no act filed')} · ${esc(a.sku)}: ${a.expected} expected, ${a.counted} received</span>${linkIf(role, '/receiving', 'Act in Receiving', 'mx-muted')}</li>`).join('')}</ul>` : noOps('No receiving discrepancies recorded')}
    ${bInv.length ? `<ul class="mx-list">${bInv.map((i) => `<li class="mx-row"><span>${tag('Invoice', i.status === 'matched' ? 'good' : 'bad')} ${esc(i.id)} · ${esc(INV[i.status] ?? i.status)}${i.reason ? ` · ${esc(i.reason)}` : ''}</span>${linkIf(role, `/dd/invoices?invoice=${i.id}`, 'Supplier Invoices', 'mx-muted')}</li>`).join('')}</ul>` : noOps('No invoice discrepancies recorded')}
    ${sel.items.filter((t) => !acts.some((a) => a.act && t.includes(a.act))).length ? `<p class="mx-muted" style="margin-top:8px">From the dossier: ${sel.items.map(esc).join(' · ')}</p>` : ''}`);

  // Data pack builder + mandatory preview "What the brand will see"
  const myStyles = styles.filter((s) => s.brand === bid).map((s) => s.id);
  const pack = [
    { id: 'orders', label: 'Open order lines (style, sizes, units)', on: true, rows: bOrders.flatMap((o) => o.lines.map((l) => `${o.id} · ${l.no} · ${l.style} · ${l.sizes} · ${l.units} units`)) },
    { id: 'acts', label: 'Receiving discrepancy acts (SKU, expected / received)', on: true, rows: acts.map((a) => `${a.act ?? a.ship} · ${a.sku} · ${a.expected} / ${a.counted}`) },
    { id: 'ship', label: 'Shipment status (ID, order, stage, due)', on: true, rows: bShip.map((s) => `${s.id} · ${s.order} · ${STAGE[s.stage] ?? s.stage} · ${dmy(s.due)}`) },
    { id: 'sellthru', label: 'Units sold per brand style (no prices or margin)', on: false, rows: myStyles.map((id) => `${id} · ${sum(read(role, 'sales').filter((r) => r.style === id), (r) => r.units)} units`) },
  ];
  const others = BRANDS.filter((b) => b.id !== bid);
  const foreign = [...others.flatMap((b) => [b.name]), ...styles.filter((s) => s.brand !== bid).map((s) => s.id), ...orders.filter((o) => o.brand !== bid).map((o) => o.id)];
  const packText = JSON.stringify(pack.map((p) => p.rows));
  const leaks = foreign.filter((f) => packText.includes(f));
  const preview = card(`What ${bn} will see`, `
    <p class="mx-muted" style="margin:0 0 12px"><b style="color:var(--mx-text)">Audience:</b> an external ${esc(bn)} representative (no contact set in the mockup). The brand gets no ORVUM access.</p>
    <div class="mx-grid" style="margin-bottom:10px">
      <div><h4 style="margin-top:0">Pack builder</h4>${pack.map((p) => `<label class="mx-row" style="justify-content:flex-start;padding:5px 0;flex-wrap:nowrap"><input type="checkbox" data-field="${p.id}" ${p.on ? 'checked' : ''}> ${esc(p.label)}</label>`).join('')}
        <p class="mx-muted" style="margin-top:8px">Never included: cost, margin, retail revenue, clients, bank data, other brands’ data.</p></div>
      <div><h4 style="margin-top:0">Preview · exact fields</h4>${pack.map((p) => `<div data-prev="${p.id}" ${p.on ? '' : 'hidden'} style="margin-bottom:8px"><span class="mx-muted">${esc(p.label)}</span>
        ${p.rows.length ? `<ul class="mx-list">${p.rows.map((r) => `<li style="padding:6px 0">${esc(r)}</li>`).join('')}</ul>` : `<div>${noOps('No records')}</div>`}</div>`).join('')}</div>
    </div>
    <p>${leaks.length ? tag(`Check failed: another brand’s data found (${leaks.join(', ')})`, 'bad') : tag(`Check passed: no ${others.map((b) => b.name).join(', ')} data in the pack`, 'good')}</p>
    <div class="mx-card mx-ask"><b>Atlas · meeting brief</b><ul class="mx-list" style="margin:6px 0 10px">${sel.items.map((t) => `<li>${esc(t)}</li>`).join('')}${acts.map((a) => `<li>${esc(a.act ?? a.ship)}: ${esc(a.sku)}, ${a.expected - a.counted} unit${a.expected - a.counted === 1 ? '' : 's'} short</li>`).join('')}</ul>
      <textarea class="mx-input" rows="3" aria-label="Draft email">Hello, ahead of our ${bn} meeting: ${acts.length ? `discrepancy acts ${acts.map((a) => a.act ?? a.ship).join(', ')}` : 'open orders'} and shipment status are attached.</textarea>
      <p class="mx-muted" style="margin:6px 0 0">Draft email. Atlas sends nothing.</p></div>
    <div class="mx-actions">
      ${can(role, 'approveDecisions') && role === 'owner'
        ? `${btn('Approve external send', `data-send="${bid}" ${leaks.length ? 'disabled' : ''}`, true)}${btn('Approve brand data access', `data-grant="${bid}" ${leaks.length ? 'disabled' : ''}`)}`
        : link('/decisions', 'Submit for approval', 'mx-btn mx-primary')}
    </div><p data-send-out class="mx-muted" style="margin-top:8px">External send and brand data access are separate, explicitly approved actions (Owner approves).</p>`, { hero: true });

  const html = screen({ eyebrow: 'Buying & Merchandising · Brand Network', title: 'Brand Network', question: 'Which brands need a meeting or a decision, and exactly what data are we ready to share with the partner?',
    crumbs: crumbs('<a href="#/buying">Buying Home</a>', '<a href="#/brand-network">Brand Network</a>', esc(bn)),
    body: `${grid(`${list}${dossier}`, '')}${preview}` });
  return { html, bind(root) {
    root.querySelectorAll('[data-field]').forEach((cb) => cb.addEventListener('change', () => { root.querySelector(`[data-prev="${cb.dataset.field}"]`).hidden = !cb.checked; }));
    root.querySelector('[data-send]')?.addEventListener('click', (e) => { root.querySelector('[data-send-out]').innerHTML = `${tag('Send approved', 'good')} A separate Owner action was recorded. [Project]: no send channel is connected, nothing was sent.`; e.currentTarget.disabled = true; });
    root.querySelector('[data-grant]')?.addEventListener('click', (e) => { root.querySelector('[data-send-out]').innerHTML += `<br>${tag('Access approved', 'good')} A separate decision. [Project]: the mockup grants the brand no access.`; e.currentTarget.disabled = true; });
  } };
}

export const routes = {
  '/buying': buyingHome,
  '/otb': openToBuy,
  '/season': seasonProgress,
  '/markdown': markdown,
  '/season-margin': seasonMargin,
  '/brand-network': brandNetwork,
};
