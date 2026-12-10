// [Проект] / Mockup — Package 4: Finance, Control & Release. Finance Home, Finance & Reports (Bank Lines, Close & VAT),
// Delivery Release. Every figure is read through read(); AccessDenied propagates to the router.
// Atlas proposes candidates and drafts; it never pays, never files, never confirms. Nothing here has a real effect.
import { read, can, fmt } from '../access.js';
import { movePack } from '../actions.js';
import { AS_OF } from '../data.js';
import { screen, card, kpi, table, tag, link, btn, noSource, noOps, noAccess, eur, eurNet, esc } from '../ui.js';

const dt = (s) => (s ? String(s).slice(0, 16).replace('T', ' ') : '—');
const day = (s) => (s ? `${s.slice(8, 10)}.${s.slice(5, 7)}` : '—');
const sum = (rs, k) => rs.reduce((a, r) => a + (r[k] ?? 0), 0);
const PACK_LABEL = { draft: 'Черновик', submitted: 'На согласовании', approved: 'Утверждён', bank_confirmed: 'Подтверждено банком' };
const PACK_STEPS = ['draft', 'submitted', 'approved', 'bank_confirmed'];
const INV_STATUS = { disputed: ['Спор', 'bad'], matched: ['Сопоставлен', 'good'], unlinked: ['Без связки', 'warn'] };
const RECON = { ok: ['сверено', 'good'], gap: ['пропуск источника', 'bad'], partial: ['частично', 'warn'] };
const invTag = (s) => tag(...(INV_STATUS[s] ?? [s]));
const reconTag = (r) => tag(...(RECON[r] ?? [r ?? '—']));
const linkState = (i) => (i.order == null ? tag('Связь с приёмкой не установлена', 'warn')
  : i.status === 'disputed' ? tag('Связано: заказ + приёмка, есть расхождение', 'bad')
  : i.noLines ? tag('Связано с заказом; нет детализации по строкам', 'warn') : tag('Связано: заказ + приёмка', 'good'));
const invRoute = (i) => `/dd/invoices?supplier=${encodeURIComponent(i.supplier)}&invoice=${encodeURIComponent(i.id)}`;

/** Revenue / VAT / GP from the sales collection. Season to date (W46): the data has no period-level revenue split. */
function revenue(role) {
  const s = read(role, 'sales');
  const out = { net: sum(s, 'net'), vat: sum(s, 'vat') };
  if (s.some((r) => 'cogs' in r)) {
    const withCost = s.filter((r) => r.cogs != null);
    out.gp = sum(withCost, 'gp'); out.netWithCost = sum(withCost, 'net');
    out.gm = out.netWithCost ? Math.round((out.gp / out.netWithCost) * 1000) / 10 : null;
    out.excluded = s.filter((r) => r.cogs == null).map((r) => `${r.name} · ${fmt.store(r.store)} (${fmt.eur(r.net)} без НДС)`);
  }
  return out;
}

function packBoard(pack, note = '') {
  const cols = PACK_STEPS.map((st, i) => {
    const here = pack.state === st;
    return `<div><small class="mx-muted">Шаг ${i + 1} из 4</small><div><b>${PACK_LABEL[st]}</b></div>
      ${here ? `<div style="margin-top:6px">${tag(pack.id, 'info')} ${eurNet(pack.amount)}</div>
        <div class="mx-muted">Счета: ${pack.items.map(esc).join(', ')}</div>
        <div class="mx-muted">Готовит: ${esc(fmt.person(pack.preparedBy))} · утверждает: ${esc(fmt.person(pack.approver))}</div>
        <div class="mx-muted">Банк: ${pack.bankConfirmed ? 'подтвердил' : 'подтверждения нет'}</div>` : noOps('Пакетов нет')}</div>`;
  }).join('');
  return `<div class="mx-status">${cols}</div>${note ? `<p class="mx-muted">${note}</p>` : ''}
    <p class="mx-muted">«Оплачено» — только после утверждения подписантом и подтверждения банка. Такой кнопки здесь нет: Atlas и ORVUM не платят.</p>`;
}

