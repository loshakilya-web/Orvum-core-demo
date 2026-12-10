// [Проект] / Mockup — the five Deep Dives: the path from a KPI down to the primary row. Not a second dashboard.
// Every level carries the context (company, season, period, As-of week, active filters), source, snapshot time,
// reconciliation status, crumbs + Back, and the three tabs «Источники» / «Расчёт» / «История».
// All figures come through read(); cut fields never reach this file, and table() drops columns absent from every row.
import { read, can, fmt } from '../access.js';
import { AS_OF } from '../data.js';
import { table, tag, link, btn, noSource, noOps, deepDive, bindTabs, esc, card, kpi } from '../ui.js';

/* ----------------------------------------------------------------- shared helpers */
const q = (base, params) => {
  const s = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '')).toString();
  return s ? `${base}?${s}` : base;
};
const sum = (rs, k) => rs.reduce((a, r) => a + (r[k] ?? 0), 0);
const groupBy = (rs, f) => { const m = new Map(); for (const r of rs) { const k = f(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return m; };
const dt = (s) => (s ? String(s).slice(0, 16).replace('T', ' ') : '—');
const day = (s) => (s ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : '—');
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
const RECON = { ok: 'сверено', gap: 'пропуск источника', partial: 'сверено частично' };
const money = (v) => (v === undefined ? '' : v == null ? '<span class="mx-state">нет данных</span>' : fmt.eur(v));
const explainFlag = (r) => r._explain || r._flag;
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
  return { all, name: all.map((s) => s.name).join(' + ') || 'нет источника', recon: worst ? `${RECON[worst.recon]}: ${worst.name}` : 'сверено' };
}
function sourcesPane(info, extra = '') {
  return table([{ key: 'name', label: 'Источник' }, { key: 'freshness', label: 'Свежесть', fmt: (v) => esc(dt(v)) },
    { key: 'recon', label: 'Сверка', fmt: (v) => tag(RECON[v] ?? v, v === 'ok' ? 'good' : v === 'gap' ? 'bad' : 'warn') },
    { key: 'connected', label: 'Подключение', fmt: (v) => (v ? 'подключён' : tag('[Проект] не подключён', 'proj')) }], info.all)
    + `<p class="mx-muted">Время среза: ${esc(dt(AS_OF.snapshot))}. Источник открывается в Connect & Data Trust.</p>${extra}`;
}
function historyPane(items) {
  if (!items.length) return noOps('На этом уровне изменений за период не зафиксировано');
  return `<ul class="mx-list">${items.map((h) => `<li class="mx-row"><span>${esc(h.text)}</span><span class="mx-muted">${esc(dt(h.at))}</span></li>`).join('')}</ul>`;
}
const atlasBox = (html) => card('Предложение Atlas', `${html}<p class="mx-muted">Atlas предлагает и объясняет; решение принимает человек.</p>`);
const filtersOf = (p, labels) => Object.fromEntries(Object.entries(labels).filter(([k]) => p[k]).map(([k, [label, f]]) => [label, f ? f(p[k]) : p[k]]));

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
  { key: 'label', label: first, fmt: (v, r) => (r._explain ? `<i>${esc(v)}</i>` : esc(v)) },
  { key: 'units', label: 'Ед.', num: true },
  { key: 'grossNet', label: 'Валовая продажа, без НДС', num: true, fmt: money },
  { key: 'discountNet', label: 'Скидки, без НДС', num: true, fmt: money },
  { key: 'returnsNet', label: 'Возвраты, без НДС', num: true, fmt: money },
  { key: 'net', label: 'Чистые продажи, без НДС', num: true, fmt: money },
  { key: 'vat', label: 'НДС (отдельно)', num: true, fmt: money },
  { key: 'cogs', label: 'Себестоимость, без НДС', num: true, fmt: money },
  { key: 'gp', label: 'Валовая прибыль, без НДС', num: true, fmt: money },
  { key: 'gm', label: 'GM, %', num: true, fmt: (v) => fmt.pct(v) },
];
const REASON = { manual: 'ручная скидка', bundle: 'комплект', size: 'возврат: размер' };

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
  if (p.style) levels.push({ label: `Модель ${p.style}`, route: carry({}) });
  if (p.receipt) levels.push({ label: `Строка чека ${p.receipt}`, route: carry({ receipt: p.receipt }) });

  const info = srcInfo(role, ['pos', 'erp']);
  const lines = read(role, 'receiptLines').filter((x) => (!p.store || x.store === p.store) && (!p.style || x.style === p.style)
    && (!p.category || styles.find((s) => s.id === x.style)?.category === p.category));
  const manual = lines.filter((x) => x.reason === 'manual' && x.approved === false);
  const kpiNet = sum(rows, 'net');
  const lostWord = can(role, 'margin') ? 'сильнее всего снизили маржу' : 'сильнее всего снизили чистые продажи';

  let body; let first = 'Уровень';
  const nextKey = !p.store ? (p.cut && !p[p.cut] ? p.cut : 'store') : !p.category ? 'category' : !p.style ? 'style' : !p.receipt ? 'line' : 'receipt';

  // Primary rows: receipt lines (style level and receipt level)
  const lineRow = (x) => {
    const sign = x.kind === 'return' ? -1 : 1;
    const incl = x.listInclVat - x.discountInclVat; const net = fmt.netOf(incl);
    const r = { label: `${x.receipt} · стр. ${x.line}`, at: dt(x.at), advisor: fmt.person(x.advisor), kind: x.kind === 'return' ? 'возврат' : 'продажа',
      listNet: x.netList * sign, discNet: x.netDiscount ? x.netDiscount * sign : 0, lineNet: net * sign, lineVat: (incl - net) * sign,
      reason: x.reason ? `${REASON[x.reason] ?? x.reason}${x.approved === false ? ' · без утверждения' : x.approved ? ' · утверждено' : ''}` : '—',
      _flag: x.reason === 'manual' && x.approved === false, _route: carry({ receipt: x.receipt }), style: x.style };
    if ('cost' in x) { r.lineCost = x.cost * sign; r.lineGp = r.lineNet - r.lineCost; }
    return r;
  };
  const LINE_COLS = [
    { key: 'label', label: 'Чек · строка', fmt: (v, r) => (r._explain ? `<i>${esc(v)}</i>` : esc(v)) }, { key: 'at', label: 'Время' }, { key: 'advisor', label: 'Продавец' },
    { key: 'style', label: 'Модель' }, { key: 'kind', label: 'Операция' },
    { key: 'listNet', label: 'Цена, без НДС', num: true, fmt: money }, { key: 'discNet', label: 'Скидка, без НДС', num: true, fmt: money },
    { key: 'lineNet', label: 'Чистые продажи, без НДС', num: true, fmt: money }, { key: 'lineVat', label: 'НДС (отдельно)', num: true, fmt: money },
    { key: 'lineCost', label: 'Себестоимость, без НДС', num: true, fmt: money }, { key: 'lineGp', label: 'Валовая прибыль, без НДС', num: true, fmt: money },
    { key: 'reason', label: 'Основание' },
  ];
  const excludedBlock = (rs) => (showCost && rs.length ? card('Исключено из расчёта маржи', `<ul class="mx-list">${rs.map((t) => `<li>${t}</li>`).join('')}</ul>
    <p class="mx-muted">Нет себестоимости в ERP — строки остаются в чистых продажах, но не в GP и GM.</p>`) : '');

  if (nextKey === 'line' || nextKey === 'receipt') {
    const scoped = nextKey === 'receipt' ? read(role, 'receiptLines').filter((x) => x.receipt === p.receipt) : lines;
    first = 'Чек · строка';
    if (!scoped.length) {
      body = nextKey === 'receipt' ? noSource(`чек ${p.receipt} в выгрузке POS`, 'POS') : noSource('строки чеков по этой модели в выгрузке POS', 'POS');
    } else {
      const lr = scoped.map(lineRow);
      const tot = { label: 'Итого по строкам', listNet: sum(lr, 'listNet'), discNet: sum(lr, 'discNet'), lineNet: sum(lr, 'lineNet'), lineVat: sum(lr, 'lineVat') };
      if (lr.some((r) => 'lineCost' in r)) { tot.lineCost = sum(lr, 'lineCost'); tot.lineGp = sum(lr, 'lineGp'); }
      const out = [...lr];
      if (nextKey === 'line') {
        const diff = kpiNet - tot.lineNet;
        if (diff !== 0) out.push({ label: `Строка объяснения: KPI модели ${fmt.eur(kpiNet)} без НДС (${sum(rows, 'units')} ед.); в детализированной выгрузке POS строк продаж: ${lr.filter((r) => r.kind === 'продажа').length}, возвратов: ${lr.filter((r) => r.kind === 'возврат').length}; остальные чеки вне выгрузки`, lineNet: diff, _explain: true });
        else out.push({ label: 'Сходимость: итог строк = KPI модели', _explain: true });
      }
      body = table(LINE_COLS, out, { total: tot, flag: explainFlag, onRow: (r) => (r._explain || nextKey === 'receipt' ? null : r._route) });
      if (nextKey === 'receipt') {
        const series = read(role, 'receiptLines').filter((x) => x.store === scoped[0].store && x.style === (p.style ?? scoped[0].style) && x.reason === 'manual' && x.approved === false);
        body += series.length ? card('Серия ручных скидок без утверждения', `<p>${series.map((x) => esc(`${x.receipt} (${dt(x.at)}, ${fmt.person(x.advisor)}): ${fmt.eur(x.netDiscount)} без НДС`)).join('<br>')}</p>
          <p>Итого скидок без НДС: <b>${fmt.eur(sum(series, 'netDiscount'))}</b> · правило: ручная скидка требует утверждения менеджера.</p>`, { hero: true }) : '';
      }
      body += excludedBlock(showCost ? scoped.filter((x) => !('cost' in x)).map((x) => esc(`${x.receipt} · ${x.style}: ${fmt.eur(x.netList - x.netDiscount)} без НДС`)) : []);
    }
  } else {
    const LABEL = { store: ['Магазин', (r) => fmt.store(r.store)], category: ['Категория', (r) => r.category], style: ['Модель', (r) => `${r.name}`],
      brand: ['Бренд', (r) => fmt.brand(r.brand)], gender: ['Пол', (r) => r.gender] };
    const KEYOF = { store: (r) => r.store, category: (r) => r.category, style: (r) => r.style, brand: (r) => r.brand, gender: (r) => r.gender };
    first = LABEL[nextKey][0];
    if (!rows.length) body = noOps('Продаж в этом срезе не зафиксировано');
    else {
      const groups = [...groupBy(rows, KEYOF[nextKey]).entries()].map(([k, rs]) => ({ label: LABEL[nextKey][1](rs[0]), ...aggSales(rs), _route: carry({ [nextKey]: k }) }));
      const tot = { label: 'Итого', ...aggSales(rows) }; delete tot._excluded;
      groups.forEach((g) => delete g._excluded);
      const out = [...groups, { label: tot.net === kpiNet ? `Сходимость: итог = KPI «Чистые продажи без НДС» ${fmt.eur(kpiNet)}` : `Строка объяснения: расхождение с KPI ${fmt.eur(kpiNet - tot.net)}`, _explain: true }];
      body = table(SALES_COLS(first), out, { total: tot, flag: explainFlag, onRow: (r) => (r._explain ? null : r._route) });
      body += excludedBlock(showCost ? rows.filter((r) => r.cogs == null).map((r) => esc(`${r.name} · ${fmt.store(r.store)}: ${fmt.eur(r.net)} без НДС, ${r.units} ед.`)) : []);
    }
    if (!p.store && !p.cut) body = `<div class="mx-actions" style="margin:0 0 8px">Разрез: ${['brand', 'category', 'gender'].map((c) => link(q('/dd/sales', { cut: c }), { brand: 'бренд', category: 'категория', gender: 'пол' }[c])).join(' ')}</div>${body}`;
  }

  // Warnings: POS ↔ cost desync (only for roles that see cost), POS gap
  const pos = info.all.find((s) => s.id === 'pos'); const erp = info.all.find((s) => s.id === 'erp');
  const warn = [pos?.recon === 'gap' ? tag('Пропуск источника POS — см. Connect & Data Trust', 'bad') : '',
    pos && erp && pos.freshness !== erp.freshness ? tag(`Рассинхрон обновления: POS ${dt(pos.freshness)}, себестоимость ${dt(erp.freshness)}`, 'warn') : ''].filter(Boolean).join(' ');

  const atlas = atlasBox(manual.length ? `<p>Чеки ${esc(manual.map((x) => x.receipt).join(', '))} — ручные скидки без утверждения на ${fmt.eur(sum(manual, 'netDiscount'))} без НДС; ${lostWord} в этом срезе.</p>
    ${link(q('/dd/sales', { store: manual[0].store, category: styles.find((s) => s.id === manual[0].style)?.category, style: manual[0].style, receipt: manual.at(-1).receipt }), 'Показать строку чека')}`
    : noOps('Ручных скидок без утверждения в этом срезе не найдено'));

  const calc = `Чистые продажи = валовая продажа − скидки − возвраты; все суммы без НДС, НДС отдельной колонкой (ставка из справочника налогов).${showCost ? ' GP = чистые продажи − себестоимость; GM = GP / чистые продажи тех же строк; строки без себестоимости исключены.' : ''} Итоги пересчитаны из строк, не усреднены.`;
  const hist = historyPane([...manual.map((x) => ({ at: x.at, text: `${x.receipt}: ручная скидка ${fmt.eur(x.netDiscount)} без НДС без утверждения` })),
    { at: pos?.freshness, text: `Загрузка POS (${RECON[pos?.recon] ?? '—'})` }].filter((h) => h.at));

  const html = deepDive({ role, title: 'Sales & Margin', question: showCost ? 'Из каких операций (продажа, скидка, возврат, налоги, себестоимость) сложились чистые продажи и валовая прибыль?' : 'Из каких операций (продажа, скидка, возврат, налоги) сложились чистые продажи?',
    levels, source: info.name, recon: info.recon, filters: { ...filtersOf(p, { store: ['Магазин', fmt.store], cut: ['Разрез', (v) => ({ brand: 'бренд', category: 'категория', gender: 'пол' }[v] ?? v)], brand: ['Бренд', fmt.brand], gender: ['Пол'], category: ['Категория'], style: ['Модель'], receipt: ['Чек'] }), 'НДС': 'суммы без НДС, НДС отдельно' },
    sources: sourcesPane(info), calc, history: hist,
    body: `${warn ? `<p>${warn}</p>` : ''}${body}<div class="mx-grid" style="margin-top:14px">${atlas}</div>` });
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
    if (r.reserved > 0 && r.reservedSince && daysBetween(r.reservedSince, AS_OF.snapshot) > 7) f.push(`зависший резерв с ${day(r.reservedSince)} (${r.sku})`);
    if (r.receiving > 0) f.push(`приёмка не закрыта (${r.sku}, ${r.receiving} ед.)`);
    for (const s of shipments.filter((x) => x.store === r.store)) for (const l of s.lines) if (l.sku === r.sku && l.counted !== l.expected) f.push(`расхождение приёмки ${s.id}: ${l.counted} из ${l.expected}${s.discrepancyAct ? `, акт ${s.discrepancyAct}` : ''}`);
  }
  return [...new Set(f)];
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
    { key: 'label', label: first, fmt: (v, r) => (r._explain ? `<i>${esc(v)}</i>` : esc(v)) },
    { key: 'onHand', label: 'Учётный', num: true }, { key: 'available', label: 'Доступно к продаже', num: true },
    { key: 'reserved', label: 'В резерве', num: true }, { key: 'inTransit', label: 'В транзите', num: true }, { key: 'receiving', label: 'На приёмке', num: true },
    { key: 'valueCostNet', label: 'Оценка по себестоимости, без НДС', num: true, fmt: (v, r) => `${money(v)}${r._gap ? ` <span class="mx-tag mx-warn">${r._gap} SKU без оценки</span>` : ''}` },
    { key: 'valueRetailInclVat', label: 'Оценка в рознице, с НДС', num: true, fmt: money },
    { key: 'flags', label: 'Флаги сверки', fmt: (v) => (v?.length ? v.map((x) => tag(x, 'warn')).join(' ') : '—') },
  ];
  const LABEL = { store: ['Магазин', (r) => fmt.store(r.store), (r) => r.store], category: ['Категория', (r) => r.category, (r) => r.category],
    style: ['Модель', (r) => r.name, (r) => r.style], sku: ['SKU / размер', (r) => `${r.sku} · ${r.size}`, (r) => r.sku], doc: ['SKU / размер', (r) => `${r.sku} · ${r.size}`, (r) => r.sku] };
  const [first, lab, key] = LABEL[nextKey];
  let body;
  if (!rows.length) body = noOps('Остатков в этом срезе не зафиксировано');
  else {
    const groups = [...groupBy(rows, key).entries()].map(([k, rs]) => ({ label: lab(rs[0]), ...aggStock(rs), flags: stockFlags(rs, shipments), _route: nextKey === 'doc' ? null : carry({ [nextKey]: k }) }));
    const tot = { label: 'Итого', ...aggStock(rows) };
    const out = [...groups, { label: `Сходимость: «Доступно к продаже» ${tot.available} ед. = KPI остатка к продаже; транзит (${tot.inTransit}) и приёмка (${tot.receiving}) не прибавлены`, _explain: true }];
    body = table(COLS(first), out, { total: tot, flag: (r) => r._explain || r.flags?.length, onRow: (r) => r._route });
    const gaps = rows.filter((r) => 'valueCostNet' in r && r.valueCostNet == null);
    if (gaps.length) body += card('Стоимостное расхождение', `<ul class="mx-list">${gaps.map((r) => `<li>${esc(`${r.sku} · ${fmt.store(r.store)}: ${r.onHand} ед. учтены в штуках; оценка по себестоимости не рассчитана — нет себестоимости в ERP`)}</li>`).join('')}</ul>`);
    if (nextKey === 'doc') {
      const r = rows[0]; const docs = [];
      if (r.reserved > 0) docs.push(`Резерв: ${r.reserved} ед. с ${day(r.reservedSince)} (${daysBetween(r.reservedSince, AS_OF.snapshot)} дн.) · клиентский резерв, профиль клиента в Deep Dive не показывается`);
      if (r.inTransit > 0) docs.push(`В транзите: ${r.inTransit} ед. — не входит в «Доступно к продаже»`);
      if (r.receiving > 0) docs.push(`На приёмке: ${r.receiving} ед. — станет доступно только после закрытия приёмки`);
      for (const s of shipments.filter((x) => x.store === r.store)) for (const l of s.lines) if (l.sku === r.sku) docs.push(`Приёмка ${s.id} (заказ ${s.order}, ${dt(s.arrivedAt)}): ожидалось ${l.expected}, принято ${l.counted}${s.discrepancyAct && l.counted !== l.expected ? `, акт ${s.discrepancyAct}` : ''}`);
      body += card('Документы движения', docs.length ? `<ul class="mx-list">${docs.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : noOps('Движений по SKU за период не зафиксировано'));
    }
  }
  const stuck = rows.filter((r) => r.reserved > 0 && r.reservedSince && daysBetween(r.reservedSince, AS_OF.snapshot) > 7);
  const openRecv = rows.filter((r) => r.receiving > 0);
  const atlas = atlasBox(stuck.length || openRecv.length ? `<ul class="mx-list">
    ${stuck.map((r) => `<li>Просроченный резерв: ${esc(`${r.name} ${r.size}, ${fmt.store(r.store)} — с ${day(r.reservedSince)}, ${daysBetween(r.reservedSince, AS_OF.snapshot)} дн.`)} ${link(q('/dd/stock', { store: r.store, category: r.category, style: r.style, sku: r.sku }), 'SKU', '')}</li>`).join('')}
    ${openRecv.map((r) => `<li>Незакрытая приёмка блокирует продажу: ${esc(`${r.name} ${r.size}, ${r.receiving} ед.`)}</li>`).join('')}</ul>
    <p class="mx-muted">Вариант: связаться с клиентом и снять или продлить резерв (решает менеджер магазина).</p>` : noOps('Просроченных резервов и незакрытых приёмок в этом срезе нет'));
  const scan = info.all.find((s) => s.id === 'scan');
  const lag = scan && new Date(scan.freshness) < new Date(AS_OF.snapshot) ? tag(`Склад/сканер отстаёт от среза: данные на ${dt(scan.freshness)}`, 'warn') : '';
  const hist = historyPane([...rows.filter((r) => r.reservedSince).map((r) => ({ at: r.reservedSince, text: `Резерв ${r.sku} создан (${fmt.store(r.store)})` })),
    ...shipments.filter((s) => s.arrivedAt && rows.some((r) => r.store === s.store && s.lines.some((l) => l.sku === r.sku))).map((s) => ({ at: s.arrivedAt, text: `Приёмка ${s.id}` }))]);
  const calc = `Учётный = физически числится. Доступно к продаже = принято и свободно. Резерв, транзит и приёмка — отдельные колонки, никогда не суммируются с доступным.${can(role, 'stockValue') ? ' Оценка: себестоимость без НДС и розница с НДС — раздельно; SKU без себестоимости — в штуках и строкой расхождения.' : ''} Время снимка: ${dt(AS_OF.snapshot)}.`;
  const html = deepDive({ role, title: 'Stock', question: 'Из каких SKU складывается остаток, что реально доступно к продаже и где нужна сверка приёмки?',
    levels, source: info.name, recon: info.recon, filters: filtersOf(p, { brand: ['Бренд', fmt.brand], store: ['Магазин', fmt.store], category: ['Категория'], style: ['Модель'], sku: ['SKU'] }),
    sources: sourcesPane(info), calc, history: hist, body: `${lag ? `<p>${lag}</p>` : ''}${body}<div class="mx-grid" style="margin-top:14px">${atlas}</div>` });
  return { html, bind(root) { bindTabs(root); bindRows(root); } };
}

/* ================================================================= 3. Open-to-Buy */
const STRENGTH = { confirmed: 'подтверждено', ordered: 'заказано', received: 'принято', cancelled: 'отменено', proposed: 'предложено (черновик)' };

function ddOtb({ role, params }) {
  const otb = read(role, 'otb'); const orders = read(role, 'orders'); const styles = read(role, 'styles');
  const p = { season: otb.season, ...params };
  const knownOrder = orders.find((o) => o.id === p.order);
  if (p.order && !p.brand) p.brand = knownOrder?.brand;
  const carry = (extra) => q('/dd/otb', { season: p.season, brand: p.brand, order: p.order, line: p.line, ...extra });
  const levels = [{ label: `Сезон ${p.season}`, route: q('/dd/otb', { season: p.season }) }];
  if (p.brand) levels.push({ label: fmt.brand(p.brand), route: carry({ order: null, line: null }) });
  if (p.order) levels.push({ label: `Заказ ${p.order}`, route: carry({ line: null }) });
  if (p.line) levels.push({ label: `Строка ${p.line}`, route: carry({}) });
  const sname = (id) => styles.find((s) => s.id === id)?.name ?? id;
  const brandRow = (b) => ({ label: fmt.brand(b.brand), limit: b.limit, ordered: b.ordered, confirmed: b.confirmed, received: b.received, free: b.limit - b.ordered, cancelled: b.cancelled, proposed: b.proposed, _route: carry({ brand: b.brand }) });
  const COLS = (first) => [
    { key: 'label', label: first, fmt: (v, r) => (r._explain ? `<i>${esc(v)}</i>` : esc(v)) },
    { key: 'limit', label: 'Лимит', num: true, fmt: money },
    { key: 'ordered', label: 'Заказано (освоение)', num: true, fmt: money },
    { key: 'confirmed', label: 'в т.ч. подтверждено', num: true, fmt: money },
    { key: 'received', label: 'в т.ч. принято', num: true, fmt: money },
    { key: 'free', label: 'Свободный остаток', num: true, fmt: (v) => (v == null ? '—' : v < 0 ? `<span class="mx-tag mx-bad">${fmt.eur(v)}</span>` : fmt.eur(v)) },
    { key: 'cancelled', label: 'Отменено (вне освоения)', num: true, fmt: money },
    { key: 'proposed', label: 'Предложено / черновик (вне освоения)', num: true, fmt: money },
  ];
  let body; let atlasHtml;
  const cb219 = orders.find((o) => o.lines.some((l) => l.duplicate));
  const dup = cb219?.lines.find((l) => l.duplicate);
  if (!p.brand) {
    const rs = otb.brands.map(brandRow);
    const tot = { label: `Итого сезон ${otb.season}`, limit: otb.approvedLimit, ordered: sum(rs, 'ordered'), confirmed: sum(rs, 'confirmed'), received: sum(rs, 'received'), free: otb.approvedLimit - sum(rs, 'ordered'), cancelled: sum(rs, 'cancelled'), proposed: sum(rs, 'proposed') };
    const delta = otb.approvedLimit - sum(rs, 'limit');
    rs.push({ label: `Строка дельты: резерв сезона, не распределён по брендам (утверждён ${fmt.person(otb.approvedBy)})`, limit: delta, free: delta, _explain: true });
    body = table(COLS('Бренд'), rs, { total: tot, flag: (r) => r._explain || r.free < 0, onRow: (r) => r._route });
    atlasHtml = rs.filter((r) => r.free < 0).map((r) => `<p>${esc(r.label)}: превышение ${fmt.eur(-r.free)} — смотрите строки заказа.</p>`).join('') || noOps('Превышений лимита нет');
  } else if (!p.order) {
    const b = otb.brands.find((x) => x.brand === p.brand);
    const os = orders.filter((o) => o.brand === p.brand);
    const ors = os.map((o) => { const amt = o.lines.reduce((a, l) => a + l.units * l.cost, 0); return { label: o.id, strength: STRENGTH[o.status] ?? o.status, lines: o.lines.length, units: o.lines.reduce((a, l) => a + l.units, 0), amount: amt, _route: carry({ order: o.id }) }; });
    const detailed = sum(ors, 'amount');
    if (b) ors.push({ label: 'Недетализированное обязательство: заказано по бренду без разбивки на строки в данных', amount: b.ordered - detailed, _explain: true });
    body = `<div class="mx-kpis">${b ? [kpi('Лимит бренда', fmt.eur(b.limit)), kpi('Заказано (освоение)', fmt.eur(b.ordered)), kpi('Свободный остаток', fmt.eur(b.limit - b.ordered), b.limit - b.ordered < 0 ? 'сверх лимита' : ''), kpi('Отменено, вне освоения', fmt.eur(b.cancelled)), kpi('Предложено, вне освоения', fmt.eur(b.proposed))].join('') : noSource('лимит бренда', 'Buying / OTB')}</div>
      ${table([{ key: 'label', label: 'Заказ', fmt: (v, r) => (r._explain ? `<i>${esc(v)}</i>` : esc(v)) }, { key: 'strength', label: 'Сила обязательства' }, { key: 'lines', label: 'Строк', num: true }, { key: 'units', label: 'Ед.', num: true }, { key: 'amount', label: 'Сумма, закупочная, без НДС', num: true, fmt: money }],
        ors, { total: b ? { label: 'Итого = «Заказано» бренда', amount: b.ordered } : undefined, flag: explainFlag, onRow: (r) => r._route })}`;
    atlasHtml = dup && cb219.brand === p.brand ? `<p>Строка ${esc(dup.no)} заказа ${esc(cb219.id)} (${esc(sname(dup.style))} ×${dup.units}) дублирует строку по модели: сокращение вернёт ${fmt.eur(dup.units * dup.cost)} с минимальным ущербом матрице.</p>${link(carry({ order: cb219.id, line: dup.no }), 'Показать строку')}` : noOps('Строк для сокращения не выявлено');
  } else if (!knownOrder) {
    body = `${noSource(`строки заказа ${p.order}`, 'Buying / OTB')}<p>${tag('Недетализированное обязательство', 'warn')} Заказ учтён в обязательствах бренда без разбивки на строки.</p>`;
    atlasHtml = noOps('Без строк заказа Atlas не предлагает сокращений');
  } else {
    const b = otb.brands.find((x) => x.brand === knownOrder.brand);
    const ls = knownOrder.lines.filter((l) => !p.line || l.no === p.line).map((l) => ({ label: l.no, style: sname(l.style), sizes: l.sizes, units: l.units, unitCost: l.cost, amount: l.units * l.cost, retail: l.units * l.retail, strength: STRENGTH[knownOrder.status] ?? knownOrder.status, note: l.duplicate ? `Дубль: ${l.note}` : l.secondary ? 'второстепенная строка' : '—', _dup: l.duplicate, _route: carry({ line: l.no }) }));
    const tot = { label: p.line ? `Строка ${p.line}` : `Итого заказ ${knownOrder.id}`, units: sum(ls, 'units'), amount: sum(ls, 'amount'), retail: sum(ls, 'retail') };
    body = table([{ key: 'label', label: 'Строка' }, { key: 'style', label: 'Модель' }, { key: 'sizes', label: 'Размеры' }, { key: 'units', label: 'Ед.', num: true },
      { key: 'unitCost', label: 'Цена закупки, без НДС', num: true, fmt: money }, { key: 'amount', label: 'Сумма, закупочная, без НДС', num: true, fmt: money },
      { key: 'retail', label: 'Розничная стоимость, с НДС (справочно)', num: true, fmt: money }, { key: 'strength', label: 'Сила обязательства' }, { key: 'note', label: 'Примечание' }],
      ls, { total: tot, flag: (r) => r._dup, onRow: (r) => (p.line ? null : r._route) });
    if (b) {
      const free = b.limit - b.ordered; const target = ls.find((l) => l._dup);
      body += `<div class="mx-kpis" style="margin-top:10px">${kpi('Свободный остаток бренда сейчас', fmt.eur(free), free < 0 ? 'сверх лимита' : '')}
        ${target ? kpi(`Если сократить строку ${target.label}`, fmt.eur(free + target.amount), free + target.amount < 0 ? 'всё ещё сверх лимита' : 'в пределах лимита') : ''}</div>`;
    }
    atlasHtml = ls.some((l) => l._dup) ? `<p>Точная строка превышения: ${esc(ls.find((l) => l._dup).label)} — ${esc(ls.find((l) => l._dup).style)} ×${ls.find((l) => l._dup).units}, ${fmt.eur(ls.find((l) => l._dup).amount)} без НДС. Сокращение готовит Buyer, утверждает Owner в Decision Room.</p>${link('/decisions', 'Decision Room')}` : noOps('Строка не выделяется Atlas как кандидат на сокращение');
  }
  const info = { all: read(role, 'sources').filter((s) => sourceIds(role, ['erp']).includes(s.id)), name: 'Заказы поставщикам + OTB-план (Buying)', recon: 'сверено с заказами; курс EUR, без курсовой дельты' };
  const calc = 'Освоение = заказано. «Подтверждено» и «принято» — подмножества заказанного, не складываются с ним. Отменено и предложено (черновики) показаны отдельно и не входят в освоение. Свободный остаток = лимит − заказано. Суммы — закупочная стоимость без НДС, EUR.';
  const html = deepDive({ role, title: 'Open-to-Buy', question: 'Почему остался именно такой доступный бюджет и за счёт каких строк заказа изменится выбор?',
    levels, source: info.name, recon: info.recon, filters: { ...filtersOf(p, { brand: ['Бренд', fmt.brand], order: ['Заказ'], line: ['Строка'] }), 'Валюта': 'EUR' },
    sources: sourcesPane(info, `<p class="mx-muted">Заказы и OTB-план: ${tag('[Проект] не подключён', 'proj')} · лимит утвердил ${esc(fmt.person(otb.approvedBy))}.</p>`), calc,
    history: historyPane([{ at: AS_OF.snapshot, text: `Срез OTB ${otb.season} (${AS_OF.week})` }]), body: `${body}<div class="mx-grid" style="margin-top:14px">${atlasBox(atlasHtml)}</div>` });
  return { html, bind(root) { bindTabs(root); bindRows(root); } };
}

/* ================================================================= 4. Supplier Invoices */
const INV_STATUS = { disputed: ['Спор', 'bad'], matched: ['Сопоставлен', 'good'], unlinked: ['Без связки', 'warn'] };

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
  const levels = [{ label: 'Все', route: '/dd/invoices' }];
  if (p.supplier) levels.push({ label: fmt.brand(p.supplier), route: carry({ invoice: null, line: null }) });
  if (p.invoice) levels.push({ label: `Счёт ${p.invoice}`, route: carry({ line: null }) });
  if (p.line) levels.push({ label: `Строка ${p.line}`, route: carry({}) });
  const linkStatus = (i) => (i.order == null ? tag('Связь с приёмкой не установлена', 'warn') : i.status === 'disputed' ? tag('Заказ + приёмка: расхождение', 'bad') : i.noLines ? tag('Заказ: связан; строки не детализированы', 'warn') : tag('Заказ + приёмка: связаны', 'good'));
  const qtyDiff = (i) => (i.lines ?? []).reduce((a, l) => a + (l.billed - (l.received ?? l.billed)), 0);
  let body; let atlasHtml = '';
  const scope = invoices.filter((i) => !p.supplier || i.supplier === p.supplier);

  if (!p.supplier) {
    const g = [...groupBy(invoices, (i) => i.supplier).entries()].map(([s, is]) => {
      const r = { label: fmt.brand(s), count: is.length, disputed: is.filter((i) => i.status === 'disputed').length, unlinked: is.filter((i) => i.status === 'unlinked').length, qty: is.reduce((a, i) => a + qtyDiff(i), 0), _route: carry({ supplier: s }) };
      if (!buyerView) { r.net = sum(is, 'net'); r.vat = sum(is, 'vat'); r.diff = sum(is, 'diff'); }
      return r;
    });
    const tot = { label: 'Итого', count: invoices.length, disputed: sum(g, 'disputed'), unlinked: sum(g, 'unlinked'), qty: sum(g, 'qty') };
    if (!buyerView) { tot.net = sum(invoices, 'net'); tot.vat = sum(invoices, 'vat'); tot.diff = sum(invoices, 'diff'); }
    body = g.length ? table([{ key: 'label', label: 'Поставщик' }, { key: 'count', label: buyerView ? 'Споров' : 'Счетов', num: true }, { key: 'net', label: 'Сумма, без НДС', num: true, fmt: money },
      { key: 'vat', label: 'НДС (отдельно)', num: true, fmt: money }, { key: 'diff', label: 'Абс. расхождение', num: true, fmt: money },
      { key: 'qty', label: 'Расхождение, ед.', num: true }, { key: 'disputed', label: 'Споры', num: true }, { key: 'unlinked', label: 'Без связки', num: true }],
    g, { total: tot, onRow: (r) => r._route }) + (buyerView ? '' : `<p class="mx-muted">Сходимость: итог ${fmt.eur(tot.net)} без НДС = KPI «Счета к оплате» в Finance & Reports.</p>`)
      : noOps(buyerView ? 'Споров по количеству и цене по вашим брендам нет' : 'Счетов за период не зафиксировано');
  } else if (!p.invoice) {
    const rs = scope.map((i) => {
      const r = { label: i.id, order: i.order, reason: i.reason ?? '—', owner: fmt.person(i.owner), status: i.status, qty: qtyDiff(i), _route: carry({ invoice: i.id }), _i: i };
      if (!buyerView) { r.net = i.net; r.vat = i.vat; r.due = i.due; r.paid = null; r.diff = i.diff; }
      return r;
    });
    body = rs.length ? table([{ key: 'label', label: 'Счёт' }, { key: 'order', label: 'Заказ', fmt: (v, r) => (v ? esc(v) : r._i ? '<span class="mx-state">нет связи</span>' : '') },
      { key: 'net', label: 'Сумма, без НДС', num: true, fmt: money }, { key: 'vat', label: 'НДС (отдельно)', num: true, fmt: money },
      { key: 'due', label: 'Срок оплаты', fmt: (v) => esc(day(v)) },
      { key: 'paid', label: 'Факт платежа', fmt: (v, r) => { if (!r._i) return ''; const c = bankLines.find((l) => l.match === r.label); return c ? `${tag(`кандидат ${c.id}`, 'info')} не подтверждён` : '<span class="mx-state">не зафиксирован</span>'; } },
      { key: 'diff', label: 'Абс. расхождение', num: true, fmt: (v, r) => (v == null && r._i ? '<span class="mx-state">не рассчитано</span>' : money(v)) },
      { key: 'qty', label: 'Расхождение, ед.', num: true }, { key: 'reason', label: 'Основание' }, { key: 'owner', label: 'Ответственный' },
      { key: 'status', label: 'Связка', fmt: (v, r) => (r._i ? `${tag(...INV_STATUS[v])} ${linkStatus(r._i)}` : '') }],
    rs, { total: buyerView ? undefined : { label: 'Итого', net: sum(rs, 'net'), vat: sum(rs, 'vat'), diff: sum(rs, 'diff') }, flag: (r) => r.status !== 'matched', onRow: (r) => r._route })
      : noOps(buyerView ? 'Споров по этому поставщику нет' : 'Счетов поставщика за период не зафиксировано');
  } else if (!inv) {
    body = noSource(`счёт ${p.invoice}`, 'Supplier Invoices');
  } else {
    const head = `<div class="mx-kpis">${!buyerView ? `${kpi('Сумма счёта, без НДС', fmt.eur(inv.net))}${kpi('НДС (отдельно)', fmt.eur(inv.vat))}${kpi('Срок оплаты', esc(day(inv.due)), 'не факт платежа')}${kpi('Абс. расхождение', inv.diff == null ? '<span class="mx-state">не рассчитано</span>' : fmt.eur(inv.diff))}` : ''}
      ${kpi('Статус', tag(...INV_STATUS[inv.status]))}${kpi('Ответственный', esc(fmt.person(inv.owner)))}</div><p>${linkStatus(inv)} ${inv.reason ? esc(inv.reason) : ''}</p>`;
    if (inv.order == null) body = `${head}<p>${tag('Связь с приёмкой не установлена', 'warn')}</p>${inv.lines.length ? '' : `<p>${noSource('Нет детализации по строкам — сверка невозможна', 'Supplier Invoices')}</p>`}`;
    else if (inv.noLines || !inv.lines.length) body = `${head}<p>${noSource('Нет детализации по строкам — сверка невозможна', 'Supplier Invoices')}</p>`;
    else {
      const ls = inv.lines.filter((l) => !p.line || l.no === p.line).map((l) => {
        const r = { label: l.no, style: l.style, billed: l.billed, received: l.received ?? null, dq: l.billed - (l.received ?? l.billed), act: l.act ?? '—', _route: carry({ line: l.no }) };
        if (!buyerView) { r.unitNet = l.unitNet; r.amount = l.billed * l.unitNet; r.diffAmt = (l.billed - (l.received ?? l.billed)) * l.unitNet; }
        return r;
      });
      const out = [...ls];
      if (!buyerView && !p.line) {
        const linesNet = sum(ls, 'amount');
        if (linesNet !== inv.net) out.push({ label: `Строка объяснения: строки покрывают ${fmt.eur(linesNet)} из ${fmt.eur(inv.net)} без НДС; ${fmt.eur(inv.net - linesNet)} — позиции счёта без постатейной расшифровки`, amount: inv.net - linesNet, _explain: true });
      }
      body = head + table([{ key: 'label', label: 'Строка', fmt: (v, r) => (r._explain ? `<i>${esc(v)}</i>` : esc(v)) }, { key: 'style', label: 'Позиция' }, { key: 'billed', label: 'Выставлено, ед.', num: true },
        { key: 'received', label: 'Принято, ед.', num: true }, { key: 'dq', label: 'Расхождение, ед.', num: true },
        { key: 'unitNet', label: 'Цена, без НДС', num: true, fmt: money }, { key: 'amount', label: 'Сумма, без НДС', num: true, fmt: money }, { key: 'diffAmt', label: 'Абс. расхождение', num: true, fmt: money },
        { key: 'act', label: 'Акт приёмки' }], out, { total: buyerView ? undefined : { label: 'Итого по строкам', amount: sum(ls, 'amount'), diffAmt: sum(ls, 'diffAmt') }, flag: (r) => r._explain || r.dq, onRow: (r) => (p.line || r._explain ? null : r._route) });
      if (p.line) {
        const l = inv.lines.find((x) => x.no === p.line);
        const st = l?.style.split(' ')[0]; const size = l?.style.match(/size (\S+)/)?.[1];
        const order = orders.find((o) => o.id === inv.order);
        const oline = order?.lines.find((x) => x.style === st);
        const ship = shipments.find((s) => s.order === inv.order);
        const sline = size ? ship?.lines.find((x) => x.sku === `${st}-${size}`) : null;
        body += `<div class="mx-grid" style="margin-top:10px">
          ${card('Связанная строка заказа', oline ? `<p>${esc(`${order.id} · строка ${oline.no}: ${oline.style}, размеры ${oline.sizes}, ${oline.units} ед.`)}</p>${link(q('/dd/otb', { brand: order.brand, order: order.id, line: oline.no }), 'Deep Dive: Open-to-Buy', '')}` : `<span class="mx-state">Связь со строкой заказа не установлена</span>`)}
          ${card('Связанная строка приёмки', sline ? `<p>${esc(`${ship.id} · ${sline.sku}: ожидалось ${sline.expected}, принято ${sline.counted}${ship.discrepancyAct ? `, акт ${ship.discrepancyAct}` : ''}`)}</p>` : `<span class="mx-state">Связь с приёмкой не установлена</span>`)}
        </div>`;
        if (['finance', 'owner'].includes(role) && inv.status === 'disputed') body += `<div class="mx-actions">${btn('Удержать счёт до кредит-ноты', 'data-hold', true)}<span class="mx-muted" data-hold-msg></span></div>`;
      }
    }
    const act = inv.lines.find((l) => l.act)?.act;
    atlasHtml = act ? `<p>Расхождение количества: выставлена единица, не принятая на приёмке. Вероятный документ к проверке: акт ${esc(act)} (без автосвязки).</p>` : inv.order == null ? '<p>Вероятный документ не найден: Atlas не связывает счёт с приёмкой автоматически.</p>' : noOps('Расхождений цены и количества не выявлено');
  }
  if (!atlasHtml) atlasHtml = scope.filter((i) => i.status === 'disputed').map((i) => `<p>${esc(i.id)}: ${esc(i.reason)} ${link(q('/dd/invoices', { supplier: i.supplier, invoice: i.id, line: i.lines.find((l) => l.act)?.no }), 'Строка', '')}</p>`).join('') || noOps('Расхождений не выявлено');
  const info = srcInfo(role, can(role, 'bankBalance') ? ['scan', 'erp', 'bank'] : ['scan', 'erp']);
  const calc = `${buyerView ? 'Для Buying: только споры по количеству и цене своих брендов, без сумм и платёжных реквизитов. ' : 'Сумма без НДС и НДС раздельно; срок оплаты отдельно от факта платежа (факт — только по подтверждённой строке банка). '}Абс. расхождение = (выставлено − принято) × цена. Связь со строкой заказа и приёмки показывается только если она реально установлена.`;
  const html = deepDive({ role, title: 'Supplier Invoices', question: 'Где именно разошлись заказ, приёмка и счёт поставщика?',
    levels, source: `Счета поставщиков + приёмка${can(role, 'bankBalance') ? ' + банк' : ''}`, recon: info.recon,
    filters: { ...filtersOf(p, { supplier: ['Поставщик', fmt.brand], invoice: ['Счёт'], line: ['Строка'] }), 'Валюта': 'EUR' },
    sources: sourcesPane(info, `<p class="mx-muted">Реестр счетов: ${tag('[Проект] не подключён', 'proj')}</p>`), calc,
    history: historyPane(inv ? [{ at: shipments.find((s) => s.order === inv.order)?.arrivedAt, text: `Приёмка по заказу ${inv.order}` }, { at: AS_OF.snapshot, text: `Статус счёта: ${INV_STATUS[inv.status][0]}` }].filter((h) => h.at) : []),
    body: `${body}<div class="mx-grid" style="margin-top:14px">${atlasBox(atlasHtml)}</div>` });
  return {
    html,
    bind(root) {
      bindTabs(root); bindRows(root);
      root.querySelector('[data-hold]')?.addEventListener('click', (e) => { root.querySelector('[data-hold-msg]').textContent = `Mock: счёт ${p.invoice} удержан до кредит-ноты; в платёжный пакет не попадёт. Реального эффекта нет.`; e.currentTarget.disabled = true; });
    },
  };
}

/* ================================================================= 5. Brands */
function ddBrands({ role, params }) {
  const p = { ...params };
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
  const levels = [{ label: 'Все бренды', route: q('/dd/brands', {}) }];
  if (p.brand) levels.push({ label: fmt.brand(p.brand), route: carry({ gender: null, category: null, item: null, store: null }) });
  if (p.gender) levels.push({ label: p.gender, route: carry({ category: null, item: null, store: null }) });
  if (p.category) levels.push({ label: p.category, route: carry({ item: null, store: null }) });
  if (p.item) levels.push({ label: `Модель ${p.item}`, route: carry({ store: null }) });
  if (p.store && p.item) levels.push({ label: fmt.store(p.store), route: carry({}) });
  const nextKey = !p.brand ? 'brand' : !p.gender ? 'gender' : !p.category ? 'category' : !p.item ? 'item' : !p.store ? 'store' : 'final';
  const LABEL = { brand: ['Бренд', (f) => fmt.brand(f.brand), (f) => f.brand], gender: ['Пол', (f) => f.gender, (f) => f.gender], category: ['Категория', (f) => f.category, (f) => f.category],
    item: ['Модель', (f) => f.name, (f) => f.style], store: ['Магазин', (f) => fmt.store(f.store), (f) => f.store], final: ['Магазин', (f) => fmt.store(f.store), (f) => f.store] };
  const [first, lab, key] = LABEL[nextKey];
  const tot = { label: 'Итого (пересчёт от позиций)', ...agg(all) }; delete tot._none;
  let groups = [...groupBy(all, key).entries()].map(([k, fs]) => ({ label: lab(fs[0]), ...agg(fs), _route: nextKey === 'final' ? null : carry({ [nextKey]: k }), _fs: fs }));
  if (nextKey === 'brand') for (const b of brands) if (!groups.some((g) => g.label === b.name)) groups.push({ label: b.name, _none: true, _route: null });
  groups = groups.map((g) => ({ ...g, contrib: g._none || !tot.units ? null : Math.round(((g.units ?? 0) / tot.units) * 1000) / 10 }));
  const COLS = [
    { key: 'label', label: first, fmt: (v, r) => (r._none ? `${esc(v)} · <span class="mx-state">Нет продаж / Нет поступления</span>` : esc(v)) },
    { key: 'units', label: 'Продано, ед.', num: true, fmt: (v, r) => (r._none ? '—' : r.units === 0 ? '<span class="mx-state">Нет продаж</span>' : esc(v)) },
    { key: 'contrib', label: 'Вклад в продажи уровня, % (база: ед.)', num: true, fmt: (v) => fmt.pct(v) },
    { key: 'sellout', label: 'Sell-out, % (база: ед., продано / (продано + учётный))', num: true, fmt: (v) => fmt.pct(v) },
    { key: 'net', label: `Факт: чистые продажи по ${AS_OF.week}, без НДС`, num: true, fmt: (v, r) => (r._none ? '—' : money(v)) },
    { key: 'plan', label: `План по ${AS_OF.week}, без НДС`, num: true, fmt: (v, r) => (r._none ? '—' : money(v)) },
    { key: 'delta', label: 'Факт − план', num: true, fmt: (v, r) => (r._none ? '—' : v < 0 ? `<span class="mx-tag mx-bad">${fmt.eur(v)}</span>` : fmt.eur(v)) },
    { key: 'vat', label: 'НДС (отдельно)', num: true, fmt: (v, r) => (r._none ? '—' : money(v)) },
    { key: 'gp', label: 'Валовая прибыль, без НДС', num: true, fmt: (v, r) => (r._none ? '—' : money(v)) },
    { key: 'gm', label: 'GM, %', num: true, fmt: (v) => fmt.pct(v) },
    { key: 'onHand', label: 'Остаток, учётный ед.', num: true, fmt: (v, r) => (r._none ? '—' : r.onHand === 0 ? '<span class="mx-state">Нет остатка</span>' : esc(v)) },
    { key: 'available', label: 'Доступно, ед.', num: true, fmt: (v, r) => (r._none ? '—' : esc(v)) },
  ];
  let body = all.length || nextKey === 'brand' ? table(COLS, groups, { total: tot, flag: (r) => r.delta < 0, onRow: (r) => r._route }) : noOps('Нет продаж / Нет поступления в этом срезе');
  if (p.item) {
    const st = styles.find((s) => s.id === p.item);
    const storesHere = [...new Set(all.map((f) => f.store))];
    body += `<div class="mx-actions">${storesHere.map((s) => link(q('/dd/stock', { store: s, category: st?.category, style: p.item }), `Размеры: ${fmt.store(s)} → Deep Dive: Stock`)).join('')}</div>`;
  }
  // Atlas: at item/store level explain the driver when more than one store is in scope (never for a single-store role).
  let atlasHtml = noOps('Драйвер отставания на этом уровне не выделен');
  const byStore = p.item ? [...groupBy([...facts.values()].filter((f) => f.style === p.item), (f) => f.store).entries()].map(([s, fs]) => ({ store: s, ...agg(fs) })) : [];
  if (byStore.length > 1) {
    const stuck = byStore.reduce((a, b) => (b.onHand > a.onHand ? b : a));
    const short = byStore.reduce((a, b) => (b.units > a.units ? b : a));
    if (stuck.store !== short.store) atlasHtml = `<p>Перекос по магазинам: ${esc(fmt.store(short.store))} — продано ${short.units} ед., остаток ${short.onHand}; ${esc(fmt.store(stuck.store))} — продано ${stuck.units}, остаток ${stuck.onHand}.</p>
      <ul class="mx-list"><li>Перенос в ${esc(fmt.store(short.store))} (допущение: темп продаж сохранится)</li><li>Дозаказ (допущение: поставщик подтвердит срок)</li><li>Не вмешиваться (допущение: спрос в ${esc(fmt.store(stuck.store))} восстановится до уценки)</li></ul>`;
  }
  const info = srcInfo(role, ['pos', 'scan', 'erp']);
  const calc = `Итоги пересчитаны от позиций (суммы, не средние). Sell-out — в штуках: продано / (продано + учётный остаток); транзит не учитывается. Вклад — доля проданных единиц уровня в итоге. Чистые продажи без НДС, НДС отдельно; факт и план разделены.${can(role, 'margin') ? ' Маржа — только по строкам с себестоимостью.' : ''}`;
  const html = deepDive({ role, title: 'Brands', question: 'Что именно тянет бренд вниз или вверх по sell-out и остатку?',
    levels, source: info.name, recon: info.recon, filters: filtersOf(p, { brand: ['Бренд', fmt.brand], gender: ['Пол'], category: ['Категория'], item: ['Модель'], store: ['Магазин', fmt.store] }),
    sources: sourcesPane(info, '<p class="mx-muted">Фильтры переносятся из Brand Performance (компания, сезон, бренд, магазин, неделя As of); сам эталон не меняется.</p>'),
    calc, history: historyPane([{ at: AS_OF.snapshot, text: `Срез ${AS_OF.season} ${AS_OF.week}` }]),
    body: `${body}<div class="mx-grid" style="margin-top:14px">${atlasBox(atlasHtml)}</div>` });
  return { html, bind(root) { bindTabs(root); bindRows(root); } };
}

export const routes = {
  '/dd/sales': ddSales,
  '/dd/stock': ddStock,
  '/dd/otb': ddOtb,
  '/dd/invoices': ddInvoices,
  '/dd/brands': ddBrands,
};
