// [Проект] / Mockup — Package 1: Buying & Merchandising (Buying Home, Open-to-Buy, Season Progress, Intelligent Markdown,
// Season Margin, Brand Network). Every role-sensitive figure is read through read(); nothing here pays, sends or changes a price.
// Money: integer euro cents, OTB and cost bases are purchase cost без НДС; sales are shown без НДС unless labelled otherwise.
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
const PACE_NOTE = `допущение: ${ASSUMED_WEEKS} недель продаж сезона (W37–${AS_OF.week}); дата старта продаж сезона не передана источником`;
const TRANSFER_WEEKS = 1; // assumption for the transfer scenario, labelled where used

const T = {
  fact: tag('факт', 'good'), plan: tag('план'), fc: tag('прогноз', 'info'), est: tag('оценка при допущении', 'warn'),
  draft: tag('неутверждённый бюджет', 'warn'), prelim: tag('Предварительный итог', 'warn'),
};
const dmy = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('.') : '—');
const weeksUntil = (iso) => Math.round(((Date.parse(iso) - Date.parse(SNAP_DAY)) / 864e5 / 7) * 10) / 10;
const n1 = (x) => (x == null ? '—' : x.toLocaleString('ru-RU', { maximumFractionDigits: 1 }));
const sum = (arr, f) => arr.reduce((a, x) => a + (f(x) ?? 0), 0);
const pctOf = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : null);
const brandRec = (id) => BRANDS.find((b) => b.id === id);
const storeName = (id) => STORES.find((s) => s.id === id)?.name ?? id;
const linkIf = (role, route, text, cls) => (routeAllowed(role, route.split('?')[0]) ? link(route, text, cls) : '');
const asOfNote = `<span class="mx-muted">Срез: ${dmy(AS_OF.snapshot)} ${AS_OF.snapshot.slice(11, 16)} · ${AS_OF.season} · ${AS_OF.week}</span>`;
const costBase = '<span class="mx-muted">по себестоимости, без НДС</span>';
/** Optional context only (never the screen's main data): a refused read becomes a "Нет прав" state, not a number. */
const tryRead = (role, kind, params) => { try { return { ok: true, v: read(role, kind, params) }; } catch (e) { if (e instanceof AccessDenied) return { ok: false, e }; throw e; } };