/* ----------------------------------------------------------------- Finance Home */
function financeHome({ role, simple }) {
  const invoices = read(role, 'invoices');
  const lines = read(role, 'bankLines');
  const pack = read(role, 'paymentPack');
  const close = read(role, 'close');
  const sources = read(role, 'sources');
  const shifts = read(role, 'shifts');
  const rev = revenue(role);
  const src = (id) => sources.find((s) => s.id === id);
  const blocked = close.checklist.filter((c) => c.state === 'blocked');

  // 1. Deadlines + freshness
  const due = [...invoices].filter((i) => i.due).sort((a, b) => a.due.localeCompare(b.due));
  const deadlines = `<ul class="mx-list">
    ${due.map((i) => `<li class="mx-row"><span><b>${day(i.due)}</b> · оплата ${esc(i.id)} (${esc(fmt.brand(i.supplier))}) ${invTag(i.status)}</span>
      <span>${eurNet(i.net)} · НДС ${eur(i.vat)}</span></li>`).join('')}
    <li class="mx-row"><span><b>Закрытие периода ${esc(close.period)}</b></span><span>${noSource('регламент сроков закрытия', 'Close & VAT')}</span></li>
    <li class="mx-row"><span><b>Подача НДС за ${esc(close.period)}</b></span><span>${noSource('календарь подачи НДС', 'Close & VAT')}</span></li></ul>
    <h4 class="mx-muted" style="margin:10px 0 4px">Свежесть данных</h4>
    ${table([{ key: 'name', label: 'Источник' }, { key: 'freshness', label: 'Обновлено', fmt: (v) => esc(dt(v)) }, { key: 'recon', label: 'Сверка', fmt: reconTag }],
      ['bank', 'pos'].map(src).filter(Boolean))}
    <p class="mx-muted">Реестр счетов поставщиков: ${noSource('отметка свежести реестра счетов')}</p>`;

  // 2. Discrepancies and disputed documents
  const disc = [
    ...lines.filter((l) => l.state !== 'matched').map((l) => ({ what: `Строка банка ${l.id}: ${l.text}`, amount: fmt.eur(l.amount), base: 'сумма выписки',
      source: 'Банк', owner: l.state === 'candidate' ? `${fmt.person('klara')} (подтвердить кандидата ${l.match})` : 'не назначен',
      state: l.state === 'candidate' ? tag('кандидат Atlas', 'info') : tag('не сопоставлена', 'bad'), route: `/bank?tab=bank&line=${l.id}` })),
    ...invoices.filter((i) => i.status !== 'matched').map((i) => ({ what: `${i.id} · ${fmt.brand(i.supplier)} — ${i.reason ?? ''}${i.lines.find((x) => x.act) && !(i.reason ?? '').includes(i.lines.find((x) => x.act).act) ? ` (акт ${i.lines.find((x) => x.act).act})` : ''}`,
      amount: i.diff != null ? `${fmt.eur(i.diff)} расхождение · счёт ${fmt.eur(i.net)} без НДС` : `${fmt.eur(i.net)} без НДС · НДС ${fmt.eur(i.vat)}`, base: 'без НДС',
      source: 'Supplier Invoices', owner: fmt.person(i.owner), state: invTag(i.status), route: invRoute(i) })),
  ];
  const discHtml = table([{ key: 'what', label: 'Документ' }, { key: 'amount', label: 'Сумма', num: true }, { key: 'source', label: 'Источник' },
    { key: 'owner', label: 'Ответственный' }, { key: 'state', label: 'Статус', fmt: (v) => v }, { key: 'route', label: '', fmt: (v) => link(v, 'Открыть') }], disc)
    + `<p class="mx-muted">Продажи в ожидании оплаты: ${noSource('эквайринг / отложенные оплаты')}</p>`;

  // 3. Payment pack by status
  const packHtml = pack.length ? `<div data-pack>${packBoard(pack[0])}</div>
    <div class="mx-actions">${can(role, 'preparePayments') && pack[0].state === 'draft' ? btn('Подготовить пакет на согласование', 'data-act="submit-pack"', true) : ''}
      ${!can(role, 'preparePayments') ? `<span class="mx-muted">Роль готовит только своё: подготовка пакета — Finance; утверждение — подписант в Decision Room.</span>` : ''}
      ${link('/decisions', 'Decision Room')}</div><p class="mx-muted" data-pack-msg></p>` : noOps('Платёжных пакетов нет');

  // 4. Close and VAT
  const closeHtml = `<div class="mx-kpis">
      ${kpi('Выручка, без НДС', fmt.eur(rev.net), `Сезон ${AS_OF.season} по ${AS_OF.week}`)}
      ${kpi('НДС с продаж (отдельно)', fmt.eur(rev.vat), 'не входит в выручку')}
      ${kpi('Сумма с НДС', fmt.eur(rev.net + rev.vat), 'справочно: выручка + НДС, подписано')}
      ${'gp' in rev ? kpi('Валовая прибыль, без НДС', fmt.eur(rev.gp), 'только строки с себестоимостью') : ''}
      ${'gm' in rev ? kpi('Валовая маржа', fmt.pct(rev.gm), 'GP / выручка без НДС тех же строк') : ''}
      ${kpi('НДС предварительный', fmt.eur(close.vatPreliminary), `период ${close.period}, расчёт`)}
      ${kpi('НДС подтверждённый / поданный', close.vatFiled == null ? '<span class="mx-state">не подан</span>' : fmt.eur(close.vatFiled), 'подаёт человек, не Atlas')}
    </div>
    ${rev.excluded?.length ? `<p class="mx-muted">Исключено из расчёта маржи (нет себестоимости): ${rev.excluded.map(esc).join('; ')}</p>` : ''}
    <p class="mx-muted">Выручка по периоду ${esc(close.period)} в данных не выделена — показан сезон по ${AS_OF.week}.</p>
    ${blocked.length ? `<p>${tag('Период не готов к закрытию', 'bad')} ${blocked.map((b) => esc(`${b.item}: ${b.note ?? ''}`)).join('; ')}</p>` : tag('Блокирующих пунктов нет', 'good')}
    <div class="mx-actions">${link('/close', 'Открыть Close & VAT', 'mx-btn mx-primary')}</div>`;

  // Simple: Priorities (hold/discrepancy and nearest deadline), reconciliation still one click
  const disputed = invoices.find((i) => i.status === 'disputed');
  const unmatched = lines.find((l) => l.state === 'unmatched');
  const priorities = card('Приоритеты', `<ol class="mx-list">
      ${disputed ? `<li class="mx-row"><span>Удержать ${esc(disputed.id)}: ${esc(disputed.reason)} · ${fmt.eur(disputed.diff)}</span>${link(invRoute(disputed), 'Открыть счёт')}</li>` : ''}
      ${unmatched ? `<li class="mx-row"><span>Сверить строку банка ${esc(unmatched.id)} · ${fmt.eur(unmatched.amount)} · ${esc(unmatched.text)}</span>${link(`/bank?tab=bank&line=${unmatched.id}`, 'Сверить строки')}</li>` : ''}
      ${due[0] ? `<li class="mx-row"><span>Ближайший срок: ${day(due[0].due)} — ${esc(due[0].id)}, ${fmt.eur(due[0].net)} без НДС</span>${link('/bank', 'Показать всё')}</li>` : ''}
    </ol>`, { hero: true });

  const posOpen = shifts.filter((s) => s.state !== 'closed_reconciled');
  const body = `${simple ? priorities : ''}
    <div class="mx-grid">
      ${card('1. Ближайшие сроки и свежесть данных', deadlines, { hero: !simple })}
      ${card('2. Расхождения и спорные документы', discHtml + `<div class="mx-actions">${link('/bank?tab=bank', 'Сверить строки')}${disputed ? link(invRoute(disputed), 'Открыть счёт') : ''}</div>`)}
    </div><div class="mx-grid" style="margin-top:14px">
      ${card('3. Платёжный пакет по статусам', packHtml)}
      ${card('4. Закрытие периода и НДС', closeHtml + (posOpen.length ? `<p class="mx-muted">Смены POS не сверены: ${posOpen.map((s) => esc(`${fmt.store(s.store)} ${day(s.date)} — ${s.state === 'no_source' ? 'нет источника' : 'смена открыта'}`)).join('; ')}</p>` : ''))}
    </div>
    <p class="mx-muted">Atlas предлагает кандидатов сверки и собирает черновик пакета. Atlas не платит, не утверждает и не подаёт отчётность. CRM-профили и заметки клиентов здесь не читаются.</p>`;

  return {
    html: screen({ title: 'Finance Home', question: 'Что сверить, что удержать и что готово к согласованию?', body }),
    bind(root, ctx) {
      root.querySelector('[data-act="submit-pack"]')?.addEventListener('click', (e) => {
        const msg = root.querySelector('[data-pack-msg]');
        try {
          const next = movePack(ctx.role, read(ctx.role, 'paymentPack')[0], 'submitted');
          root.querySelector('[data-pack]').innerHTML = packBoard(next, `Mock: пакет ${esc(next.id)} передан подписанту ${esc(fmt.person(next.approver))} в Decision Room. Состояние изменено только на этой странице; реального эффекта нет.`);
          e.currentTarget.remove();
          msg.textContent = 'Следующий шаг — утверждение подписантом, затем подтверждение банка. Только после этого возможно «Оплачено».';
        } catch (err) { msg.textContent = err.message; }
      });
    },
  };
}

