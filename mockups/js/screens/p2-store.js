// [Проект] / Mockup — Package 2: Store Operations & Stock (Store Home, Receiving & Stock, Receiving Queue, Stores,
// Sales & Till, Sell, Team & Academy). Every figure is read through read(); a field a role may not see is already cut
// there. These screens never render purchase cost, gross profit, gross margin or stock value, and a store manager never
// gets another store (read() restricts it; the screens also render no comparison UI for that role).
import { read, can, fmt, routeAllowed, storesFor, AccessDenied } from '../access.js';
import { closeTask } from '../actions.js';
import { AS_OF } from '../data.js';
import { screen, card, kpi, table, tag, link, btn, noSource, noOps, noAccess, eur, eurNet, esc, bindRows } from '../ui.js';

const TODAY = AS_OF.snapshot.slice(0, 10);
const sum = (rows, k) => rows.reduce((a, r) => a + (r[k] ?? 0), 0);
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : null);
const dmy = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}` : '—');
const hm = (iso) => (iso && iso.length > 10 ? iso.slice(11, 16) : '—');
const stamp = (iso) => (iso ? `${dmy(iso)} ${hm(iso)}` : '—');
const minutesBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 60000);
/** A secondary block may be refused for this role: that is a «Нет прав» state, never a 0. The main data still throws. */
function attempt(fn) { try { return { ok: true, v: fn() }; } catch (e) { if (e instanceof AccessDenied) return { ok: false, what: e.what }; throw e; } }
const sourceOf = (role, id) => read(role, 'sources').find((s) => s.id === id);

const SHIFT_STATE = { open: ['Открыта', 'warn'], closed_reconciled: ['Закрыта и сверена', 'good'], no_source: ['Нет источника', 'bad'] };
const shiftTag = (s) => { const [t, k] = SHIFT_STATE[s.state] ?? [s.state, '']; return tag(t, k); };
const STAGE = { expected: 'Ожидается', in_transit: 'В транзите', received: 'Физически получено (на рампе)' };
const TASK_STATE = { new: 'Новая', in_progress: 'В работе', blocked: 'Заблокирована', done: 'Выполнена' };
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

  // 1. Today in my store
  let today;
  if (!todayShift) {
    const expected = ships.filter((s) => s.stage !== 'received');
    today = card('Сегодня в моём магазине', `<p>${tag('Смена ещё не открыта', 'info')} План дня, ожидаемые поставки и визиты — без «падения продаж» до открытия смены.</p>
      ${expected.length ? `<ul class="mx-list">${expected.map((s) => `<li>${esc(s.id)} · ${esc(fmt.brand(s.brand))} · ${esc(STAGE[s.stage])} · срок ${dmy(s.due)}</li>`).join('')}</ul>` : noOps('Ожидаемых поставок нет')}
      <div class="mx-actions">${link('/till', 'Открыть смену')}</div>`, { hero: true });
  } else {
    const v = todayShift.variance;
    const synced = todayShift.state !== 'no_source';
    today = card('Сегодня в моём магазине', `
      <div class="mx-row"><span>Смена <b>${esc(todayShift.id)}</b> · кассир ${esc(fmt.person(todayShift.cashier))}</span>${shiftTag(todayShift)}</div>
      <p class="mx-muted">POS обновлён: ${esc(stamp(pos?.freshness))}${synced ? '' : ' · рассинхрон POS: финальное закрытие смены заблокировано'}</p>
      ${v ? `<div class="mx-card mx-hero" style="margin-top:8px">
          <div class="mx-row"><b>Терминал не сходится с кассой</b>${tag('Отклонение', 'bad')}</div>
          <p>${esc(v.cause)}.</p>
          <p>Разница по карте: <b>${eur(v.amount)}</b> <span class="mx-muted">сумма платежа, с НДС</span> (без НДС ${eur(fmt.netOf(v.amount))}, НДС ${eur(v.amount - fmt.netOf(v.amount))})</p>
          <p class="mx-muted">Открытие расхождения ≠ списание или возврат. Закрытие смены заблокировано до корректировки.</p>
          <div class="mx-actions">${link(`/till?shift=${todayShift.id}`, 'Разобрать расхождение', 'mx-btn mx-primary')}${link('/till', 'Открыть EOD-сверку')}${link('/tasks', 'Передать задачу')}</div>
        </div>` : `<p>${noOps('Отклонений по смене не зафиксировано')}</p><div class="mx-actions">${link(`/till?shift=${todayShift.id}`, 'Открыть EOD-сверку')}</div>`}`, { hero: true });
  }

  // 2. Store KPIs (revenue with its VAT base; net and VAT separately; no cost-side figures exist in this read)
  const net = sum(sales, 'net'); const vat = sum(sales, 'vat'); const grossNet = sum(sales, 'grossNet');
  const disc = sum(sales, 'discountNet'); const ret = sum(sales, 'returnsNet'); const units = sum(sales, 'units'); const plan = sum(sales, 'planNet');
  const closeStatus = !todayShift ? 'Смена не открыта' : todayShift.state === 'closed_reconciled' ? 'Закрыта и сверена'
    : todayShift.variance ? 'Открыта · закрытие заблокировано расхождением' : todayShift.state === 'no_source' ? 'Нет источника' : 'Открыта';
  const kpis = sales.length ? `<div class="mx-kpis">
      ${kpi('Чистая выручка (без НДС)', eurNet(net), `после скидок и возвратов · сезон ${AS_OF.season} по ${AS_OF.week}`)}
      ${kpi('НДС (отдельно)', eur(vat), 'с чистой выручки, не входит в сумму слева')}
      ${kpi('Продажи по полной цене (без НДС)', eurNet(grossNet), 'до скидок и возвратов')}
      ${kpi('Скидки (без НДС)', disc ? eurNet(disc) : noOps('Скидок не зафиксировано'))}
      ${kpi('Возвраты (без НДС)', ret ? eurNet(ret) : noOps('Возвратов не зафиксировано'))}
      ${kpi('Продано, шт.', String(units))}
      ${kpi(`Sell-out vs цель · сезон ${AS_OF.season}`, fmt.pct(pct(net, plan)), `факт ${fmt.eur(net)} против плана ${fmt.eur(plan)}, обе суммы без НДС`)}
      ${kpi('Статус закрытия смены', esc(closeStatus))}
    </div>` : noOps('Продаж за период не зафиксировано');

  // 3. Needs the manager's attention
  const overdue = clients.ok ? clients.v.flatMap((c) => c.promises.filter((p) => p.state === 'overdue').map((p) => ({ c, p }))) : [];
  const promisesHtml = !clients.ok ? noAccess(`клиентские обещания команды (${clients.what})`)
    : overdue.length ? `<ul class="mx-list">${overdue.map(({ c, p }) => `<li class="mx-row"><span><b>${esc(c.name)}</b> · ${esc(p.text)} · продавец ${esc(fmt.person(c.advisor))}</span>
        <span>${tag(`Просрочено с ${dmy(p.due)}`, 'bad')} ${routeAllowed(role, `/clients/${c.id}`) ? link(`/clients/${c.id}`, 'Client 360') : ''}</span></li>`).join('')}</ul>`
    : noOps('Просроченных обещаний нет');
  const rampHtml = ramp.length ? `<ul class="mx-list">${ramp.map((s) => `<li class="mx-row"><span><b>${esc(s.id)}</b> · ${esc(fmt.brand(s.brand))} · прибыла ${hm(s.arrivedAt)} · срок ${dmy(s.due)}</span>
      <span>${shortfalls(s).length ? tag(`Расхождение · ${s.discrepancyAct ?? 'акт'}`, 'bad') : tag('Без расхождений', 'good')}</span></li>`).join('')}</ul>
      <div class="mx-actions">${link('/receiving-queue', 'Открыть Receiving Queue')}</div>` : noOps('На рампе поставок нет');
  const tasksHtml = tasks.length ? `<ul class="mx-list">${tasks.map((t) => `<li class="mx-row"><span><b>${esc(t.id)}</b> · ${esc(t.title)} · ${esc(fmt.person(t.owner))} · срок ${dmy(t.due)}</span>
      <span>${tag(TASK_STATE[t.status] ?? t.status, t.status === 'blocked' ? 'bad' : t.due <= TODAY ? 'warn' : '')}</span></li>`).join('')}</ul>
      <div class="mx-actions">${link('/tasks', 'Передать задачу')}</div>` : noOps('Открытых задач и перемещений нет');
  const attention = card('Требует внимания менеджера', `
    <h4 class="mx-muted">Просроченные клиентские обещания команды</h4>${promisesHtml}
    <h4 class="mx-muted">Поставки в Receiving Queue</h4>${rampHtml}
    <h4 class="mx-muted">Задачи и перемещения</h4>${tasksHtml}`);

  // Collapsible breakdown
  const group = (key, label, name = (x) => x) => {
    const m = new Map(); for (const r of sales) { const k = r[key]; const g = m.get(k) ?? { k: name(k), net: 0, vat: 0, units: 0 }; g.net += r.net; g.vat += r.vat; g.units += r.units; m.set(k, g); }
    return `<h4 class="mx-muted">${esc(label)}</h4>${table([{ key: 'k', label }, { key: 'net', label: 'Чистая выручка, без НДС', num: true, fmt: eur }, { key: 'vat', label: 'НДС', num: true, fmt: eur }, { key: 'units', label: 'Шт.', num: true }], [...m.values()])}`;
  };
  const breakdown = `<details class="mx-card"><summary><b>Разбивка продаж: бренд · категория · пол</b> ${tag('[Проект]', 'proj')}</summary>
    ${group('brand', 'Бренд', fmt.brand)}${group('category', 'Категория')}${group('gender', 'Пол')}</details>`;

  const exampleNote = asExample ? `<p class="mx-muted">Вы открыли Store Home как ${esc(role === 'owner' ? 'Owner' : role)}: показан магазин <b>${esc(storeName)}</b> как пример экрана менеджера магазина. У Store manager этот экран всегда ограничен своим магазином.</p>` : '';
  const full = `${exampleNote}${today}<h2 class="mx-h1" style="font-size:16px;margin-top:16px">Операционные показатели · ${esc(storeName)}</h2>${kpis}
    <div style="margin-top:14px">${attention}</div><div style="margin-top:14px">${breakdown}</div>`;

  let body = full;
  if (simple) {
    const pr = [];
    if (todayShift?.variance) pr.push(`<li class="mx-row"><span><b>Кассовое расхождение</b> · ${esc(todayShift.id)} · ${eur(todayShift.variance.amount)} <span class="mx-muted">с НДС</span></span>${link(`/till?shift=${todayShift.id}`, 'Разобрать расхождение', 'mx-btn mx-primary')}</li>`);
    else if (todayShift && todayShift.state !== 'closed_reconciled') pr.push(`<li class="mx-row"><span><b>Смена</b> · ${esc(todayShift.id)} открыта</span>${link('/till', 'Открыть смену')}</li>`);
    if (overdue[0]) pr.push(`<li class="mx-row"><span><b>Просроченное обещание</b> · ${esc(overdue[0].c.name)} · ${esc(overdue[0].p.text)}</span>${routeAllowed(role, '/clients') ? link(`/clients/${overdue[0].c.id}`, 'Открыть') : ''}</li>`);
    const t = tasks.filter((x) => x.due <= TODAY || x.status === 'blocked')[0] ?? tasks[0];
    if (t) pr.push(`<li class="mx-row"><span><b>Задача</b> · ${esc(t.title)} · срок ${dmy(t.due)}</span>${link('/tasks', 'Открыть')}</li>`);
    else if (ramp[0]) pr.push(`<li class="mx-row"><span><b>Приёмка</b> · ${esc(ramp[0].id)} на рампе</span>${link('/receiving-queue', 'Открыть')}</li>`);
    body = `${exampleNote}${card('Приоритеты', pr.length ? `<ul class="mx-list">${pr.slice(0, 3).join('')}</ul>` : noOps('Срочных действий нет'), { hero: true })}
      <details style="margin-top:12px"><summary class="mx-btn">Показать всё</summary><div style="margin-top:12px">${full.replace(exampleNote, '')}</div></details>`;
  }
  return { html: screen({ title: `Store Home · ${storeName}`, question: 'Что сегодня происходит в моём магазине и что нужно исправить?', body }) };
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
  const step = (label, main, note) => `<div><small class="mx-muted">${esc(label)}</small><b>${main}</b><span class="mx-muted">${note}</span></div>`;
  const ribbon = `<div class="mx-ribbon">
    ${step('1. Ожидаемое', expected.length ? `${expected.length} пост.` : noOps('Нет'), expected.map((s) => esc(s.id)).join(', '))}
    ${step('2. Отправленное (в транзите)', transit.length ? `${transit.length} пост.` : noOps('Нет'), `${sum(stock, 'inTransit')} ед. в пути по остаткам · отправка ≠ приход`)}
    ${step('3. Физически получено', received.length ? `${received.length} пост.` : noOps('Нет'), `${counted} ед. пересчитано · ${sum(stock, 'receiving')} ед. на приёмке`)}
    ${step('4. Расхождения', disc.length ? `${disc.length} строк` : noOps('Нет'), disc.map((d) => esc(d.ship.discrepancyAct ?? d.sku)).join(', '))}
    ${step('5. Доступно к продаже', `${sum(stock, 'available')} ед.`, 'только по закрытым актам приёмки')}
  </div>`;

  const BRANDS = [...new Set(stock.map((x) => x.brand))];
  const cols = [
    ...(multi ? [{ key: 'store', label: 'Магазин', fmt: (v) => esc(fmt.store(v)) }] : []),
    { key: 'name', label: 'Модель' }, { key: 'size', label: 'Размер' },
    { key: 'onHand', label: 'Физический остаток', num: true, always: true },
    { key: 'reserved', label: 'Резерв', num: true, always: true },
    { key: 'inTransit', label: 'В транзите', num: true, always: true },
    { key: 'receiving', label: 'На приёмке', num: true, always: true },
    { key: 'available', label: 'Доступно к продаже', num: true, always: true, fmt: (v) => `<b>${v}</b>` },
  ];
  const slim = (x) => ({ store: x.store, brand: x.brand, name: x.name, size: x.size, onHand: x.onHand, reserved: x.reserved, inTransit: x.inTransit, receiving: x.receiving, available: x.available, reservedSince: x.reservedSince });
  const rows = stock.map(slim);
  const flag = (r) => (r.reservedSince && Math.round((Date.parse(TODAY) - Date.parse(r.reservedSince)) / 864e5) > 7) || (r.available === 0 && (r.inTransit || r.receiving));
  const matrix = (list) => table(cols, list, { flag });

  const stale = stock.filter((r) => r.reservedSince && Math.round((Date.parse(TODAY) - Date.parse(r.reservedSince)) / 864e5) > 7);
  const blocked = stock.filter((r) => r.available === 0 && (r.inTransit || r.receiving));
  const atlas = card('Atlas: что мешает продажам', `<ul class="mx-list">
    ${stale.map((r) => `<li>Зависший резерв: ${esc(r.name)} ${esc(r.size)}${multi ? ` · ${esc(fmt.store(r.store))}` : ''} — в резерве с ${dmy(r.reservedSince)} (${Math.round((Date.parse(TODAY) - Date.parse(r.reservedSince)) / 864e5)} дн.). Проверить с продавцом.</li>`).join('')}
    ${blocked.map((r) => `<li>Нет доступных единиц: ${esc(r.name)} ${esc(r.size)}${multi ? ` · ${esc(fmt.store(r.store))}` : ''} — ${r.inTransit ? `${r.inTransit} ед. в транзите` : `${r.receiving} ед. на приёмке`}; к продаже станут доступны только после закрытого акта.</li>`).join('')}
    ${disc.map((d) => `<li>Расхождение ${esc(d.ship.discrepancyAct ?? '')}: ${esc(d.sku)} ожидалось ${d.expected}, пересчитано ${d.counted}.</li>`).join('')}
    </ul>${stale.length + blocked.length + disc.length ? '' : noOps('Сигналов нет')}`);

  // Discrepancy acts → signal to Supplier Invoices
  const inv = attempt(() => read(role, 'invoices'));
  const tasks = attempt(() => read(role, 'tasks'));
  const actsHtml = disc.length ? disc.map((d) => {
    const act = d.ship.discrepancyAct;
    const invHit = inv.ok ? inv.v.find((i) => (i.lines ?? []).some((l) => l.act === act)) : null;
    const task = tasks.ok ? tasks.v.find((t) => t.source === d.ship.id) : null;
    const canClose = ['store', 'warehouse'].includes(role) && task;
    return `<div class="mx-card" style="margin-top:8px">
      <div class="mx-row"><b>Акт расхождения ${esc(act ?? '—')}</b>${tag(task ? `Задача ${task.id}: ${TASK_STATE[task.status] ?? task.status}` : 'Открыт', 'warn')}</div>
      ${table([{ key: 'ship', label: 'Отгрузка' }, { key: 'order', label: 'Исходный заказ' }, { key: 'sku', label: 'Строка SKU' }, { key: 'expected', label: 'Ожидалось', num: true }, { key: 'counted', label: 'Пересчитано', num: true }, { key: 'diff', label: 'Разница', num: true }],
        [{ ship: d.ship.id, order: d.ship.order, sku: d.sku, expected: d.expected, counted: d.counted, diff: d.counted - d.expected }])}
      <p>Недостача автоматически создаёт документ расхождения · <b>сигнал в Supplier Invoices</b>${invHit && routeAllowed(role, '/dd/invoices') ? ` → ${link(`/dd/invoices?invoice=${invHit.id}`, `счёт ${invHit.id}`, '')}` : ' (обрабатывает Finance; финансовые условия скрыты от магазина и склада)'}.</p>
      <p class="mx-muted">Принятые единицы (${d.counted} ед.) переходят в «Доступно к продаже» только после закрытия акта приёмки.</p>
      ${canClose ? `<div class="mx-actions" data-close-act="${esc(task.id)}"><input class="mx-input" style="max-width:280px" placeholder="Подтверждающий факт: № закрытого акта" data-fact>${btn('Закрыть акт приёмки', 'data-close')}</div><p class="mx-muted" data-out></p>` : ''}
    </div>`;
  }).join('') : noOps('Открытых расхождений нет');

  const lines = received.flatMap((s) => (s.lines ?? []).map((l) => ({ ship: s.id, store: s.store, order: s.order, sku: l.sku, expected: l.expected, counted: l.counted })));
  const docCols = [{ key: 'ship', label: 'Отгрузка' }, ...(multi ? [{ key: 'store', label: 'Магазин', fmt: (v) => esc(fmt.store(v)) }] : []),
    { key: 'order', label: 'Заказ', fmt: (v) => (routeAllowed(role, '/dd/otb') ? `<a href="#/dd/otb?order=${esc(v)}">${esc(v)}</a>` : esc(v)) },
    { key: 'sku', label: 'Строка SKU' }, { key: 'expected', label: 'Ожидалось', num: true }, { key: 'counted', label: 'Пересчитано', num: true }];

  const scanLag = scan ? minutesBetween(scan.freshness, AS_OF.snapshot) : null;
  const body = `
    <p class="mx-muted">${multi ? `Магазины: ${stores.map((s) => esc(s.name)).join(', ')}` : `Свой магазин: <b>${esc(stores[0]?.name)}</b>`} · Склад / сканер обновлён: ${esc(stamp(scan?.freshness))}${scanLag != null && scanLag > 30 ? ` · ${tag('Задержка сканера: автоперевод в доступный остаток запрещён', 'bad')}` : ''}</p>
    ${card('Статусная лента приёмки', ribbon, { hero: true })}
    <div class="mx-grid" style="margin-top:14px">
      ${card('Правило перевода в «Доступно к продаже»', `<ul class="mx-list"><li>Только закрытый акт приёмки переводит товар в «Доступно к продаже» и открывает его для Delivery Match.</li>
        <li>Молчаливая корректировка остатка запрещена: любое изменение — только через акт приёмки или акт расхождения.</li>
        <li>Нет ASN → режим «Приёмка по факту с привязкой к заказу».</li><li>Продавец видит только факт наличия из своего окна.</li></ul>`)}
      ${atlas}
    </div>
    <h2 class="mx-h1" style="font-size:16px;margin-top:16px">Stock by Store ${tag('[Проект]', 'proj')}</h2>
    <p class="mx-muted">Колонки не складываются: доступно к продаже = физически принято, акт закрыт, не в резерве. Транзит, приёмка и резерв никогда не добавляются в «Доступно».</p>
    <div class="mx-actions">
      ${multi ? `<label>Магазин <select class="mx-input" data-f="store"><option value="">Все</option>${stores.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select></label>` : ''}
      <label>Бренд <select class="mx-input" data-f="brand"><option value="">Все</option>${BRANDS.map((b) => `<option value="${esc(b)}">${esc(fmt.brand(b))}</option>`).join('')}</select></label>
    </div>
    <div data-matrix style="margin-top:8px">${matrix(rows)}</div>
    <h2 class="mx-h1" style="font-size:16px;margin-top:16px">Акты расхождения</h2>${actsHtml}
    <h2 class="mx-h1" style="font-size:16px;margin-top:16px">Документы приёмки: отгрузка → строка SKU → заказ</h2>
    ${lines.length ? table(docCols, lines) : noOps('Физически полученных поставок нет')}`;

  return {
    html: screen({ title: 'Receiving & Stock · Stock by Store', question: 'Что действительно получено физически, где расхождения и что доступно к продаже по магазинам?', body }),
    bind(root) {
      const apply = () => {
        const f = {}; root.querySelectorAll('[data-f]').forEach((s) => { f[s.dataset.f] = s.value; });
        root.querySelector('[data-matrix]').innerHTML = matrix(rows.filter((r) => (!f.store || r.store === f.store) && (!f.brand || r.brand === f.brand)));
      };
      root.querySelectorAll('[data-f]').forEach((s) => s.addEventListener('change', apply));
      root.querySelectorAll('[data-close-act]').forEach((box) => box.querySelector('[data-close]').addEventListener('click', () => {
        const out = box.nextElementSibling; const task = tasks.v.find((t) => t.id === box.dataset.closeAct);
        try { const r = closeTask(role, task, box.querySelector('[data-fact]').value.trim() || null); out.textContent = `Макет: акт закрыт (${r.fact}). Принятые единицы перейдут в «Доступно к продаже» — в макете остаток не меняется.`; }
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
  const note = `<p class="mx-muted">Receiving Queue — только очерёдность физической приёмки коробок на рампе. Здесь не выбирают клиентов, не приоритизируют оплаты, и это не Delivery Match. Выпуск партии у поставщика (Delivery Release) решается отдельно.</p>`;
  let body;
  if (!ramp.length) {
    const exp = ships.filter((s) => s.stage !== 'received');
    body = `${note}${card('Рампа', `<p>${noOps('На рампе поставок нет')}</p><h4 class="mx-muted">Ожидаемые поставки</h4>
      ${exp.length ? `<ul class="mx-list">${exp.map((s) => `<li>${esc(s.id)} · ${esc(fmt.brand(s.brand))} · ${esc(STAGE[s.stage])} · срок ${dmy(s.due)}${multi ? ` · ${esc(fmt.store(s.store))}` : ''}</li>`).join('')}</ul>` : noOps('Ожидаемых поставок нет')}`)}`;
  } else {
    body = `${note}${ramp.map((s, i) => {
      const sf = shortfalls(s);
      return card(`${i + 1}. ${s.id} · ${fmt.brand(s.brand)}`, `
        <div class="mx-row"><span>Прибыла <b>${hm(s.arrivedAt)}</b> ${dmy(s.arrivedAt)} · срок приёмки <b>${dmy(s.due)}</b> · коробок: ${s.boxes} · ответственный: <b>${esc(s.owner ? fmt.person(s.owner) : 'не назначен')}</b>${multi ? ` · ${esc(fmt.store(s.store))}` : ''}</span>
          <span>${sf.length ? tag(`Проблема: недостача ${sf.map((l) => `${l.sku} ${l.counted - l.expected}`).join(', ')}${s.discrepancyAct ? ` · акт ${s.discrepancyAct}` : ''}`, 'bad') : tag('Проблем не выявлено', 'good')}</span></div>
        <p><b>Почему ${i === 0 ? 'первой' : `на ${i + 1}-м месте`}:</b> ${esc(s.priority ?? 'Причина приоритета не указана')}</p>
        <div class="mx-actions">${btn(i === 0 ? 'Начать сканирование первой' : 'Начать сканирование', `data-scan="${esc(s.id)}"`, i === 0)}${routeAllowed(role, '/receiving') ? link('/receiving', 'Документ приёмки и строки SKU') : ''}</div>
        <p class="mx-muted" data-scan-out="${esc(s.id)}"></p>`, { hero: i === 0 });
    }).join('<div style="height:10px"></div>')}
    <p class="mx-muted">Закрытие акта приёмки убирает поставку из очереди и переводит подтверждённый товар в доступный остаток.</p>`;
  }
  return {
    html: screen({ title: 'Receiving Queue', question: 'Какую физическую поставку на рампе обработать первой и почему?', body }),
    bind(root) { root.querySelectorAll('[data-scan]').forEach((b) => b.addEventListener('click', () => { root.querySelector(`[data-scan-out="${b.dataset.scan}"]`).textContent = 'Макет: сканер не подключён, сканирование не запускается.'; })); },
  };
}

// ───────────────────────────── Stores (LFL) ─────────────────────────────
const KEY_STYLES = ['AV-08', 'AV-21']; const BASE_SIZES = ['38', '40']; // [Проект] допущение макета: базовые размеры ключевой капсулы
function storeRow(st, { sales, stock, shifts, ships }) {
  const s = sales.filter((x) => x.store === st.id); const k = stock.filter((x) => x.store === st.id);
  const net = sum(s, 'net'); const plan = sum(s, 'planNet');
  const missing = KEY_STYLES.flatMap((style) => BASE_SIZES.filter((size) => !k.some((x) => x.style === style && x.size === size && x.available > 0)).map((size) => `${style} ${size}`));
  const sh = shifts.filter((x) => x.store === st.id); const sp = ships.filter((x) => x.store === st.id);
  return {
    id: st.id, store: st.name, net, plan, vs: pct(net, plan), vat: sum(s, 'vat'), returnsNet: sum(s, 'returnsNet'), discountNet: sum(s, 'discountNet'),
    sizes: k.length ? `${k.filter((x) => x.available > 0).length} из ${k.length}` : null, missing,
    exTill: sh.filter((x) => x.variance).length, exNoSrc: sh.filter((x) => x.state === 'no_source').length,
    exShifts: sh.filter((x) => x.state !== 'closed_reconciled').length,
    exRamp: sp.filter((x) => x.stage === 'received').length, exPending: sp.filter((x) => x.stage !== 'received'),
  };
}
function storesScreen({ role }) {
  const src = { sales: read(role, 'sales'), stock: read(role, 'stock'), shifts: read(role, 'shifts'), ships: read(role, 'shipments') };
  const stores = read(role, 'stores');
  const rows = stores.map((st) => storeRow(st, src));
  const zeroOps = (v, what) => (v ? eurNet(v) : noOps(what));
  const exc = (r) => `${tag(`Касса: ${r.exTill}`, r.exTill ? 'bad' : '')} ${tag(`Смены не закрыты: ${r.exShifts}`, r.exShifts ? 'warn' : '')} ${tag(`Рампа: ${r.exRamp}`, r.exRamp ? 'warn' : '')}${r.exNoSrc ? ` ${noSource('POS за смену', 'POS')}` : ''}`;

  if (role === 'store') {
    const r = rows[0];
    const body = `<p class="mx-muted">Свой магазин: <b>${esc(r.store)}</b>. Межмагазинное сравнение для вашей роли не строится: выбор других магазинов заблокирован на уровне чтения и URL.</p>
      ${card(r.store, `<div class="mx-kpis">${kpi('Факт, чистая выручка (без НДС)', eurNet(r.net))}${kpi('План (без НДС)', eurNet(r.plan))}${kpi('Факт против плана', fmt.pct(r.vs), `сезон ${AS_OF.season} по ${AS_OF.week}`)}
        ${kpi('НДС (отдельно)', eur(r.vat))}${kpi('Возвраты (без НДС)', zeroOps(r.returnsNet, 'Возвратов не зафиксировано'))}${kpi('Скидки (без НДС)', zeroOps(r.discountNet, 'Скидок не зафиксировано'))}
        ${kpi('Доступность размеров', r.sizes ?? noOps('Остатков нет'), 'SKU-размеры с доступными единицами')}</div>
        <p>Нет доступных базовых размеров: ${r.missing.length ? esc(r.missing.join(', ')) : noOps('пробелов нет')}</p><p>Исключения: ${exc(r)}</p>
        <div class="mx-actions">${link('/till', 'Смены и чеки')}${routeAllowed(role, '/dd/stock') ? link(`/dd/stock?store=${r.id}`, 'Deep Dive: Stock') : ''}${routeAllowed(role, '/dd/sales') ? link(`/dd/sales?store=${r.id}`, 'Deep Dive: Sales') : ''}</div>`, { hero: true })}`;
    return { html: screen({ title: 'Stores · свой магазин', question: 'Отстаёт ли мой магазин и что это объясняет — продажи, наличие или операционные сбои?', body }) };
  }

  const lag = rows.filter((r) => r.vs != null && r.vs < 100).sort((a, b) => a.vs - b.vs)[0];
  const cols = [
    { key: 'store', label: 'Магазин' },
    { key: 'net', label: 'Факт, без НДС', num: true, fmt: eur }, { key: 'plan', label: 'План, без НДС', num: true, fmt: eur },
    { key: 'vs', label: 'Факт/план', num: true, fmt: (v) => fmt.pct(v) }, { key: 'vat', label: 'НДС (отдельно)', num: true, fmt: eur },
    { key: 'returnsNet', label: 'Возвраты, без НДС', num: true, fmt: (v) => zeroOps(v, 'нет') }, { key: 'discountNet', label: 'Скидки, без НДС', num: true, fmt: (v) => zeroOps(v, 'нет') },
    { key: 'sizes', label: 'Доступность размеров', fmt: (v) => v ?? noOps('Остатков нет') },
    { key: 'exTill', label: 'Исключения', fmt: (v, r) => exc(r) },
  ];
  const cause = lag ? card(`Atlas: почему отстаёт ${lag.store}`, `<ul class="mx-list">
      <li><b>Факт против плана:</b> ${fmt.pct(lag.vs)} (${fmt.eur(lag.net)} против ${fmt.eur(lag.plan)}, без НДС).</li>
      <li><b>Наличие:</b> нет доступных базовых размеров ${lag.missing.length ? esc(lag.missing.join(', ')) : '—'} <span class="mx-muted">([Проект] допущение: базовые размеры 38–40 ключевой капсулы Atelier Verve)</span>.</li>
      <li><b>Неразобранная приёмка:</b> ${lag.exRamp ? `${lag.exRamp} пост. на рампе` : ''}${lag.exPending.length ? `${lag.exPending.map((s) => `${esc(s.id)} (${esc(STAGE[s.stage])}, срок ${dmy(s.due)})`).join(', ')} — товар ещё не принят и не доступен к продаже` : noOps('нет')}.</li>
      <li><b>Операционные сбои:</b> ${lag.exNoSrc ? `${noSource('POS за смену 14.11', 'POS')} — флаг неполного дня` : noOps('нет')}${lag.discountNet ? `; ручные скидки ${fmt.eur(lag.discountNet)} без НДС` : ''}.</li>
    </ul><p class="mx-muted">Atlas отделяет дефицит размеров и неразобранную приёмку от проблем конверсии и возвратов. Решение — за Owner / операционным руководством.</p>
    <div class="mx-actions">${routeAllowed(role, '/dd/stock') ? link(`/dd/stock?store=${lag.id}`, 'Deep Dive: Stock') : ''}${routeAllowed(role, '/dd/sales') ? link(`/dd/sales?store=${lag.id}`, 'Deep Dive: Sales & Margin') : ''}${link('/till', 'Смены и чеки')}${routeAllowed(role, '/receiving') ? link('/receiving', 'Receiving & Stock') : ''}</div>`, { hero: true }) : '';
  const body = `<p class="mx-muted">LFL: сопоставимый период — сезон ${AS_OF.season} по ${AS_OF.week}. День без источника POS помечается флагом неполного дня; несопоставимые дни (ремонт, закрытие) помечаются как исключённые из LFL.</p>
    ${table(cols, rows, { flag: (r) => r === lag, onRow: (r) => (routeAllowed(role, '/dd/sales') ? `/dd/sales?store=${r.id}` : '/till') })}
    <div style="margin-top:14px">${cause}</div>`;
  return { html: screen({ title: 'Stores · сравнение магазинов (LFL)', question: 'Какой магазин отстаёт и что это объясняет — продажи, ассортимент/наличие или операционные сбои?', body }), bind: (root) => bindRows(root) };
}

// ───────────────────────────── Sales & Till (EOD) ─────────────────────────────
function till({ role, params }) {
  const shifts = read(role, 'shifts');
  const multi = new Set(shifts.map((s) => s.store)).size > 1;
  if (!shifts.length) return { html: screen({ title: 'Sales & Till · EOD', question: 'Как закрыть смену без расхождений?', body: noOps('Операций не зафиксировано') }) };
  const rank = (s) => (s.variance || s.state === 'no_source' ? 2 : s.state === 'open' ? 1 : 0);
  const sorted = [...shifts].sort((a, b) => rank(b) - rank(a) || b.date.localeCompare(a.date));
  let focus = sorted[0];
  if (params.shift) { focus = shifts.find((s) => s.id === params.shift); if (!focus) throw new AccessDenied(`смена ${params.shift} вне вашего доступа`); }
  const pos = sourceOf(role, 'pos');
  const ns = (r, f) => (r.state === 'no_source' ? noSource('POS за смену', 'POS') : f());
  const cols = [
    { key: 'id', label: 'Смена', fmt: (v) => `<a href="#/till?shift=${esc(v)}">${esc(v)}</a>` },
    ...(multi ? [{ key: 'store', label: 'Магазин', fmt: (v) => esc(fmt.store(v)) }] : []),
    { key: 'date', label: 'Дата', fmt: (v) => dmy(v) }, { key: 'cashier', label: 'Кассир', fmt: (v) => esc(fmt.person(v)) },
    { key: 'state', label: 'Статус', fmt: (v, r) => shiftTag(r) },
    { key: 'terminalCard', label: 'Терминал (карта)', num: true, always: true, fmt: (v, r) => ns(r, () => eur(v)) },
    { key: 'receiptsCard', label: 'Чеки (карта)', num: true, always: true, fmt: (v, r) => ns(r, () => eur(v)) },
    { key: 'tillCash', label: 'Касса (наличные)', num: true, always: true, fmt: (v, r) => ns(r, () => eur(v)) },
    { key: 'variance', label: 'Отклонение', always: true, fmt: (v, r) => ns(r, () => (v ? `${tag(eur(v.amount).replace(/<[^>]+>/g, ''), 'bad')}` : noOps('нет'))) },
  ];
  const shiftTable = `<p class="mx-muted">Все суммы смены — суммы платежей, с НДС. Разбивка без НДС / НДС — в панели сверки.</p>${table(cols, sorted, { flag: (r) => rank(r) === 2 })}`;

  let panel; let actions = '';
  if (focus.state === 'no_source') {
    panel = card(`Сверка смены ${focus.id}`, `<p>${noSource('данные POS за смену — касса, терминал и чеки не получены', 'POS')}</p>
      <p>${tag('POS не синхронизирован: финальное закрытие смены заблокировано', 'bad')}</p><p class="mx-muted">Это не «0 продаж»: без источника суммы не показываются и не оцениваются.</p>`, { hero: true });
  } else {
    const v = focus.variance;
    const diffCard = focus.terminalCard - focus.receiptsCard;
    const vatRow = (label, incl) => ({ k: label, incl, net: fmt.netOf(incl), vat: incl - fmt.netOf(incl) });
    const vatRows = [vatRow('Чеки по карте', focus.receiptsCard), vatRow('Чеки наличными', focus.receiptsCash), vatRow('Возвраты по карте', focus.returnsCard), vatRow('Возвраты наличными', focus.returnsCash)];
    const lines = attempt(() => read(role, 'receiptLines'));
    const manual = lines.ok ? lines.v.filter((l) => l.store === focus.store && l.at.slice(0, 10) === focus.date && l.reason === 'manual') : [];
    const returns = lines.ok ? lines.v.filter((l) => l.store === focus.store && l.at.slice(0, 10) === focus.date && l.kind === 'return') : [];
    const synced = Boolean(pos);
    panel = card(`Сверка смены ${focus.id}`, `
      <div class="mx-status">
        <div><small class="mx-muted">Учётная касса (наличные)</small><br><b>${eur(focus.tillCash)}</b></div>
        <div><small class="mx-muted">Платёжный терминал (карта)</small><br><b>${eur(focus.terminalCard)}</b></div>
        <div><small class="mx-muted">Чеки: карта / наличные</small><br><b>${eur(focus.receiptsCard)}</b> / <b>${eur(focus.receiptsCash)}</b></div>
        <div><small class="mx-muted">Терминал − чеки по карте</small><br><b>${diffCard ? eur(diffCard) : noOps('Совпадает')}</b></div>
      </div>
      <h4 class="mx-muted">НДС и без НДС раздельно</h4>
      ${table([{ key: 'k', label: 'Операция' }, { key: 'incl', label: 'С НДС', num: true, fmt: (x) => (x ? eur(x) : noOps('нет операций')) }, { key: 'net', label: 'Без НДС', num: true, fmt: (x, r) => (r.incl ? eur(x) : '—') }, { key: 'vat', label: 'НДС', num: true, fmt: (x, r) => (r.incl ? eur(x) : '—') }], vatRows)}
      <h4 class="mx-muted">Возвраты с основанием</h4>
      ${focus.returnsCash || focus.returnsCard ? `<ul class="mx-list">${returns.length ? returns.map((r) => `<li>Чек ${esc(r.receipt)} · основание: ${esc(r.reason ?? '—')} · ${esc(r.tender)}</li>`).join('')
        : v ? `<li>${esc(v.cause)} · ${eur(v.amount)} <span class="mx-muted">с НДС</span> · основание возврата: ${noSource('основание в строке чека', 'POS')}</li>` : ''}</ul>` : noOps('Возвратов не зафиксировано')}
      <h4 class="mx-muted">Ручные скидки</h4>
      ${!lines.ok ? noAccess(`строки чеков магазина (${lines.what})`) : manual.length ? `<ul class="mx-list">${manual.map((l) => `<li>Чек ${esc(l.receipt)} · ${eur(l.netDiscount)} без НДС · ${l.approved ? tag('Утверждена', 'good') : tag('Без утверждения', 'bad')}</li>`).join('')}</ul>` : noOps('Ручных скидок не зафиксировано')}
      <p class="mx-muted">POS обновлён: ${esc(stamp(pos?.freshness))}${synced ? '' : ' · рассинхрон: финальное закрытие заблокировано'}</p>`, { hero: true });

    const atlasCard = v ? card('Atlas: точная причина расхождения', `<p>${esc(v.cause)}. Разница по карте ${eur(v.amount)} <span class="mx-muted">(с НДС)</span>.</p>
      <ol><li>Открыть чек возврата и исходную продажу, сверить способ оплаты.</li><li>Оформить корректировку способа возврата (на карту, как исходная продажа).</li><li>Пересверить терминал и чеки по карте.</li><li>Закрыть смену в статусе «Закрыта и сверена».</li></ol>
      <p class="mx-muted">Открытие расхождения ≠ списание или возврат. При расхождении выше порога (задаётся в Settings) — уведомление Finance.</p>`) : '';

    if (role === 'store' && focus.state !== 'closed_reconciled') {
      actions = `<div class="mx-actions">${v ? btn('Оформить корректировку', 'data-fix', true) : ''}${btn('Закрыть смену', `data-close ${v || !synced ? 'disabled' : ''}`)}</div>
        <p class="mx-muted" data-out>${v ? 'Закрытие заблокировано до корректировки расхождения.' : ''}</p>`;
    } else if (role === 'advisor' && v) {
      actions = `<p>${tag('Кассир не может закрыть расхождение', 'warn')} Корректировку и закрытие смены подтверждает менеджер магазина.</p>`;
    } else if (focus.state !== 'closed_reconciled') {
      actions = `<p class="mx-muted">Только просмотр: корректировку и закрытие смены подтверждает менеджер магазина с нужным правом.</p>`;
    }
    panel += atlasCard ? `<div style="margin-top:14px">${atlasCard}</div>` : '';
  }

  const body = `${shiftTable}<div style="margin-top:14px">${panel}</div>${actions}
    <p class="mx-muted">Закупочные цены в кассе не показываются. Проверка результата: смена «Закрыта и сверена», суммы совпадают с Deep Dive по продажам.</p>`;
  return {
    html: screen({ title: 'Sales & Till · EOD', question: 'Как оформить возврат или закрыть смену без расхождений?', body }),
    bind(root) {
      const out = root.querySelector('[data-out]'); const close = root.querySelector('[data-close]');
      root.querySelector('[data-fix]')?.addEventListener('click', (e) => { e.target.disabled = true; if (close) close.disabled = false; out.textContent = 'Макет: корректировка оформлена в рамках прав менеджера (ничего не записано). Теперь смену можно закрыть.'; });
      close?.addEventListener('click', () => { close.disabled = true; out.textContent = 'Макет: смена в статусе «Закрыта и сверена» (только на этой странице).'; });
    },
  };
}

// ───────────────────────────── Sell ─────────────────────────────
function sell({ role, params }) {
  const avail = read(role, 'stock', { purpose: 'availability' }).filter((x) => x.available > 0);
  const styles = read(role, 'styles');
  const price = (styleId) => styles.find((s) => s.id === styleId)?.retail ?? null;
  const store = storesFor(role)[0];
  const list = avail.length ? `<ul class="mx-list">${avail.map((x) => `<li class="mx-row"><span><span class="mx-img" style="display:inline-grid;width:36px;height:46px;vertical-align:middle">${esc(styles.find((s) => s.id === x.style)?.img ?? '')}</span>
      <b>${esc(x.name)}</b> · размер ${esc(x.size)} · доступно ${x.available} · ${eur(price(x.style))} <span class="mx-muted">с НДС</span></span>${btn('В корзину', `data-add="${esc(x.sku)}"`)}</li>`).join('')}</ul>`
    : noOps('Доступных к продаже единиц нет');
  const body = `<p>${tag('Макет: оплата не проводится, чек не печатается, остаток не меняется', 'warn')}</p>
    <div class="mx-grid">
      ${card(`Подтверждённое наличие · ${fmt.store(store)}`, `<p class="mx-muted">Только физически принятые и свободные единицы своего магазина. В пути, на приёмке и в резерве не продаются.</p>${list}`)}
      ${card('Корзина и чек', `<div data-basket>${noOps('Корзина пуста')}</div>
        <label class="mx-muted">Скидка <select class="mx-input" data-disc><option value="0">0% — без подтверждения</option><option value="10" disabled>10% — требует подтверждения менеджера</option></select></label>
        <p class="mx-muted">Разрешённая скидка: правило магазина в макете не задано, ручная скидка требует подтверждения менеджера.</p>
        <label class="mx-muted">Способ оплаты <select class="mx-input" data-pay><option value="card">Карта (терминал)</option><option value="cash">Наличные</option></select></label>
        <div class="mx-actions">${btn('Провести продажу (макет)', 'data-sell', true)}</div><p class="mx-muted" data-out></p>`, { hero: true })}
    </div>`;
  return {
    html: screen({ title: 'Sell', question: 'Как провести продажу без расхождений?', body }),
    bind(root) {
      const basket = [];
      const draw = () => {
        const box = root.querySelector('[data-basket]');
        if (!basket.length) { box.innerHTML = noOps('Корзина пуста'); return; }
        const total = basket.reduce((a, x) => a + price(x.style), 0); const net = fmt.netOf(total);
        box.innerHTML = `<ul class="mx-list">${basket.map((x) => `<li class="mx-row"><span>${esc(x.name)} · ${esc(x.size)}</span><span>${eur(price(x.style))}</span></li>`).join('')}</ul>
          <p>Итого к оплате: <b>${eur(total)}</b> <span class="mx-muted">с НДС</span></p><p class="mx-muted">в т. ч. без НДС ${eur(net)} · НДС ${eur(total - net)}</p>`;
      };
      const add = (sku) => { const x = avail.find((a) => a.sku === sku); if (!x) return; if (basket.filter((b) => b.sku === sku).length >= x.available) return; basket.push(x); draw(); };
      root.querySelectorAll('[data-add]').forEach((b) => b.addEventListener('click', () => add(b.dataset.add)));
      if (params.sku) add(params.sku);
      root.querySelector('[data-sell]').addEventListener('click', () => {
        const pay = root.querySelector('[data-pay]').value;
        root.querySelector('[data-out]').textContent = basket.length ? `Макет: чек сформирован (${pay === 'card' ? 'карта' : 'наличные'}), оплата не проводилась. В рабочей системе после продажи карточка Delivery Match по этой вещи снимается.` : 'Корзина пуста.';
      });
    },
  };
}

// ───────────────────────────── Team & Academy ─────────────────────────────
const SKILLS = [['ru', 'Русский'], ['en', 'English'], ['av-fit', 'Посадка Atelier Verve']];
function team({ role }) {
  const t = read(role, 'team');
  let body;
  if (role === 'advisor') {
    const m = t.mine;
    body = `<div class="mx-grid">
      ${card('My Performance', m ? `<div class="mx-kpis">${kpi('Обещания выполнены', String(m.promisesKept))}${kpi('Обещания открыты', String(m.promisesOpen))}${kpi('Follow-up', String(m.followUps))}${kpi('Примерки', String(m.fittings))}</div>
        <p>Навыки: ${m.skills.map((s) => tag(SKILLS.find(([k]) => k === s)?.[1] ?? s, 'good')).join(' ')}</p>
        <p class="mx-muted">Продажи в деньгах — только при отдельном решении компании о видимости. Без комиссий и цифр коллег.</p>` : `<p>План адаптации нового сотрудника</p>${noOps('Личного прогресса ещё нет')}`, { hero: true })}
      ${feedCard(t.feed)}${recognitionCard(t.recognition)}${academyCard(t.academy, false)}
    </div><p class="mx-muted" style="margin-top:12px">График и матрица навыков команды ведёт менеджер магазина. ${noAccess('кадровые заметки менеджера')}</p>`;
  } else {
    const own = storesFor(role);
    const rota = t.rota.filter((r) => own.includes(r.store));
    const rows = rota.map((r) => {
      const o = { day: r.day, store: fmt.store(r.store), people: r.slots.map((s) => fmt.person(s.person)).join(', '), gap: r.gap };
      for (const [k] of SKILLS) o[k] = r.slots.some((s) => s.skills.includes(k));
      return o;
    });
    const cols = [{ key: 'day', label: 'Смена' }, ...(own.length > 1 ? [{ key: 'store', label: 'Магазин' }] : []), { key: 'people', label: 'Сотрудники' },
      ...SKILLS.map(([k, l]) => ({ key: k, label: l, fmt: (v) => (v ? tag('покрыто', 'good') : tag('пробел', 'bad')) })),
      { key: 'gap', label: 'Пробел', fmt: (v) => (v ? esc(v) : noOps('нет')) }];
    const gaps = rota.filter((r) => r.gap);
    body = `${card('Rota / Schedule: покрытие смен и навыков', rows.length ? table(cols, rows, { flag: (r) => Boolean(r.gap) }) : noOps('Смен в графике нет'), { hero: true })}
      ${gaps.length ? `<div style="margin-top:14px">${card('Atlas: предложение', `<ul class="mx-list">${gaps.map((g) => `<li>${esc(g.day)}: ${esc(g.gap)}. Варианты: парная смена с сотрудником, у которого есть навык, или короткий модуль Academy.</li>`).join('')}</ul>
        ${role === 'store' ? `<div class="mx-actions">${btn('Назначить модуль Academy', 'data-assign', true)}${btn('Отметить наставника в Recognition', 'data-recog')}</div><p class="mx-muted" data-out></p>` : '<p class="mx-muted">Смены утверждает и обучение назначает менеджер магазина.</p>'}`)}</div>` : ''}
      <div class="mx-grid" style="margin-top:14px">
        ${card('My Performance', '<p class="mx-muted">Личный прогресс виден только самому сотруднику. Комиссии и цифры коллег не показываются; это не рейтинг по продажам.</p>')}
        ${feedCard(t.feed)}${recognitionCard(t.recognition)}${academyCard(t.academy, true)}
      </div>`;
  }
  return {
    html: screen({ title: 'Team & Academy', question: 'Где не хватает покрытия смен или навыков, кому нужна помощь и что команде подготовить?', body }),
    bind(root) {
      const out = root.querySelector('[data-out]');
      root.querySelector('[data-assign]')?.addEventListener('click', () => { out.textContent = 'Макет: модуль назначен (только на этой странице).'; });
      root.querySelector('[data-recog]')?.addEventListener('click', () => { out.textContent = 'Макет: наставник отмечен в Recognition (только на этой странице).'; });
    },
  };
}
const feedCard = (feed) => card('Team Feed', feed.length ? `<ul class="mx-list">${feed.map((f) => `<li>${esc(stamp(f.at))} · ${esc(fmt.person(f.by))}: ${esc(f.text)}</li>`).join('')}</ul>` : noOps('Записей нет'));
const recognitionCard = (rec) => card('Recognition', rec.length ? `<ul class="mx-list">${rec.map((r) => `<li><b>${esc(fmt.person(r.to))}</b> — ${esc(r.for)} <span class="mx-muted">от ${esc(fmt.person(r.by))}, ${dmy(r.at)}</span></li>`).join('')}</ul>` : noOps('Признаний пока нет'));
const academyCard = (ac, showAssignees) => card('Academy', ac.length ? `<ul class="mx-list">${ac.map((a) => `<li class="mx-row"><span><b>${esc(a.title)}</b> · ${a.minutes} мин${showAssignees ? ` · назначено: ${a.assigned.map((p) => esc(fmt.person(p))).join(', ')}` : ''}</span>${tag(a.state === 'assigned' ? 'Назначен' : a.state, 'info')}</li>`).join('')}</ul>` : noOps('Модулей не назначено'));

export const routes = {
  '/store': storeHome,
  '/receiving': receiving,
  '/receiving-queue': receivingQueue,
  '/stores': storesScreen,
  '/till': till,
  '/sell': sell,
  '/team': team,
};