function bar(value, max, kind = 'info') {
  const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  return `<div style="background:var(--mx-panel2);border-radius:4px;height:8px;overflow:hidden" aria-hidden="true"><div style="width:${pct}%;height:8px;background:var(--mx-${kind})"></div></div>`;
}
const eurS = (c) => (c == null ? eur(c) : c < 0 ? `−${fmt.eur(-c)}` : fmt.eur(c));
const STAGE = { expected: 'Ожидается', shipped: 'Отгружено', in_transit: 'В пути', received: 'Физически принято', discrepancy: 'Расхождение', available: 'Доступно к продаже' };
const INV = { disputed: 'Спор', matched: 'Сопоставлен', unlinked: 'Без связки с приёмкой' };
const grid = (inner, cols) => `<div class="mx-grid" ${cols ? `style="grid-template-columns:${cols}"` : ''}>${inner}</div>`;
const gap = '<div style="height:14px"></div>';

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
  if (!c) hero = card('Приоритетный вопрос по заказу', noOps('Превышений OTB и дублей в заказах не зафиксировано'), { hero: true });
  else {
    const bn = fmt.brand(c.b.brand);
    const cause = c.dup
      ? `Строка ${c.dup.no} заказа ${c.order.id} дублирует строку ${c.orig?.no ?? '—'} по модели ${esc(c.dup.style)} (${esc(c.dup.sizes)}): ${c.dup.units} × ${fmt.eur(c.dup.cost)} = <b>${fmt.eur(c.lineCost)}</b> ${costBase}.`
      : 'Дубль строки не найден — причина превышения требует разбора строк.';
    const effect = c.dup
      ? (c.afterCut > 0
        ? `Сокращение строки ${c.dup.no} снижает превышение с ${fmt.eur(c.over)} до <b>${fmt.eur(c.afterCut)}</b>; остаток закрывается перераспределением или дополнительным сокращением — см. сценарии.`
        : `Сокращение строки ${c.dup.no} возвращает бренд в лимит (запас ${fmt.eur(-c.afterCut)}).`)
      : '';
    hero = card(`Приоритет: ${bn} выше лимита OTB`, `
      <p style="margin:0 0 6px"><b>${bn}</b>: подтверждено ${eur(c.b.confirmed)} при утверждённом лимите ${eur(c.b.limit)} — превышение <b>${fmt.eur(c.over)}</b> ${costBase} ${T.fact}</p>
      <p style="margin:0 0 6px">Причина: ${cause}</p>
      <p style="margin:0 0 6px">${effect}</p>
      <div class="mx-row"><span>Срок: <b>${c.dec ? dmy(c.dec.due) : '—'}</b>${c.dec ? ` · черновик ${esc(c.dec.id)} (${esc(statusLabel[c.dec.status])}) · утверждает ${esc(fmt.person(c.dec.approver))}` : ''}</span>
        <span class="mx-muted">Atlas подготовил черновик и не утверждает его — решение принимает человек.</span></div>
      <div class="mx-actions">
        ${c.order ? linkIf(role, `/dd/otb?order=${c.order.id}`, 'Проверить строки заказа', 'mx-btn mx-primary') : ''}
        ${link('/otb', 'Сравнить сценарии')}
        ${link('/decisions', can(role, 'approveDecisions') ? 'Открыть на утверждение' : 'Передать на утверждение')}
      </div>`, { hero: true, extra: tag('Превышение OTB', 'bad') });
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
  const otbCard = card('Сводка OTB и темпа', `
    <div class="mx-kpis">
      ${kpi('Утверждённый лимит OTB', eur(otb.approvedLimit), `утвердил ${fmt.person(otb.approvedBy)} · ${otb.season} · по себестоимости, без НДС`)}
      ${kpi('Подтверждённые обязательства', eur(confirmed), `факт · заказано всего ${fmt.eur(ordered)}`)}
      ${kpi('Предложенный план', proposed ? eur(proposed) : `${fmt.eur(0)}`, proposed ? 'неутверждённый бюджет — не входит в обязательства' : 'неутверждённый бюджет: черновиков плана нет')}
      ${kpi('Остаток OTB', eurS(remaining), `по брендам ${eurS(brandFree)} + резерв ${fmt.eur(otb.reserve)}`)}
      ${kpi('Открытые заказы', eur(openAtCost), 'заказано − принято · по себестоимости, без НДС')}
      ${kpi('Запас, недель', coverWeeks == null ? '<span class="mx-state">Недостаточно истории</span>' : n1(coverWeeks), `оценка: ${availUnits} ед. доступно / ${n1(pace)} ед. в неделю; ${PACE_NOTE}`)}
      ${kpi('Sell-out против плана', `${n1(tot.ofPlan)}%`, `факт ${fmt.eur(tot.net)} без НДС / план ${fmt.eur(tot.planNet)} без НДС`)}
    </div>
    <p class="mx-muted" style="margin:8px 0 0">Продажи по полной цене (${fmt.eur(tot.grossNet)} без НДС) ≠ чистая выручка (${fmt.eur(tot.net)} без НДС): скидки ${fmt.eur(tot.discountNet)} и возвраты ${fmt.eur(tot.returnsNet)} выведены отдельно. НДС ${fmt.eur(tot.vat)} в суммы не входит.</p>`,
  { extra: `${T.fact} ${T.plan}` });

  // 3. Brand exceptions + collapsible comparison
  const exc = [];
  for (const b of otb.brands) {
    const bn = fmt.brand(b.brand);
    if (b.ordered > b.limit) exc.push({ sev: 3, brand: b.brand, text: `${bn}: заказано ${fmt.eur(b.ordered)} при лимите ${fmt.eur(b.limit)} — превышение ${fmt.eur(b.ordered - b.limit)}`, kind: 'bad', t: 'Выше лимита' });
    if (b.ordered > b.confirmed) exc.push({ sev: 2, brand: b.brand, text: `${bn}: ${fmt.eur(b.ordered - b.confirmed)} заказано, но не подтверждено брендом`, kind: 'warn', t: 'Не подтверждено' });
  }
  for (const o of orders) for (const l of o.lines.filter((x) => x.duplicate)) exc.push({ sev: 3, brand: o.brand, text: `${o.id} строка ${l.no}: ${l.note ?? 'дубль строки'}`, kind: 'bad', t: 'Дубль строки', route: `/dd/otb?order=${o.id}` });
  for (const [b, rows] of groupBy(sales, (r) => r.brand)) {
    const a = aggSales(rows);
    if (a.ofPlan != null && a.ofPlan < 90) exc.push({ sev: 1, brand: b, text: `${fmt.brand(b)}: чистые продажи ${fmt.eur(a.net)} без НДС — ${n1(a.ofPlan)}% плана`, kind: 'warn', t: 'Ниже плана', route: `/dd/brands?brand=${b}` });
    if (a.missingCost) exc.push({ sev: 1, brand: b, text: `${fmt.brand(b)}: ${a.missingCost} строк(и) без себестоимости — маржа неполная`, kind: 'warn', t: 'Нет себестоимости', route: '/connect' });
  }
  exc.sort((a, b) => b.sev - a.sev);
  const excList = exc.length ? `<ul class="mx-list">${exc.map((e) => `<li class="mx-row"><span>${tag(e.t, e.kind)} ${esc(e.text)}</span>${e.route ? linkIf(role, e.route, 'Открыть', 'mx-btn') : ''}</li>`).join('')}</ul>` : noOps('Исключений по брендам нет');

  const cmpRows = [...groupBy(sales, (r) => `${r.brand}|${r.category}|${r.gender}`)].map(([k, rows]) => {
    const [b, category, gender] = k.split('|'); return { brand: fmt.brand(b), brandId: b, category, gender, ...aggSales(rows) };
  }).sort((a, b) => (a.ofPlan ?? 0) - (b.ofPlan ?? 0));
  const cols = [
    { key: 'brand', label: 'Бренд' }, { key: 'category', label: 'Категория' }, { key: 'gender', label: 'Пол' },
    { key: 'grossNet', label: 'По полной цене, без НДС', num: true, fmt: eur },
    { key: 'net', label: 'Чистые продажи, без НДС (факт)', num: true, fmt: eur },
    { key: 'planNet', label: 'План, без НДС', num: true, fmt: eur },
    { key: 'ofPlan', label: '% плана', num: true, fmt: (v) => fmt.pct(v) },
    { key: 'cogs', label: 'Себестоимость, без НДС', num: true, fmt: (v, r) => `${eur(v)}${r.missingCost ? ` ${tag('частично', 'warn')}` : ''}` },
    { key: 'gp', label: 'Валовая прибыль, без НДС', num: true, fmt: (v, r) => `${eur(v)}${r.missingCost ? ` ${tag('без строк без себестоимости', 'warn')}` : ''}` },
    { key: 'gm', label: 'Маржа', num: true, fmt: (v) => fmt.pct(v) },
  ];
  const cmp = `<details ${simple ? '' : 'open'}><summary style="cursor:pointer" class="mx-muted">Сравнительная таблица бренд / категория / пол (${cmpRows.length} строк) — свернуть или развернуть</summary>
    ${table(cols, cmpRows, { total: { brand: 'Итого', category: '', gender: '', ...tot }, flag: (r) => (r.ofPlan ?? 100) < 90 || r.missingCost, onRow: (r) => `/dd/brands?brand=${r.brandId}` })}
    <p class="mx-muted">Строка ведёт в Deep Dive: Brands. Отстающие от плана строки — наверху.</p></details>`;
  const excCard = card('Исключения по брендам и подтверждениям', `${excList}${gap}${cmp}`, { extra: tag(`${exc.length}`, exc.length ? 'warn' : '') });

  // 4. Delivery Release readiness (status and reason only — no bank balances live here)
  const groups = [['ready', 'Готово', 'good'], ['waiting_finance', 'Ждём Finance', 'warn'], ['held', 'Удержано', 'bad']];
  const relCols = groups.map(([s, label, kind]) => {
    const items = releases.filter((r) => r.status === s).sort((a, b) => a.buyerPriority - b.buyerPriority);
    return `<div><div class="mx-row" style="margin-bottom:6px">${tag(label, kind)}<b>${items.length}</b></div>${items.length ? `<ul class="mx-list">${items.map((r) => `<li>
      <b>${esc(r.id)}</b> · ${esc(fmt.brand(r.brand))} · заказ ${esc(r.order)}<br>
      <span class="mx-muted">Приоритет байера ${r.buyerPriority} · срок ${dmy(r.due)} · обязательство ${fmt.eur(r.commitment)} по себестоимости, без НДС</span><br>
      Зачем: ${esc(r.effect)}${r.hold ? `<br><span style="color:var(--mx-bad)">Причина удержания: ${esc(r.hold)}</span>` : ''}
      ${s === 'waiting_finance' ? '<br><span class="mx-muted">Ждём подтверждения платёжной готовности от Finance</span>' : ''}</li>`).join('')}</ul>` : noOps('Партий в этом статусе нет')}</div>`;
  }).join('');
  const relCard = card('Готовность релиза поставки (Delivery Release)', `<div class="mx-status" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">${relCols}</div>
    <p class="mx-muted" style="margin:8px 0 0">Байер видит статус и причину. Остатки на счетах компании и платёжные реквизиты на этом экране не загружаются (нет прав).</p>
    <div class="mx-actions">${linkIf(role, '/release', 'Открыть Delivery Release')}</div>`);

  // Simple: independent «Приоритеты» block (up to 3 + «Показать всё»); nothing is removed below.
  let prio = '';
  if (simple) {
    const items = [];
    if (c) items.push(`${tag('Заказ', 'bad')} ${esc(c.order?.id ?? fmt.brand(c.b.brand))}: сократить строку ${esc(c.dup?.no ?? '—')} — ${fmt.eur(c.lineCost)}; срок ${c.dec ? dmy(c.dec.due) : '—'}`);
    items.push(`${tag('OTB')} Остаток ${eurS(remaining)} (по брендам ${eurS(brandFree)}, резерв ${fmt.eur(otb.reserve)})`);
    for (const e of exc.filter((x) => x.sev >= 2 && !x.t.startsWith('Дубль'))) items.push(`${tag(e.t, e.kind)} ${esc(e.text)}`);
    for (const r of releases.filter((x) => x.status !== 'ready')) items.push(`${tag(r.status === 'held' ? 'Удержано' : 'Ждём Finance', r.status === 'held' ? 'bad' : 'warn')} ${esc(r.id)}: ${esc(r.hold ?? r.effect)}`);
    prio = card('Приоритеты', `<ol class="mx-list" data-prio>${items.map((t, i) => `<li ${i >= 3 ? 'hidden data-more' : ''}>${t}</li>`).join('')}</ol>
      ${items.length > 3 ? `<div class="mx-actions">${btn(`Показать всё (${items.length})`, 'data-showall')}</div>` : ''}`, { hero: true });
  }

  const html = screen({ title: 'Buying Home', question: 'Где менять заказ, что пополнить и что не покупать?',
    crumbs: `Maison Solaris · Сезон ${AS_OF.season} · ${asOfNote}`,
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
  const statuses = (b, limit, reserve, limitLabel = 'Утверждённый лимит') => [
    [limitLabel, limit, 'accent'], ['Заказано', b.ordered, b.ordered > limit ? 'bad' : 'info'], ['Подтверждено', b.confirmed, b.confirmed > limit ? 'bad' : 'info'],
    ['Принято', b.received, 'good'], ['Отменено', b.cancelled, 'line'], ['Предложено (черновик)', b.proposed, 'warn'],
    ['Свободный остаток', limit - b.ordered, limit - b.ordered < 0 ? 'bad' : 'good'], ...(reserve != null ? [['Резерв (не распределён)', reserve, 'dim']] : []),
  ];
  const company = { ordered: sum(otb.brands, (b) => b.ordered), confirmed: sum(otb.brands, (b) => b.confirmed), received: sum(otb.brands, (b) => b.received),
    cancelled: sum(otb.brands, (b) => b.cancelled), proposed: sum(otb.brands, (b) => b.proposed) };
  const brandLimits = sum(otb.brands, (b) => b.limit);
  const barBlock = (title, b, limit, reserve, limitLabel) => `<div><h4 style="margin:0 0 6px">${esc(title)}</h4>${statuses(b, limit, reserve, limitLabel).map(([label, v, kind]) => `
    <div style="margin-bottom:6px"><div class="mx-row"><span class="mx-muted">${esc(label)}${label.startsWith('Предложено') ? ` ${T.draft}` : ''}</span><b>${v === 0 && label.startsWith('Предложено') ? `${fmt.eur(0)} <span class="mx-muted">черновиков нет</span>` : eurS(v)}</b></div>
    ${bar(Math.abs(v), Math.max(limit, b.ordered), kind === 'line' || kind === 'dim' ? 'dim' : kind)}</div>`).join('')}</div>`;
  const bars = card(`План сезона ${otb.season}: статусы обязательств`, `${grid([
    barBlock('Компания', company, brandLimits, otb.reserve, 'Утверждённые лимиты брендов'),
    ...otb.brands.map((b) => barBlock(fmt.brand(b.brand), b, b.limit)),
  ].join(''))}<p class="mx-muted" style="margin:8px 0 0">Все суммы ${'по себестоимости, без НДС'}, ${otb.currency}. Утверждённый лимит компании ${fmt.eur(otb.approvedLimit)} = лимиты брендов ${fmt.eur(brandLimits)} + резерв ${fmt.eur(otb.reserve)}. «Заказано» включает подтверждённое; принятое и отменённое показаны отдельно и не суммируются.</p>`, { extra: T.fact });

  // Brand table with the limit-breach flag
  const hist = noSource('история категории прошлых сезонов', 'Connect & Data Trust');
  const bRows = otb.brands.map((b) => ({ id: b.brand, brand: fmt.brand(b.brand), limit: b.limit, ordered: b.ordered, confirmed: b.confirmed, received: b.received,
    cancelled: b.cancelled, proposed: b.proposed, free: b.limit - b.ordered, unconfirmed: b.ordered - b.confirmed,
    flag: b.ordered > b.limit || b.confirmed > b.limit ? `Выше лимита на ${fmt.eur(Math.max(b.ordered, b.confirmed) - b.limit)}` : null }));
  const bTable = card('Бренды: расхождение с лимитом', `${table([
    { key: 'brand', label: 'Бренд' }, { key: 'limit', label: 'Лимит', num: true, fmt: eur }, { key: 'ordered', label: 'Заказано', num: true, fmt: eur },
    { key: 'confirmed', label: 'Подтверждено', num: true, fmt: eur }, { key: 'unconfirmed', label: 'Не подтверждено', num: true, fmt: eur },
    { key: 'received', label: 'Принято', num: true, fmt: eur }, { key: 'cancelled', label: 'Отменено', num: true, fmt: eur },
    { key: 'proposed', label: 'Предложено (черновик)', num: true, fmt: eur }, { key: 'free', label: 'Свободный остаток', num: true, fmt: eurS },
    { key: 'flag', label: 'Флаг', fmt: (v) => (v ? tag(v, 'bad') : tag('в лимите', 'good')) }, { key: 'hist', label: 'История категории', always: true, fmt: () => hist },
  ], bRows, { flag: (r) => !!r.flag, onRow: (r) => `/dd/otb?brand=${r.id}` })}
    <p class="mx-muted">По себестоимости, без НДС. Строка → Deep Dive: Open-to-Buy (бренд → заказ → строка).</p>`);

  // Order lines of the case
  let linesCard = '';
  if (c?.order) {
    const lr = c.order.lines.map((l) => ({ ...l, total: l.units * l.cost, retailTotal: l.units * l.retail }));
    linesCard = card(`Заказ ${c.order.id}: строки`, `${table([
      { key: 'no', label: '№' }, { key: 'style', label: 'Модель' }, { key: 'sizes', label: 'Размеры' }, { key: 'units', label: 'Ед.', num: true },
      { key: 'cost', label: 'Цена закупки, без НДС', num: true, fmt: (v) => (v === undefined ? '' : eur(v)) }, { key: 'total', label: 'Сумма закупки, без НДС', num: true, fmt: eur },
      { key: 'retailTotal', label: 'Розница, с НДС', num: true, fmt: eur }, { key: 'note', label: 'Примечание', fmt: (v, r) => (r.duplicate ? tag(v ?? 'Дубль', 'bad') : esc(v ?? '')) },
    ], lr, { total: { no: 'Итого', style: '', sizes: '', note: '', units: sum(lr, (l) => l.units), total: sum(lr, (l) => l.total), retailTotal: sum(lr, (l) => l.retailTotal) }, flag: (r) => r.duplicate, onRow: () => `/dd/otb?order=${c.order.id}` })}
      <p class="mx-muted">Закупочная база (без НДС) и розничная база (с НДС) — разные колонки, не суммируются.</p>`);
  }

  // Scenario panel: Принять / Сократить / Перераспределить / Оставить резерв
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
    const sched = rel.length ? rel.map((r) => `${esc(r.order)}: ${fmt.eur(r.commitment)} к ${dmy(r.due)} (${r.status === 'held' ? 'удержано' : r.status === 'waiting_finance' ? 'ждём Finance' : 'готово'})`).join('; ') : noOps('Релизов бренда нет');
    const col = (id, title, lines, assume, verdict, kind) => `<div data-scen="${id}">
      <label class="mx-row" style="cursor:pointer"><b>${esc(title)}</b><input type="radio" name="otb-scen" value="${id}" aria-label="${esc(title)}"></label>
      <div class="mx-fact">${lines.map((l) => `<div class="mx-row"><span class="mx-muted">${l[0]}</span><b>${l[1]}</b></div>`).join('')}</div>
      <p class="mx-muted" style="margin:4px 0">Допущения: ${assume}</p>${tag(verdict, kind)}</div>`;
    const cut = c.lineCost;
    scen = card(`Сценарии: ${fmt.brand(c.b.brand)} — как вернуться в лимит`, `<div class="mx-scen">
      ${col('accept', 'Принять', [['Подтверждено после', fmt.eur(c.b.confirmed)], ['Лимит бренда', `${fmt.eur(c.b.limit)} → ${fmt.eur(c.b.confirmed)}`], ['Резерв после', fmt.eur(otb.reserve - c.over)], ['Обязательства', `+0; строка ${c.dup.no} остаётся (${fmt.eur(cut)})`]],
        `превышение ${fmt.eur(c.over)} покрывается из резерва; повышение лимита утверждает Owner`, otb.reserve >= c.over ? 'В пределах резерва' : 'Резерва не хватает', otb.reserve >= c.over ? 'warn' : 'bad')}
      ${col('cut', 'Сократить', [['Подтверждено после', fmt.eur(c.b.confirmed - cut)], ['Лимит бренда', fmt.eur(c.b.limit)], [gapLeft ? 'Остаётся превышение' : 'Запас до лимита', fmt.eur(Math.abs(c.afterCut))], ['Обязательства', `−${fmt.eur(cut)} (строка ${c.dup.no})`]],
        `бренд принимает отмену строки ${c.dup.no} без штрафа (условия не подтверждены)`, gapLeft ? `Ещё выше лимита на ${fmt.eur(gapLeft)}` : 'В лимите', gapLeft ? 'warn' : 'good')}
      ${col('move', 'Перераспределить', [['Подтверждено после', fmt.eur(c.b.confirmed - cut)], ['Лимит бренда', `${fmt.eur(c.b.limit)} → ${fmt.eur(c.b.limit + gapLeft)}`], [donor ? `Свободный остаток ${fmt.brand(donor.brand)}` : 'Донор', donor ? `${fmt.eur(donorFree)} → ${fmt.eur(donorFree - gapLeft)}` : '—'], ['Обязательства', `−${fmt.eur(cut)}; бюджет +${fmt.eur(gapLeft)} между брендами`]],
        `сокращение строки ${c.dup.no} + перенос ${fmt.eur(gapLeft)} свободного остатка ${donor ? fmt.brand(donor.brand) : '—'}; донору хватает лимита на открытые позиции`, donor && donorFree >= gapLeft ? 'В лимите, резерв цел' : 'Нет донора', donor && donorFree >= gapLeft ? 'good' : 'bad')}
      ${col('reserve', 'Оставить резерв', [['Подтверждено после', fmt.eur(c.b.confirmed - cut - (slow ? slowUnits * slow.cost : 0))], ['Резерв', `${fmt.eur(otb.reserve)} без изменений`], ['Доп. сокращение', slow && gapLeft ? `строка ${slow.no} ${esc(slow.style)}: ${slowUnits} × ${fmt.eur(slow.cost)} = ${fmt.eur(slowUnits * slow.cost)}` : '—'], ['Обязательства', `−${fmt.eur(cut + (slow ? slowUnits * slow.cost : 0))}`]],
        slow ? `${esc(slow.style)} — самая медленная из оставшихся строк: продано ${slow.sold} ед., на остатке ${slow.onHand} ед. (факт)` : 'других строк нет', 'В лимите, резерв цел', 'good')}
    </div>
    <p class="mx-muted" style="margin:8px 0 0">График обязательств бренда (Delivery Release, без балансов банка): ${sched}. Даты платежей по ${esc(c.order.id)} подтверждает Finance.</p>
    <div class="mx-card mx-ask" style="margin-top:10px"><b>Atlas: почему это критично</b>
      <ul style="margin:6px 0"><li>Подтверждено ${fmt.eur(c.b.confirmed)} при лимите ${fmt.eur(c.b.limit)}: обязательства бренда уже выше утверждённого бюджета (факт).</li>
      <li>Строка ${c.dup.no} повторяет модель строки ${c.orig?.no ?? '—'} (${esc(c.dup.style)}), а не добавляет ассортимент (факт).</li>
      <li>История уценок категории: ${hist}</li>
      <li>Atlas сравнивает варианты и готовит черновик; утверждает ${esc(fmt.person(c.dec?.approver ?? otb.approvedBy))}.</li></ul></div>
    <p data-scen-out class="mx-muted">Сценарий не выбран.</p>
    <div class="mx-actions">
      ${can(role, 'approveDecisions') ? link('/decisions', `Открыть решение ${c.dec?.id ?? ''} на утверждение`, 'mx-btn mx-primary') : role === 'buyer' ? link('/decisions', 'Отправить Владельцу на утверждение', 'mx-btn mx-primary') : '<span class="mx-muted">Finance подтверждает график обязательств; бюджет утверждает Owner.</span>'}
      ${linkIf(role, `/dd/otb?brand=${c.b.brand}`, 'Строки в Deep Dive: Open-to-Buy')}
    </div>`, { hero: true, extra: T.fc });
  } else scen = card('Сценарии', noOps('Превышений лимита нет — сравнивать нечего'));

  const html = screen({ title: 'Buying / Open-to-Buy', question: 'Сколько ещё можно купить в сезоне, где запрос бренда расходится с лимитом и как перераспределить бюджет?',
    crumbs: `<a href="#/buying">Buying Home</a> → Open-to-Buy · ${asOfNote}`,
    body: `${bars}${gap}${bTable}${gap}${scen}${gap}${linesCard}` });
  return { html, bind(root) {
    bindRows(root);
    root.querySelectorAll('input[name="otb-scen"]').forEach((r) => r.addEventListener('change', () => {
      const t = r.closest('[data-scen]').querySelector('b').textContent;
      root.querySelector('[data-scen-out]').textContent = `Выбран сценарий «${t}» — будет приложен к черновику решения. Ничего не изменено до утверждения Owner.`;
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
  const riskLabel = { stuck: ['Застревает до скидок', 'bad'], short: ['Дефицит до скидок', 'warn'], ok: ['В норме', 'good'] };

  // Risk matrix: brands (remaining time to markdown start) × risk (pace vs stock), fact and forecast in separate columns.
  const bRows = brands.map((b) => {
    const ns = nodes.filter((n) => n.brand === b.id); const sold = sum(ns, (n) => n.sold); const avail = sum(ns, (n) => n.avail); const onHand = sum(ns, (n) => n.onHand);
    const fcSold = sum(ns, (n) => n.fcSold);
    return { id: b.id, brand: b.name, sold, onHand, avail, st: pctOf(sold, sold + onHand), from: b.markdownFrom, wl: weeksUntil(b.markdownFrom), pace: sold / ASSUMED_WEEKS, fcSold, fcLeft: avail - fcSold };
  }).filter((r) => r.sold || r.onHand);
  const mHead = `<tr><th></th>${bRows.map((r) => `<th>${esc(r.brand)}<br><span class="mx-muted">скидки с ${dmy(r.from)} · ${n1(r.wl)} нед.</span></th>`).join('')}</tr>`;
  const mBody = Object.entries(riskLabel).map(([k, [label, kind]]) => `<tr><td>${tag(label, kind)}</td>${bRows.map((r) => {
    const ns = nodes.filter((n) => n.brand === r.id && n.risk === k);
    return `<td>${ns.length ? ns.map((n) => `<div>${esc(n.style)} · ${esc(storeName(n.store))} <span class="mx-muted">${n.avail} ед.</span></div>`).join('') : '<span class="mx-muted">—</span>'}</td>`;
  }).join('')}</tr>`).join('');
  const matrix = card('Матрица риска: темп продаж против времени до старта скидок', `
    <div class="mx-scroll"><table class="mx-table"><thead>${mHead}</thead><tbody>${mBody}</tbody></table></div>
    <p class="mx-muted">Отнесение к риску — прогноз; ${PACE_NOTE}. Без даты старта скидок бренда показывались бы только факт и остаток.</p>
    ${table([
      { key: 'brand', label: 'Бренд' }, { key: 'sold', label: 'Продано, ед. (факт, нетто возвратов)', num: true }, { key: 'onHand', label: 'На руках, ед. (факт)', num: true },
      { key: 'st', label: 'Sell-through (факт)', num: true, fmt: (v) => fmt.pct(v) }, { key: 'wl', label: 'Недель до скидок', num: true, fmt: (v) => n1(v) },
      { key: 'pace', label: 'Темп, ед./нед. (оценка)', num: true, fmt: (v) => n1(v) }, { key: 'fcSold', label: 'Продажи до скидок (прогноз)', num: true },
      { key: 'fcLeft', label: 'Остаток к скидкам (прогноз)', num: true },
    ], bRows, { flag: (r) => r.fcLeft > r.avail / 2, onRow: (r) => `/dd/brands?brand=${r.id}` })}`, { extra: `${T.fact} ${T.fc}` });

  // Ranked problem nodes brand → model → store
  const ranked = nodes.filter((n) => n.risk !== 'ok').sort((a, b) => (b.risk === 'stuck') - (a.risk === 'stuck') || b.leftover - a.leftover || (a.cover ?? 99) - (b.cover ?? 99));
  const incoming = (n) => shipments.filter((s) => s.store === n.store && s.brand === n.brand && s.stage !== 'available');
  const nodeLi = (n) => {
    const [label, kind] = riskLabel[n.risk];
    const twin = nodes.find((x) => x.style === n.style && x.store !== n.store);
    const sizes = n.sizes.map((s) => `${esc(s.size)}: ${s.available}${s.inTransit ? ` (+${s.inTransit} в пути)` : ''}${s.receiving ? ` (+${s.receiving} на приёмке)` : ''}${s.reserved ? ` (${s.reserved} отложено)` : ''}`).join(' · ') || '<span class="mx-muted">нет размеров на остатке</span>';
    const ship = incoming(n);
    return `<li><div class="mx-row"><span>${esc(fmt.brand(n.brand))} → <b>${esc(n.st.name)}</b> → ${esc(storeName(n.store))}</span>${tag(label, kind)}</div>
      <div class="mx-muted">Факт: продано ${n.sold} ед.${n.returned ? ` (возвратов ${n.returned})` : ''}, доступно ${n.avail} ед. · Размеры: ${sizes}</div>
      <div class="mx-muted">Приёмка: ${ship.length ? ship.map((s) => `${esc(s.id)} — ${esc(STAGE[s.stage] ?? s.stage)}`).join(', ') : 'поставок в пути нет'} · Запас: ${n.cover == null ? 'Недостаточно истории' : `${n1(n.cover)} нед.`} (оценка) · Прогноз остатка к скидкам ${dmy(brandRec(n.brand).markdownFrom)}: ${n.leftover} ед.</div>
      ${twin ? `<div class="mx-muted">Сравнение: ${esc(storeName(twin.store))} — продано ${twin.sold} ед., доступно ${twin.avail} ед. (факт)</div>` : ''}
      <div class="mx-actions">${linkIf(role, `/dd/stock?style=${n.style}`, 'Размеры в Deep Dive: Stock')}${linkIf(role, `/dd/brands?brand=${n.brand}`, 'Deep Dive: Brands')}</div></li>`;
  };
  const list = card('Проблемные узлы: бренд → модель → магазин', ranked.length ? `<ol class="mx-list">${ranked.map(nodeLi).join('')}</ol>` : noOps('Проблемных узлов нет'), { extra: tag(`${ranked.length}`, ranked.length ? 'warn' : '') });

  // Atlas: commercial hierarchy — replenish, transfer, client work, only then markdown.
  const top = ranked.find((n) => n.risk === 'stuck') ?? ranked[0];
  let atlasCard = '';
  if (top) {
    const twin = nodes.find((x) => x.style === top.style && x.store !== top.store);
    const shortAll = nodes.filter((x) => x.risk === 'short'); const shortHere = (shortAll.some((x) => x.style === top.style) ? shortAll.filter((x) => x.style === top.style) : shortAll).slice(0, 3);
    const d = decisions.find((x) => x.title.includes(top.style) && x.status !== 'verified');
    const steps = [
      ['1. Пополнение', top.risk === 'short' ? `Проверить пополнение ${esc(top.style)} в ${esc(storeName(top.store))}: в пути ${top.inTransit} ед., на приёмке ${top.receiving} ед.`
        : shortHere.length ? `Пополнять ${esc(top.style)} в ${esc(storeName(top.store))} не нужно; дефицит есть в: ${shortHere.map((x) => `${esc(x.style)} · ${esc(storeName(x.store))} (в пути ${x.inTransit})`).join(', ')}` : 'Пополнение не требуется'],
      ['2. Межмагазинный перенос', twin && twin.pace > top.pace ? `Перенести из ${esc(storeName(top.store))} в ${esc(storeName(twin.store))}: там продано ${twin.sold} ед. против ${top.sold}${d ? ` · решение ${esc(d.id)} — ${esc(statusLabel[d.status])}` : ''}`
        : own ? 'Второй магазин вне вашей зоны — перенос оценивает байер' : 'Магазина с более высоким темпом нет'],
      ['3. Клиентская работа', top.avail ? `Сигнал продавцам ${esc(storeName(top.store))} по размерам ${top.sizes.filter((s) => s.available).map((s) => esc(s.size)).join(', ')} — без автоотправки` : 'Доступных единиц нет — сигнал продавцам только после приёмки (Delivery Match)'],
      ['4. Intelligent Markdown', `Только если шаги 1–3 не закрывают риск; скидки бренда не раньше ${dmy(brandRec(top.brand).markdownFrom)}, не глубже ${brandRec(top.brand).markdownFloorPct}%`],
    ];
    atlasCard = `<div class="mx-card mx-ask"><div class="mx-row"><b>Atlas: что делать с ${esc(top.st.name)} · ${esc(storeName(top.store))}</b><span class="mx-muted">в порядке коммерческой иерархии</span></div>
      <dl>${steps.map(([t, v]) => `<dt>${t}</dt><dd>${v}</dd>`).join('')}</dl>
      <p class="mx-muted">Atlas готовит черновик; решают байер и владелец. Atlas не утверждает.</p>
      <div class="mx-actions">${linkIf(role, `/dd/brands?brand=${top.brand}`, 'Проверить в Deep Dive: Brands')}${linkIf(role, `/dd/stock?style=${top.style}`, 'Проверить размеры в Deep Dive: Stock')}${d ? link('/decisions', `Открыть ${d.id}`) : ''}${linkIf(role, '/markdown', 'Передать в Intelligent Markdown')}</div></div>`;
  }

  const html = screen({ title: 'Season Progress', question: 'Где сезон отклоняется от плана и где ещё можно успеть исправить ситуацию до скидок?',
    crumbs: `${own ? `${tag(`Только ваш магазин: ${STORES.filter((s) => read(role, 'stores').some((x) => x.id === s.id)).map((s) => s.name).join(', ')}`, 'info')} · ` : `<a href="#/buying">Buying Home</a> → `}Season Progress · ${asOfNote}`,
    body: `${matrix}${gap}${grid(`${list}${atlasCard}`, 'repeat(auto-fit,minmax(340px,1fr))')}
      <p class="mx-muted">Темп — ${PACE_NOTE}. Факт (продано, остаток) и прогноз (продажи и остаток к скидкам) подписаны отдельно.</p>` });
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
    const units = row?.available ?? 0;
    const paceIn = (store) => { const s = sales.find((x) => x.style === it.style && x.store === store); const ret = s ? Math.round(s.returnsInclVat / st.retail) : 0; return { sold: s ? s.units - ret : 0, pace: s ? (s.units - ret) / ASSUMED_WEEKS : 0 }; };
    const here = paceIn(it.store);
    const other = STORES.filter((s) => s.id !== it.store).map((s) => ({ id: s.id, ...paceIn(s.id) })).sort((a, b) => b.pace - a.pace)[0];
    const wl = weeksUntil(br.markdownFrom);
    const netUnit = fmt.netOf(st.retail); const cost = st.cost; const gpUnit = netUnit - cost;
    const mdRetail = Math.round(st.retail * (100 - br.markdownFloorPct) / 100); const mdNet = fmt.netOf(mdRetail); const mdGp = mdNet - cost;
    const fc = (sold) => ({ sold, gp: sold * gpUnit, left: units - sold, money: sold * netUnit, leftCost: (units - sold) * cost });
    const hold = fc(Math.min(units, Math.floor(here.pace * wl)));
    const move = fc(Math.min(units, Math.floor(other.pace * Math.max(0, wl - TRANSFER_WEEKS))));
    const offer = fc(Math.min(units, hold.sold + 1));
    const fact = (extra = []) => `<div class="mx-fact">${T.fact}
      ${[['Остаток', `${units} ед. (${esc(storeName(it.store))}, р. ${esc(it.size)})`], ['Темп модели', `${n1(here.pace)} ед./нед. · продано ${here.sold}`], ['До старта скидок бренда', `${n1(wl)} нед.`],
        ['Конец сезона', noSource('дата окончания сезона')], ['Ограничение бренда', `не раньше ${dmy(br.markdownFrom)}, не глубже ${br.markdownFloorPct}%`], ...extra]
        .map(([k, v]) => `<div class="mx-row"><span class="mx-muted">${k}</span><span>${v}</span></div>`).join('')}</div>`;
    const cons = (f, assume) => `${T.fc}${[['Продажи', `${f.sold} ед.`], ['Валовая прибыль, без НДС', fmt.eur(f.gp)], ['Остаток', `${f.left} ед. · ${fmt.eur(f.leftCost)} по себестоимости`], ['Деньги (выручка без НДС)', fmt.eur(f.money)]]
      .map(([k, v]) => `<div class="mx-row"><span class="mx-muted">${k}</span><b>${v}</b></div>`).join('')}<p class="mx-muted" style="margin:4px 0 0">Допущение: ${assume}</p>`;
    const scen = `<div class="mx-scen">
      <div><b>Держать цену</b>${fact()}${cons(hold, `темп ${n1(here.pace)} ед./нед. сохраняется ${n1(wl)} нед.; округление вниз; ${PACE_NOTE}`)}</div>
      <div><b>Переместить → ${esc(storeName(other.id))}</b>${fact([[`Темп в ${esc(storeName(other.id))}`, `${n1(other.pace)} ед./нед. · продано ${other.sold}`]])}${cons(move, `перемещение занимает ${TRANSFER_WEEKS} нед.; темп модели в ${esc(storeName(other.id))} переносится на этот размер; затраты на перемещение — нет источника`)}</div>
      <div><b>Адресно предложить</b>${fact()}${cons(offer, `базовый темп + 1 ед. от клиентской работы (оценка байера); клиентская база байеру не видна — продавцам уходит только сигнал, без автоотправки`)}</div>
      <div data-md-cut="${idx}"><b>Уценить на ${br.markdownFloorPct}%</b>${fact([['Цена после уценки', `${fmt.eur(mdRetail)} с НДС · ${fmt.eur(mdNet)} без НДС`], ['ВП на единицу', `${fmt.eur(mdGp)} без НДС (полная цена: ${fmt.eur(gpUnit)})`]])}
        ${T.fc}<p style="margin:4px 0"><span class="mx-state">Недостаточно данных для оценки эластичности — нужна оценка байера</span></p>
        <label class="mx-muted">Оценка байера, ед. продаж после ${dmy(br.markdownFrom)}<input class="mx-input" type="number" min="0" max="${units}" data-est="${idx}" data-gp="${mdGp}" data-net="${mdNet}" data-cost="${cost}" data-units="${units}"></label>
        <div data-est-out="${idx}" class="mx-muted">Введите оценку, чтобы увидеть прогноз ВП и денег.</div>
        <p class="mx-muted" style="margin:4px 0 0">Раньше ${dmy(br.markdownFrom)} уценка запрещена условиями бренда.</p></div>
    </div>`;
    const best = [['hold', hold], ['move', move], ['offer', offer]].sort((a, b) => b[1].gp - a[1].gp)[0];
    const names = { hold: 'Держать цену', move: 'Переместить', offer: 'Адресно предложить', cut: 'Уценить' };
    return card(`${st.name} · р. ${it.size} · ${storeName(it.store)}`, `${scen}
      <div class="mx-card mx-ask" style="margin-top:10px">Atlas: при ограничениях ${esc(br.name)} наибольшая прогнозная ВП до старта скидок — «${names[best[0]]}» (${fmt.eur(best[1].gp)} без НДС, ${best[1].left} ед. остаётся). Уценка до ${dmy(br.markdownFrom)} недоступна. Atlas готовит черновик и не утверждает.</div>
      <div class="mx-row" style="margin-top:10px;align-items:flex-end">
        <label>Сценарий<select class="mx-input" data-pick="${idx}">${Object.entries(names).map(([k, v]) => `<option value="${k}" ${k === best[0] ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>Дата перепроверки <b style="color:var(--mx-bad)">*</b><input class="mx-input" type="date" required data-recheck="${idx}" min="${SNAP_DAY}"></label>
        <div class="mx-actions">${approver ? btn('Утвердить решение', `data-approve="${idx}" data-item="${esc(`${it.style}-${it.size}-${it.store}`)}"`, true) : btn('Передать на утверждение', `data-handoff="${idx}"`, true)}
          ${linkIf(role, `/dd/stock?style=${it.style}`, 'Размеры: Deep Dive Stock')}${linkIf(role, `/dd/sales?style=${it.style}&store=${it.store}`, 'История и себестоимость: Deep Dive Sales & Margin')}</div>
      </div><p data-md-out="${idx}" class="mx-muted"></p>`, { extra: tag(`ВП ед. ${fmt.eur(gpUnit)} без НДС`, 'info') });
  });

  const html = screen({ title: 'Intelligent Markdown', question: 'Подождать на полной цене, перенести товар, адресно предложить клиентам или уценить?',
    crumbs: `<a href="#/buying">Buying Home</a> → <a href="#/season">Season Progress</a> → Intelligent Markdown · ${asOfNote}`,
    body: `<div class="mx-card"><div class="mx-row"><b>Цена не меняется автоматически.</b><span class="mx-muted">Утверждённая уценка — запись решения; цену меняет человек. Уценку утверждает только Owner. Клиентское предложение уходит продавцам только как сигнал.</span></div></div>${gap}
      ${items.join(gap)}<p class="mx-muted">Над пунктирной линией — фактическая база; ниже — прогнозные последствия с допущениями. Суммы без НДС, если не указано «с НДС».</p>` });
  return { html, bind(root, bctx) {
    root.querySelectorAll('[data-est]').forEach((inp) => inp.addEventListener('input', () => {
      const out = root.querySelector(`[data-est-out="${inp.dataset.est}"]`); const v = Number(inp.value); const u = Number(inp.dataset.units);
      if (inp.value === '' || !(v >= 0)) { out.textContent = 'Введите оценку, чтобы увидеть прогноз ВП и денег.'; return; }
      const sold = Math.min(u, Math.floor(v));
      out.textContent = `Прогноз (оценка байера): ${sold} ед. · ВП ${fmt.eur(sold * Number(inp.dataset.gp))} без НДС · деньги ${fmt.eur(sold * Number(inp.dataset.net))} без НДС · остаток ${u - sold} ед. (${fmt.eur((u - sold) * Number(inp.dataset.cost))} по себестоимости)`;
    }));
    root.querySelectorAll('[data-handoff]').forEach((b) => b.addEventListener('click', () => {
      const i = b.dataset.handoff; const out = root.querySelector(`[data-md-out="${i}"]`);
      if (!root.querySelector(`[data-recheck="${i}"]`).value) { out.innerHTML = '<span class="mx-state mx-noacc">Нужна дата перепроверки — без неё пакет не передаётся на утверждение</span>'; return; }
      location.hash = '/decisions';
    }));
    root.querySelectorAll('[data-approve]').forEach((b) => b.addEventListener('click', () => {
      const i = b.dataset.approve; const out = root.querySelector(`[data-md-out="${i}"]`);
      const recheckDate = root.querySelector(`[data-recheck="${i}"]`).value; const scenario = root.querySelector(`[data-pick="${i}"]`).value;
      try {
        const r = approveMarkdown(bctx.role, { id: b.dataset.item, scenario, recheckDate });
        out.innerHTML = `${tag('Утверждено', 'good')} ${esc(scenario)} · перепроверка ${esc(dmy(r.recheckDate))} · цена не изменена (priceChanged: ${r.priceChanged}). Исполнение — задачей человеку.`;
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
  const total = { brand: 'Итого (без строк расхождения)', ...aggSales(complete), stockUnits: sum(stockKnown, (x) => x.onHand), stockCost: sum(stockKnown, (x) => x.valueCostNet) };
  const cols = [
    { key: 'brand', label: 'Бренд' }, { key: 'category', label: 'Категория' },
    { key: 'grossNet', label: 'По полной цене, без НДС', num: true, fmt: eur },
    { key: 'discountNet', label: 'Фактические скидки, без НДС', num: true, fmt: eur },
    { key: 'returnsNet', label: 'Возвраты, без НДС', num: true, fmt: eur },
    { key: 'net', label: 'Чистые продажи, без НДС', num: true, fmt: eur },
    { key: 'cogs', label: 'Себестоимость проданного', num: true, fmt: eur },
    { key: 'gp', label: 'Реализованная ВП (факт)', num: true, fmt: eur },
    { key: 'gm', label: 'ВМ (факт)', num: true, fmt: (v) => fmt.pct(v) },
    { key: 'stockUnits', label: 'Нераспродано, ед.', num: true },
    { key: 'stockCost', label: 'Нераспродано, по себестоимости', num: true, fmt: eur },
  ];
  const disc = missing.length || stockMissing.length ? `<ul class="mx-list">${[...new Set([...missing.map((r) => r.style), ...stockMissing.map((x) => x.style)])].map((s) => {
    const st = styles.find((x) => x.id === s); const ms = missing.filter((r) => r.style === s); const sm = stockMissing.filter((x) => x.style === s);
    return `<li>${tag('Расхождение', 'warn')} <b>${esc(st.name)}</b> (${esc(fmt.brand(st.brand))}, ${esc(st.category)}): чистые продажи ${eurNet(sum(ms, (r) => r.net))} (факт) · себестоимость: ${noSource('себестоимость в ERP', 'Connect & Data Trust')} · ВП не рассчитана · нераспродано ${sum(sm, (x) => x.onHand)} ед., стоимость по себестоимости не рассчитана</li>`;
  }).join('')}</ul>` : noOps('Позиций без себестоимости нет');

  const close = tryRead(role, 'close');
  const closeState = close.ok ? `Период ${esc(close.v.period)} не закрыт: открыто пунктов чек-листа ${close.v.checklist.filter((x) => x.state !== 'done').length} из ${close.v.checklist.length}`
    : `Период ${AS_OF.period} не закрыт · чек-лист закрытия: ${noAccess('закрытие периода (Finance / Owner)')}`;

  // Conclusions for the next OTB, computed from facts
  const nodes = seasonNodes(role);
  const concl = [];
  for (const style of new Set(nodes.map((n) => n.style))) {
    const ns = nodes.filter((n) => n.style === style); if (ns.length < 2) continue;
    const [lo, hi] = [...ns].sort((a, b) => a.sold - b.sold);
    if (hi.sold >= 3 * Math.max(1, lo.sold) && lo.onHand > hi.onHand) {
      const sz = lo.sizes.filter((s) => s.available > 0).map((s) => `${s.size}×${s.available}`).join(', ');
      concl.push(`${esc(lo.st.name)}: ${esc(storeName(lo.store))} продал ${lo.sold} ед. против ${hi.sold} в ${esc(storeName(hi.store))}, на остатке ${lo.onHand} ед. (${sz}). В следующем OTB сместить глубину этих размеров в ${esc(storeName(hi.store))} и сократить их в ${esc(storeName(lo.store))}.`);
    }
  }
  for (const r of sales) if (r.grossNet && r.discountNet / r.grossNet >= 0.15) concl.push(`${esc(r.name)} · ${esc(storeName(r.store))}: скидки ${fmt.eur(r.discountNet)} без НДС = ${n1(pctOf(r.discountNet, r.grossNet))}% продаж по полной цене — проверить ручные скидки до заказа следующего сезона.`);
  for (const b of new Set(complete.map((r) => r.brand))) { const a = aggSales(complete.filter((r) => r.brand === b)); concl.push(`${esc(fmt.brand(b))}: реализованная ВМ ${fmt.pct(a.gm)} (факт, ${n1(a.ofPlan)}% плана продаж) — ориентир для лимита OTB бренда.`); }
  for (const s of new Set(missing.map((r) => r.style))) concl.push(`${esc(s)}: нет себестоимости — не включать в OTB Plan до сверки с ERP.`);

  const html = screen({ title: 'Season Margin', question: 'Что сезон реально заработал и сколько капитала осталось заморожено в товаре?',
    crumbs: `<a href="#/buying">Buying Home</a> → Season Margin · ${asOfNote}`,
    body: `<div class="mx-card"><div class="mx-row">${T.prelim}<span class="mx-muted">${closeState}. Возвраты после среза могут изменить итог.</span></div></div>${gap}
      ${card(`Реализованный результат сезона ${AS_OF.season}: бренд × категория`, `${table(cols, rows, { total, onRow: (r) => `/dd/sales?brand=${r.brandId}` })}
        <p class="mx-muted">Чистые продажи = (по полной цене − скидки − возвраты), без НДС; НДС ${fmt.eur(sum(sales, (r) => r.vat))} показан отдельно и не входит. ВП — реализованная, факт; прогнозная ВП здесь не суммируется (см. Intelligent Markdown, подписана «прогноз»). Нераспроданный остаток — на руках, по себестоимости без НДС.</p>`, { extra: T.fact })}${gap}
      ${card('Строки расхождения: нет себестоимости', disc, { extra: tag(`${new Set([...missing, ...stockMissing].map((x) => x.style)).size}`, 'warn') })}${gap}
      ${card('Выводы для следующего OTB', `<ol class="mx-list">${concl.map((t) => `<li>${t}</li>`).join('')}</ol>
        <p class="mx-muted">Atlas сформулировал выводы по фактам этого экрана; утверждают Owner, Finance и байер (коммерческая часть).</p>
        <div class="mx-actions">${btn('Прикрепить к черновику следующего OTB Plan', 'data-attach', true)}${linkIf(role, '/otb', 'Открыть OTB')}${linkIf(role, '/dd/stock', 'Замороженный остаток: Deep Dive Stock')}</div>
        <p data-attach-out class="mx-muted"></p>`)}` });
  return { html, bind(root) {
    bindRows(root);
    root.querySelector('[data-attach]')?.addEventListener('click', (e) => {
      root.querySelector('[data-attach-out]').innerHTML = `${tag('Готовый черновик', 'info')} ${concl.length} вывод(ов) прикреплено к черновику OTB Plan следующего сезона [Проект]. Бюджет не изменён — утверждает Owner.`;
      e.currentTarget.disabled = true;
    });
  } };
}

// ---------------------------------------------------------------------------------------------------------------------
// /brand-network — Brand Network
// ---------------------------------------------------------------------------------------------------------------------
const ATTENTION_ORDER = ['Нужна встреча', 'Открытое расхождение', 'Срок шоурума'];

function brandNetwork(ctx) {
  const { role, params } = ctx;
  const net = read(role, 'brandNetwork'); const orders = read(role, 'orders'); const otb = read(role, 'otb');
  const shipments = read(role, 'shipments'); const invoices = read(role, 'invoices'); const styles = read(role, 'styles');
  const ranked = [...net].sort((a, b) => ATTENTION_ORDER.indexOf(a.attention) - ATTENTION_ORDER.indexOf(b.attention));
  const sel = ranked.find((x) => x.brand === params.brand) ?? ranked[0];
  const bid = sel.brand; const bn = fmt.brand(bid);
  const fresh = `<span class="mx-muted">актуально на ${dmy(AS_OF.snapshot)} ${AS_OF.snapshot.slice(11, 16)}</span>`;

  const list = card('Бренды по приоритету внимания', `<ul class="mx-list">${ranked.map((x) => `<li><div class="mx-row"><a href="#/brand-network?brand=${x.brand}" ${x.brand === bid ? 'aria-current="page"' : ''}><b>${esc(fmt.brand(x.brand))}</b></a>${tag(x.attention, x.attention === 'Открытое расхождение' ? 'bad' : 'warn')}</div>
    <div class="mx-muted">${x.items.map(esc).join(' · ')}</div></li>`).join('')}</ul>`);

  const bOrders = orders.filter((o) => o.brand === bid);
  const bOtb = otb.brands.find((x) => x.brand === bid);
  const bShip = shipments.filter((s) => s.brand === bid);
  const acts = bShip.flatMap((s) => s.lines.filter((l) => l.counted < l.expected).map((l) => ({ ship: s.id, order: s.order, act: s.discrepancyAct ?? null, sku: l.sku, expected: l.expected, counted: l.counted })));
  const bInv = invoices.filter((i) => i.supplier === bid);
  const dossier = card(`Досье: ${bn}`, `
    <h4 style="margin:0 0 4px">Договорённости ${fresh}</h4>
    ${sel.agreements.length ? `<ul class="mx-list">${sel.agreements.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : `<p class="mx-state">Договорённости не внесены — шаблон ручного ввода</p><textarea class="mx-input" rows="2" placeholder="Скидка не раньше … , не глубже … %; условия предоплаты …"></textarea>`}
    <h4 style="margin:10px 0 4px">Открытые заказы ${fresh}</h4>
    ${bOrders.length ? `<ul class="mx-list">${bOrders.map((o) => `<li class="mx-row"><span><b>${esc(o.id)}</b> · строк: ${o.lines.length} · ${fmt.eur(sum(o.lines, (l) => l.units * l.cost))} по себестоимости, без НДС${o.lines.some((l) => l.duplicate) ? ` ${tag('дубль строки', 'bad')}` : ''}</span>${linkIf(role, `/dd/otb?order=${o.id}`, 'Строки')}</li>`).join('')}</ul>` : noOps('Открытых заказов нет')}
    ${bOtb ? `<p class="mx-muted">OTB: заказано ${fmt.eur(bOtb.ordered)} при лимите ${fmt.eur(bOtb.limit)}${bOtb.ordered > bOtb.limit ? ` ${tag('выше лимита', 'bad')}` : ''}</p>` : ''}
    <h4 style="margin:10px 0 4px">Отгрузки ${fresh}</h4>
    ${bShip.length ? `<ul class="mx-list">${bShip.map((s) => `<li>${esc(s.id)} · заказ ${esc(s.order)} · ${esc(storeName(s.store))} · ${esc(STAGE[s.stage] ?? s.stage)} · срок ${dmy(s.due)}</li>`).join('')}</ul>` : noOps('Отгрузок нет')}
    <h4 style="margin:10px 0 4px">Расхождения ${fresh}</h4>
    ${acts.length ? `<ul class="mx-list">${acts.map((a) => `<li class="mx-row"><span>${tag('Приёмка', 'warn')} ${esc(a.act ?? 'акт не оформлен')} · ${esc(a.sku)}: ожидалось ${a.expected}, принято ${a.counted}</span>${linkIf(role, '/receiving', 'Акт в Receiving')}</li>`).join('')}</ul>` : noOps('Расхождений приёмки не зафиксировано')}
    ${bInv.length ? `<ul class="mx-list">${bInv.map((i) => `<li class="mx-row"><span>${tag('Счёт', i.status === 'matched' ? 'good' : 'bad')} ${esc(i.id)} · ${esc(INV[i.status] ?? i.status)}${i.reason ? ` · ${esc(i.reason)}` : ''}</span>${linkIf(role, `/dd/invoices?invoice=${i.id}`, 'Deep Dive: Supplier Invoices')}</li>`).join('')}</ul>` : noOps('Расхождений по счетам не зафиксировано')}
    ${sel.items.filter((t) => !acts.some((a) => a.act && t.includes(a.act))).length ? `<p class="mx-muted">Из досье: ${sel.items.map(esc).join(' · ')}</p>` : ''}`);

  // Data pack builder + mandatory preview «Что именно увидит бренд»
  const myStyles = styles.filter((s) => s.brand === bid).map((s) => s.id);
  const pack = [
    { id: 'orders', label: 'Строки открытых заказов (модель, размеры, ед.)', on: true, rows: bOrders.flatMap((o) => o.lines.map((l) => `${o.id} · ${l.no} · ${l.style} · ${l.sizes} · ${l.units} ед.`)) },
    { id: 'acts', label: 'Акты расхождения приёмки (SKU, ожидалось / принято)', on: true, rows: acts.map((a) => `${a.act ?? a.ship} · ${a.sku} · ${a.expected} / ${a.counted}`) },
    { id: 'ship', label: 'Статусы отгрузок (ID, заказ, этап, срок)', on: true, rows: bShip.map((s) => `${s.id} · ${s.order} · ${STAGE[s.stage] ?? s.stage} · ${dmy(s.due)}`) },
    { id: 'sellthru', label: 'Продано, ед. по моделям бренда (без цен и маржи)', on: false, rows: myStyles.map((id) => `${id} · ${sum(read(role, 'sales').filter((r) => r.style === id), (r) => r.units)} ед.`) },
  ];
  const others = BRANDS.filter((b) => b.id !== bid);
  const foreign = [...others.flatMap((b) => [b.name]), ...styles.filter((s) => s.brand !== bid).map((s) => s.id), ...orders.filter((o) => o.brand !== bid).map((o) => o.id)];
  const packText = JSON.stringify(pack.map((p) => p.rows));
  const leaks = foreign.filter((f) => packText.includes(f));
  const preview = card(`Что именно увидит бренд: ${bn}`, `
    <p style="margin:0 0 6px"><b>Аудитория:</b> внешний получатель — представитель ${esc(bn)} (контакт в макете не задан). Доступ к ORVUM бренду не выдаётся.</p>
    <div class="mx-grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">
      <div><h4 style="margin:0 0 6px">Конструктор пакета</h4>${pack.map((p) => `<label class="mx-row" style="justify-content:flex-start"><input type="checkbox" data-field="${p.id}" ${p.on ? 'checked' : ''}> ${esc(p.label)}</label>`).join('')}
        <p class="mx-muted">Никогда не входит: себестоимость, маржа, розничная выручка, клиенты, банковские данные, данные других брендов.</p></div>
      <div><h4 style="margin:0 0 6px">Предпросмотр: точный перечень полей</h4>${pack.map((p) => `<div data-prev="${p.id}" ${p.on ? '' : 'hidden'}><b>${esc(p.label)}</b>
        ${p.rows.length ? `<ul class="mx-list">${p.rows.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : noOps('Нет записей')}</div>`).join('')}</div>
    </div>
    <p>${leaks.length ? tag(`Проверка не пройдена: найдены данные другого бренда (${leaks.join(', ')})`, 'bad') : tag(`Проверка: данных других брендов (${others.map((b) => b.name).join(', ')}) в пакете нет`, 'good')}</p>
    <div class="mx-card mx-ask"><b>Atlas: бриф встречи</b><ul style="margin:6px 0">${sel.items.map((t) => `<li>${esc(t)}</li>`).join('')}${acts.map((a) => `<li>${esc(a.act ?? a.ship)}: ${esc(a.sku)} — недостача ${a.expected - a.counted} ед.</li>`).join('')}</ul>
      <textarea class="mx-input" rows="3" aria-label="Черновик письма">Добрый день! К встрече по ${bn}: ${acts.length ? `акты расхождения ${acts.map((a) => a.act ?? a.ship).join(', ')}` : 'открытые заказы'} и статусы отгрузок во вложении.</textarea>
      <p class="mx-muted">Черновик письма. Atlas ничего не отправляет.</p></div>
    <div class="mx-actions">
      ${can(role, 'approveDecisions') && role === 'owner'
        ? `${btn('Утвердить внешнюю отправку', `data-send="${bid}" ${leaks.length ? 'disabled' : ''}`, true)}${btn('Утвердить доступ бренда к данным', `data-grant="${bid}" ${leaks.length ? 'disabled' : ''}`)}`
        : link('/decisions', 'Передать на утверждение', 'mx-btn mx-primary')}
    </div><p data-send-out class="mx-muted">Внешняя отправка и выдача доступа — отдельные явно утверждаемые действия (утверждает Owner).</p>`, { hero: true });

  const html = screen({ title: 'Brand Network', question: 'По каким брендам нужна встреча или решение и какие именно данные мы готовы показать партнёру?',
    crumbs: `<a href="#/buying">Buying Home</a> → Brand Network → ${esc(bn)} · ${asOfNote}`,
    body: `${grid(`${list}${dossier}`, 'repeat(auto-fit,minmax(300px,1fr))')}${gap}${preview}` });
  return { html, bind(root) {
    root.querySelectorAll('[data-field]').forEach((cb) => cb.addEventListener('change', () => { root.querySelector(`[data-prev="${cb.dataset.field}"]`).hidden = !cb.checked; }));
    root.querySelector('[data-send]')?.addEventListener('click', (e) => { root.querySelector('[data-send-out]').innerHTML = `${tag('Отправка утверждена', 'good')} Отдельное действие Owner записано. [Проект]: канал отправки не подключён — ничего не отправлено.`; e.currentTarget.disabled = true; });
    root.querySelector('[data-grant]')?.addEventListener('click', (e) => { root.querySelector('[data-send-out]').innerHTML += `<br>${tag('Доступ утверждён', 'good')} Отдельное решение; [Проект]: доступ бренду не выдаётся в макете.`; e.currentTarget.disabled = true; });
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