/* ----------------------------------------------------------------- Finance & Reports / Bank Lines / Close & VAT */
const TABS = [['ap', 'Accounts Payable & Reports'], ['bank', 'Bank Lines'], ['close', 'Close & VAT']];

function financeReports({ role, path, params }) {
  const active = path === '/close' ? 'close' : (TABS.some(([k]) => k === params.tab) ? params.tab : 'ap');
  const invoices = read(role, 'invoices');
  const lines = read(role, 'bankLines');
  const accounts = read(role, 'bankBalance');
  const close = read(role, 'close');
  const releases = read(role, 'releases');
  const shifts = read(role, 'shifts');
  const sources = read(role, 'sources');
  const rev = revenue(role);
  const openInv = invoices.filter((i) => !i.paid);

  // Five separate contours, never mixed
  const contours = `<div class="mx-grid">
    ${card('Деньги', `<div class="mx-kpis">${accounts.map((a) => kpi(`Остаток на счёте · ${a.name}`, fmt.eur(a.balance), `выписка на ${dt(a.asOf)}`)).join('')}</div>`)}
    ${card('Выручка', `<div class="mx-kpis">${kpi('Без НДС', fmt.eur(rev.net), `сезон ${AS_OF.season} по ${AS_OF.week}`)}${kpi('С НДС', fmt.eur(rev.net + rev.vat), 'отдельная база')}</div>`)}
    ${card('Обязательства', `<div class="mx-kpis">${kpi('Счета к оплате, без НДС', fmt.eur(sum(openInv, 'net')), `${openInv.length} счёта`)}${kpi('НДС по счетам', fmt.eur(sum(openInv, 'vat')), 'отдельно')}${kpi('Партии к выпуску', fmt.eur(sum(releases, 'commitment')), 'Delivery Release, обязательство')}</div>`)}
    ${card('НДС', `<div class="mx-kpis">${kpi('Предварительный', fmt.eur(close.vatPreliminary), `период ${close.period}`)}${kpi('Поданный', close.vatFiled == null ? '<span class="mx-state">не подан</span>' : fmt.eur(close.vatFiled))}</div>`)}
    ${card('Маржа', 'gp' in rev ? `<div class="mx-kpis">${kpi('Валовая прибыль, без НДС', fmt.eur(rev.gp))}${kpi('Валовая маржа', fmt.pct(rev.gm))}</div>${rev.excluded.length ? `<p class="mx-muted">Исключено из расчёта маржи: ${rev.excluded.map(esc).join('; ')}</p>` : ''}` : noAccess('маржа'))}
  </div>`;

  // Tab 1: Accounts Payable & Reports
  const apRows = invoices.map((i) => ({ ...i, supplierName: fmt.brand(i.supplier), payFact: null, link: invRoute(i) }));
  const ap = table([
    { key: 'id', label: 'Счёт' }, { key: 'supplierName', label: 'Поставщик' }, { key: 'order', label: 'Заказ', fmt: (v) => (v ? esc(v) : '<span class="mx-state">нет связи</span>') },
    { key: 'net', label: 'Сумма без НДС', num: true, fmt: eur }, { key: 'vat', label: 'НДС', num: true, fmt: eur },
    { key: 'due', label: 'Срок оплаты', fmt: (v) => esc(day(v)) },
    { key: 'payFact', label: 'Факт платежа', fmt: (v, r) => { const c = lines.find((l) => l.match === r.id); return c ? `${tag(`кандидат ${c.id}`, 'info')} не подтверждён` : '<span class="mx-state">Платёж не зафиксирован</span>'; } },
    { key: 'diff', label: 'Расхождение', num: true, fmt: (v) => (v == null ? '<span class="mx-state">не рассчитано</span>' : fmt.eur(v)) },
    { key: 'status', label: 'Подтверждение', fmt: invTag }, { key: 'order', label: 'Связка', fmt: (v, r) => linkState(r) },
    { key: 'owner', label: 'Ответственный', fmt: (v) => esc(fmt.person(v)) }, { key: 'link', label: '', fmt: (v) => link(v, 'Deep Dive') },
  ], apRows, { flag: (r) => r.status !== 'matched' });

  // Tab 2: Bank Lines — two panes, statement ↔ posting / receipt / invoice
  const sel = lines.find((l) => l.id === params.line) ?? lines.find((l) => l.state !== 'matched') ?? lines[0];
  const candidate = (l) => {
    if (l.state === 'matched') return `${tag('Подтверждено', 'good')} Сопоставлено с ${esc(l.match)} (${/^INV/.test(l.match) ? 'счёт' : 'проводка эквайринга / смена POS'}).`;
    if (l.state === 'candidate') {
      const inv = invoices.find((i) => i.id === l.match);
      return `<p>${tag('Предложение Atlas', 'info')} Кандидат: <b>${esc(l.match)}</b>${inv ? ` · ${esc(fmt.brand(inv.supplier))} · ${eurNet(inv.net)} · НДС ${eur(inv.vat)} · срок ${day(inv.due)}` : ''}</p>
        <p class="mx-muted">Совпадение: сумма ${fmt.eur(Math.abs(l.amount))} = сумме счёта; номер счёта в назначении платежа. Подтверждает человек.</p>
        <div class="mx-actions">${btn('Подтвердить сопоставление', `data-confirm="${esc(l.id)}"`, true)}${btn('Отклонить кандидата', `data-reject="${esc(l.id)}"`)}</div>`;
    }
    return `${tag('Не сопоставлена', 'bad')} <p>${noOps('Кандидатов нет: Atlas не достраивает связь без документа.')}</p>
      <div class="mx-actions">${btn('Назначить ответственного', `data-assign="${esc(l.id)}"`)}${link('/bank?tab=ap', 'Найти счёт вручную')}</div>`;
  };
  const bank = `<div class="mx-grid">
    ${card('Выписка банка', table([{ key: 'id', label: 'Строка' }, { key: 'date', label: 'Дата', fmt: (v) => esc(day(v)) }, { key: 'text', label: 'Назначение' },
      { key: 'amount', label: 'Сумма', num: true, fmt: (v) => fmt.eur(v) }, { key: 'state', label: 'Статус', fmt: (v) => ({ matched: tag('сверено', 'good'), candidate: tag('кандидат', 'info'), unmatched: tag('не сопоставлена', 'bad') }[v]) }],
      lines, { onRow: (r) => r.id, flag: (r) => r.state === 'unmatched' }) + `<p class="mx-muted">Выписка на ${esc(dt(sources.find((s) => s.id === 'bank')?.freshness))}. Выберите строку.</p>`)}
    ${card('Проводка / чек / счёт', lines.map((l) => `<div data-bl-pane="${esc(l.id)}" ${l === sel ? '' : 'hidden'}><h4 style="margin:0 0 6px">${esc(l.id)} · ${fmt.eur(l.amount)}</h4>${candidate(l)}<p class="mx-muted" data-bl-msg></p></div>`).join(''))}
  </div>`;

  // Tab 3: Close & VAT
  const blocked = close.checklist.filter((c) => c.state === 'blocked');
  const posGap = sources.find((s) => s.id === 'pos')?.recon === 'gap';
  const notReady = blocked.length > 0 || posGap;
  const STATE = { done: tag('выполнено', 'good'), open: tag('открыто', 'warn'), blocked: tag('блокирует', 'bad') };
  const closeTab = `${notReady ? `<p>${tag('Период не готов к закрытию', 'bad')} ${esc(blocked.map((b) => b.note ?? b.item).join('; ') || 'Пропуск источника POS')}</p>` : ''}
    ${table([{ key: 'item', label: 'Пункт' }, { key: 'state', label: 'Статус', fmt: (v) => STATE[v] ?? esc(v) }, { key: 'source', label: 'Источник' },
      { key: 'period', label: 'Период' }, { key: 'owner', label: 'Ответственный', fmt: (v) => esc(fmt.person(v)) }, { key: 'note', label: 'Расхождение / примечание', fmt: (v) => (v ? esc(v) : '—') }],
      close.checklist.map((c) => ({ ...c, period: close.period })), { flag: (r) => r.state === 'blocked' })}
    <h4 class="mx-muted" style="margin:12px 0 4px">Смены POS за период</h4>
    ${table([{ key: 'store', label: 'Магазин', fmt: (v) => esc(fmt.store(v)) }, { key: 'date', label: 'Дата', fmt: (v) => esc(day(v)) },
      { key: 'state', label: 'Состояние', fmt: (v) => ({ open: tag('смена открыта', 'warn'), closed_reconciled: tag('закрыта и сверена', 'good'), no_source: noSource('выгрузка смены', 'POS') }[v] ?? esc(v)) }], shifts)}
    <div class="mx-kpis" style="margin-top:10px">${kpi('НДС предварительный', fmt.eur(close.vatPreliminary), 'расчёт ORVUM')}${kpi('НДС поданный', close.vatFiled == null ? '<span class="mx-state">не подан</span>' : fmt.eur(close.vatFiled), 'подаёт человек')}</div>
    <div class="mx-actions">${btn('Передать закрытие на утверждение подписанту', notReady ? 'disabled title="Период не готов к закрытию"' : 'data-close-submit', !notReady)}</div>
    <p class="mx-muted">Закрытие периода утверждает уполномоченный подписант (Owner). Atlas не закрывает период и не подаёт НДС.</p>`;

  const panes = { ap, bank, close: closeTab };
  const body = `${contours}
    <div class="mx-tabs" role="tablist" data-ftabs>${TABS.map(([k, t]) => `<button role="tab" aria-selected="${k === active}" data-ftab="${k}">${esc(t)}</button>`).join('')}</div>
    ${TABS.map(([k]) => `<div data-fpane="${k}" ${k === active ? '' : 'hidden'}>${panes[k]}</div>`).join('')}
    <p class="mx-muted">Фильтры: юр. лицо Maison Solaris · период ${esc(close.period)} · валюта EUR · все поставщики · счёт «${esc(accounts[0]?.name ?? '—')}» · все статусы сверки · налоговая база раздельно.</p>`;

  return {
    html: screen({ title: 'Finance & Reports', question: 'Что нужно сверить и подтвердить до оплаты и закрытия периода?', body,
      crumbs: `<a href="#/finance">Finance Home</a> → <b>${esc(TABS.find(([k]) => k === active)[1])}</b>` }),
    bind(root) {
      root.querySelectorAll('[data-ftab]').forEach((b) => b.addEventListener('click', () => {
        root.querySelectorAll('[data-ftab]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
        root.querySelectorAll('[data-fpane]').forEach((p) => { p.hidden = p.dataset.fpane !== b.dataset.ftab; });
      }));
      root.querySelectorAll('[data-fpane="bank"] tr[data-row]').forEach((tr) => tr.addEventListener('click', () => {
        root.querySelectorAll('[data-bl-pane]').forEach((p) => { p.hidden = p.dataset.blPane !== tr.dataset.row; });
      }));
      const say = (el, t) => { const m = el.closest('[data-bl-pane]').querySelector('[data-bl-msg]'); m.textContent = t; };
      root.querySelectorAll('[data-confirm]').forEach((b) => b.addEventListener('click', () => { say(b, `Mock: сопоставление ${b.dataset.confirm} подтверждено человеком (${fmt.person('klara')}). Atlas только предложил; оплата этим не проставляется.`); b.disabled = true; }));
      root.querySelectorAll('[data-reject]').forEach((b) => b.addEventListener('click', () => say(b, 'Mock: кандидат отклонён, строка вернулась в «не сопоставлена».')));
      root.querySelectorAll('[data-assign]').forEach((b) => b.addEventListener('click', () => say(b, `Mock: ответственный назначен — ${fmt.person('klara')}. Задача появится в Tasks & Jobs.`)));
    },
  };
}

/* ----------------------------------------------------------------- Delivery Release (Buying × Finance) */
const REL_STATUS = { ready: ['Готово', 'good'], waiting_finance: ['Ждём Finance', 'warn'], held: ['Удержано', 'bad'], sent: ['Отправлено', 'info'] };

function deliveryRelease({ role }) {
  const releases = read(role, 'releases').sort((a, b) => a.buyerPriority - b.buyerPriority);
  const otb = read(role, 'otb');
  const isBuyer = role === 'buyer';
  const confirms = ['finance', 'owner'].includes(role);
  const free = (brand) => { const b = otb.brands.find((x) => x.brand === brand); return b ? b.limit - b.ordered : null; };
  const rows = releases.map((r) => ({ ...r, brandName: fmt.brand(r.brand), otbFree: free(r.brand) }));

  const cols = [
    { key: 'buyerPriority', label: 'Приоритет Buying', num: true, fmt: (v, r) => `${esc(v)}${isBuyer ? ` <button class="mx-btn" data-up="${esc(r.id)}" title="Выше">↑</button>` : ''}` },
    { key: 'id', label: 'Партия', fmt: (v, r) => link(`/dd/otb?brand=${r.brand}&order=${encodeURIComponent(r.order)}`, `${v} · ${r.order}`, '') },
    { key: 'brandName', label: 'Бренд / поставщик' }, { key: 'due', label: 'Срок', fmt: (v) => esc(day(v)) },
    { key: 'commitment', label: 'Обязательство, без НДС', num: true, fmt: eur },
    { key: 'otbFree', label: 'Лимит: свободный остаток OTB бренда', num: true, fmt: (v) => (v == null ? '<span class="mx-state">нет данных</span>' : v < 0 ? `<span class="mx-tag mx-bad">${fmt.eur(v)} сверх лимита</span>` : fmt.eur(v)) },
    { key: 'effect', label: 'Ожидаемый коммерческий эффект' },
    { key: 'hold', label: 'Причина удержания', fmt: (v) => (v ? esc(v) : '—') },
    { key: 'status', label: 'Статус от Finance', fmt: (v, r) => `<span data-status="${esc(r.id)}">${tag(...REL_STATUS[v])}</span>` },
    { key: 'arrival', label: 'Дата прихода', always: true, fmt: () => '<span class="mx-state">не обещается до подтверждения поставщика</span>' },
  ];
  if (confirms) cols.push({ key: 'act', label: 'Платёжная готовность', always: true, fmt: (v, r) => (r.status === 'waiting_finance'
    ? btn('Подтвердить платёжную готовность', `data-ready="${esc(r.id)}"`, true)
    : r.status === 'held' ? `${btn('Снять удержание', 'disabled title="Неполные условия договора"')}<div class="mx-muted">Автоприоритет заблокирован: неполные условия договора</div>` : '—') });
  if (confirms) cols.push({ key: 'inv', label: 'Счёт / условия оплаты', always: true, fmt: (v, r) => link(`/dd/invoices?supplier=${r.brand}`, 'Supplier Invoices', '') });

  // Finance / Owner only: payment window against the bank position. Buyer never reaches read('bankBalance').
  let cash = '';
  if (confirms) {
    const acc = read(role, 'bankBalance');
    cash = card('Платёжное окно (только Finance и Owner)', `<div class="mx-kpis">${acc.map((a) => kpi(`Остаток на счёте · ${a.name}`, fmt.eur(a.balance), `на ${dt(a.asOf)}`)).join('')}
      ${kpi('Партии к выпуску, обязательство', fmt.eur(sum(releases, 'commitment')), 'без НДС')}</div>
      <p class="mx-muted">Кассовый план в данных не загружен: ${noSource('кассовый план')} — подтверждение готовности остаётся «Ожидает проверки Finance» по существу.</p>`);
  }

  const body = `<p class="mx-muted">Очередь партий у поставщика, ожидающих оплаты или отмашки. Это не Receiving Queue (рампа) и не Delivery Match (окно продавца).</p>
    ${card('Очередь партий', table(cols, rows, { flag: (r) => r.status === 'held' }) + `<p class="mx-muted" data-rel-msg></p>`, { hero: true })}
    <div class="mx-grid" style="margin-top:14px">
      ${card('Кто решает', `<ul class="mx-list"><li>Buyer (${esc(fmt.person('sofia'))}) задаёт коммерческий приоритет.</li>
        <li>Finance (${esc(fmt.person('klara'))}) и Owner (${esc(fmt.person('viktor'))}) подтверждают платёжную готовность и выпуск; платёж утверждает подписант в Decision Room.</li>
        <li>Система не обещает дату прихода до подтверждения поставщика.</li>
        ${isBuyer ? '<li>Для Buying видны только статус от Finance и причина удержания — без денежных позиций компании.</li>' : ''}</ul>`)}
      ${card('Предложение Atlas', `<p>Сопоставляет коммерческую срочность и платёжный график: первой предлагается ${esc(rows[0]?.id ?? '—')} — ${esc(rows[0]?.effect ?? '')}.</p>
        <p class="mx-muted">Допущение: срок поставщика ${esc(day(rows[0]?.due))} подтвердится. Atlas не выпускает партию и не платит.</p>`)}
      ${cash}
    </div>`;

  return {
    html: screen({ title: 'Delivery Release', question: 'Какую партию выпустить у поставщика первой с учётом обязательств, спроса, остатков и доступного бюджета?', body }),
    bind(root, ctx) {
      const msg = root.querySelector('[data-rel-msg]');
      root.querySelectorAll('[data-up]').forEach((b) => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const tr = b.closest('tr'); const prev = tr.previousElementSibling;
        if (prev) tr.parentNode.insertBefore(tr, prev);
        msg.textContent = `Mock: приоритет ${b.dataset.up} повышен Buying. Finance увидит новый порядок; статус оплаты от этого не меняется.`;
      }));
      root.querySelectorAll('[data-ready]').forEach((b) => b.addEventListener('click', () => {
        root.querySelector(`[data-status="${b.dataset.ready}"]`).innerHTML = `${tag('Готово', 'good')} <span class="mx-muted">платёж передан ${esc(fmt.person('viktor'))} на утверждение</span>`;
        b.disabled = true;
        msg.textContent = `Mock: ${fmt.person(ctx.role === 'owner' ? 'viktor' : 'klara')} подтвердил(а) платёжное окно. Оплата не проведена; после снятия блока партия перейдёт в «Отправлено».`;
      }));
    },
  };
}

export const routes = {
  '/finance': financeHome,
  '/bank': financeReports,
  '/close': financeReports,
  '/release': deliveryRelease,
};
