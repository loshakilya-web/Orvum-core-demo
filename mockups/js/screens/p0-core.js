// [Проект] / Mockup — Package 0: Core & Governance. Every figure comes through read(); nothing approves for a person.
import { read, can, fmt, atlas, ROLES, routeAllowed } from '../access.js';
import { AS_OF } from '../data.js';
import { moveDecision, closeTask } from '../actions.js';
import { screen, card, kpi, table, tag, link, btn, esc, noSource, noOps, noAccess, eurNet, askAnswer, ifCan, statusLabel, bindRows } from '../ui.js';

const sum = (rows, k) => rows.reduce((a, r) => a + (r[k] ?? 0), 0);

function ownerHome({ role, simple }) {
  const sales = read(role, 'sales'); const stock = read(role, 'stock'); const decisions = read(role, 'decisions'); const sources = read(role, 'sources');
  const net = sum(sales, 'net'); const vat = sum(sales, 'vat');
  const withCost = sales.filter((r) => r.cogs != null); const gp = sum(withCost, 'gp'); const netWithCost = sum(withCost, 'net');
  const gm = netWithCost ? Math.round((gp / netWithCost) * 1000) / 10 : null;
  const confirmedStock = stock.filter((x) => x.valueCostNet != null); const capital = sum(confirmedStock, 'valueCostNet');
  const unconfirmed = stock.filter((x) => x.valueCostNet == null).length;
  const pos = sources.find((s) => s.id === 'pos');
  const main = decisions.find((d) => d.id === 'D-31');
  const approvals = decisions.filter((d) => d.status === 'approval');
  const signals = decisions.filter((d) => d.status === 'idea');

  const lag = (rows, keyFn, label) => {
    const g = {}; for (const r of rows) { const k = keyFn(r); g[k] ??= { name: k, net: 0, plan: 0 }; g[k].net += r.net; g[k].plan += r.planNet; }
    return Object.values(g).map((x) => ({ ...x, gap: x.net - x.plan, pct: x.plan ? Math.round((x.net / x.plan) * 100) : null })).sort((a, b) => a.gap - b.gap)
      .map((x) => ({ ...x, cut: label }));
  };
  const cuts = [...lag(sales, (r) => fmt.brand(r.brand), 'Бренд'), ...lag(sales, (r) => fmt.store(r.store), 'Магазин'), ...lag(sales, (r) => r.category, 'Категория'), ...lag(sales, (r) => r.gender, 'Пол')];

  const hero = card('Главное решение', `<p><b>${esc(main.title)}</b></p>
    <p class="mx-muted">Причина: в Old Town Пальто AV-08 продано 2 шт. за сезон, остаток 7 (38, 42); в Harbor Gallery продано 9, доступно 1, размер 40 в пути.</p>
    <p>Влияние: ${esc(main.impact)}. Срок: <b>${esc(main.due)}</b>.</p>
    <div class="mx-actions">${link(`/decisions?open=${main.id}`, 'Открыть решение', 'mx-btn mx-primary')} ${link('/dd/brands?brand=av', 'Проверить расчёт')} ${link('/dd/stock?style=AV-08', 'Остатки по размерам')} ${link('/tasks', 'Назначить ответственному')}</div>`, { hero: true });
  const priorities = card('Приоритеты', `<ol>${[main, ...approvals.filter((d) => d.id !== main.id)].slice(0, 3).map((d) => `<li>${esc(d.title)} — ${link(`/decisions?open=${d.id}`, 'Открыть', 'mx-btn')}</li>`).join('')}</ol>
    <a href="#/decisions">Показать всё</a>`);
  const economy = card('Сводка экономики', `<div class="mx-kpis">
    ${kpi('Продажи', eurNet(net), 'Сезон до W46, нетто')}
    ${kpi('НДС к продажам', fmt.eur(vat), 'отдельно, не входит в продажи')}
    ${kpi('Валовая прибыль', eurNet(gp), `без SKU без себестоимости`)}
    ${kpi('Валовая маржа', fmt.pct(gm), 'по строкам с себестоимостью')}
    ${kpi('Капитал в товаре', eurNet(capital), `по себестоимости, только подтверждённый остаток${unconfirmed ? `; ${unconfirmed} поз. без себестоимости не учтены` : ''}`)}
    </div>${pos.recon === 'gap' ? `<p class="mx-state mx-nosrc">Old Town 14.11: ${noSource('чеки POS за день')} — продажи этого дня не показаны как 0.</p>` : ''}`);
  const changed = card('Что изменилось по брендам и магазинам', table([
    { key: 'cut', label: 'Разрез' }, { key: 'name', label: 'Строка' }, { key: 'net', label: 'Факт, без НДС', num: true, fmt: fmt.eur },
    { key: 'plan', label: 'План, без НДС', num: true, fmt: fmt.eur }, { key: 'pct', label: 'Факт/план', num: true, fmt: (v) => (v == null ? '—' : `${v}%`) }],
    cuts.filter((c) => c.gap < 0).slice(0, 6), { flag: (r) => r.pct != null && r.pct < 70, onRow: (r) => (r.cut === 'Бренд' ? `/dd/brands?brand=${r.name === 'Atelier Verve' ? 'av' : 'cb'}` : '/dd/sales') }) +
    '<p class="mx-muted">Отстающие строки сверху; клик — Deep Dive.</p>');
  const rest = card('Остальные решения и сигналы', `<div class="mx-grid"><div><h4>Требует моего утверждения</h4><ul class="mx-list">${approvals.map((d) => `<li>${esc(d.title)} ${tag(statusLabel[d.status], 'warn')}</li>`).join('') || noOps('Нет решений на утверждении')}</ul></div>
    <div><h4>Информационный сигнал</h4><ul class="mx-list">${signals.map((d) => `<li>${esc(d.title)} ${tag('Сигнал', 'info')}</li>`).join('')}</ul></div></div>`);
  const stale = `<div class="mx-card" style="border-color:#6b5226"><b>Дата среза:</b> ${AS_OF.snapshot.slice(0, 16).replace('T', ' ')}. ERP обновлён 13.11 23:00 — капитал по позициям без себестоимости не подтверждён.</div>`;
  return { html: screen({ title: 'Owner Home', question: 'Что требует моего решения сейчас и как это отражается на прибыли и товаре?',
    body: `${simple ? priorities : ''}<div class="mx-grid">${hero}${economy}</div>${stale}<div class="mx-grid">${changed}${rest}</div>` }), bind: bindRows };
}

function decisionsScreen({ role, params }) {
  const all = read(role, 'decisions'); const open = all.find((d) => d.id === params.open);
  const cols = ['idea', 'draft', 'approval', 'verified'];
  const filter = params.status;
  const board = `<div class="mx-status">${cols.map((s) => `<div><b>${statusLabel[s]}</b>${all.filter((d) => d.status === s && (!filter || filter === s)).map((d) =>
    `<p><a href="#/decisions?open=${d.id}">${esc(d.id)} · ${esc(d.title)}</a><br><span class="mx-muted">${esc(d.module)} · ответственный: ${esc(fmt.person(d.owner))}${d.approver ? ` · утверждает: ${esc(fmt.person(d.approver))}` : ''}</span></p>`).join('') || '<p class="mx-muted">—</p>'}</div>`).join('')}</div>`;
  const detail = open ? card(`Решение ${open.id}`, `<p><b>${esc(open.title)}</b> ${tag(statusLabel[open.status], 'info')}</p>
    <p>Влияние: ${esc(open.impact)}</p><p>Контрольная метрика: ${esc(open.checkMetric ?? '—')}, дата проверки: ${esc(open.checkDate ?? '—')}</p>
    <p><b>Доказательства</b> (слепок фильтров на ${esc(open.snapshot)}): ${open.evidence.map((e) => `<a href="#/dd/${e.dd}?snapshot=${encodeURIComponent(open.snapshot)}&path=${encodeURIComponent(e.path.join('/'))}">Deep Dive: ${esc(e.dd)} · ${esc(e.path.join(' → '))}</a>`).join('<br>') || noOps('Нет приложенных доказательств')}</p>
    ${open.status === 'verified' ? `<p>Прогноз: ${open.forecast} · Факт: ${open.actual}</p>` : ''}
    <div class="mx-actions">${open.status === 'approval' ? ifCan(role, 'approveDecisions', btn('Утвердить', `data-approve="${open.id}"`, true)) : ''}
    ${open.status === 'draft' ? btn('Передать на утверждение', `data-submit="${open.id}"`) : ''}${link('/tasks', 'Задачи по решению')}</div>
    <p class="mx-muted">Atlas готовит черновики и раскрывает допущения; утверждает только человек по матрице Settings & Access.</p><div data-result></div>`) : '';
  const ask = card('Ask ORVUM', `<p class="mx-muted">Ответ всегда в 6 блоках: факт → причина → варианты с допущениями → доказательства → кто решает → критерий и дата проверки.</p>
    <div class="mx-row"><input class="mx-input" data-ask value="Почему упала маржа Casa Bellini в Old Town?" style="flex:1">${btn('Спросить', 'data-ask-go', true)}</div><div data-ask-out></div>`);
  return { html: screen({ title: 'Atlas · Decisions · Decision Room · Ask ORVUM', question: 'Что произошло, почему, какие есть варианты, где доказательства, кто решает и как мы проверим результат?',
    body: `<div class="mx-tabs">${['', ...cols].map((s) => `<a class="mx-btn" href="#/decisions${s ? `?status=${s}` : ''}">${s ? statusLabel[s] : 'Все статусы'}</a>`).join('')}</div>${board}<div class="mx-grid" style="margin-top:14px">${detail}${ask}</div>` }),
    bind(root) {
      root.querySelector('[data-ask-go]')?.addEventListener('click', () => { root.querySelector('[data-ask-out]').innerHTML = askAnswer(atlas(role, root.querySelector('[data-ask]').value)); });
      root.querySelector('[data-approve]')?.addEventListener('click', (e) => {
        try { const d = moveDecision(role, open, 'approved'); root.querySelector('[data-result]').innerHTML = `<p>${tag('Утверждено (макет)', 'good')} контроль: ${esc(d.checkMetric)} на ${esc(d.checkDate)}</p>`; e.target.disabled = true; }
        catch (err) { root.querySelector('[data-result]').innerHTML = `<p class="mx-state mx-noacc">${esc(err.message)}</p>`; }
      });
      root.querySelector('[data-submit]')?.addEventListener('click', (e) => { const d = moveDecision(role, open, 'approval'); root.querySelector('[data-result]').innerHTML = `<p>${tag(statusLabel[d.status], 'warn')} передано ${esc(fmt.person(d.approver))}</p>`; e.target.disabled = true; });
    } };
}

function tasksScreen({ role }) {
  const tasks = read(role, 'tasks');
  const statusName = { new: 'Новая', in_progress: 'В работе', blocked: 'Заблокирована', review: 'На проверке', done: 'Выполнена' };
  const body = tasks.length ? table([
    { key: 'title', label: 'Задача' }, { key: 'owner', label: 'Ответственный', fmt: (v) => esc(fmt.person(v)) }, { key: 'due', label: 'Срок' },
    { key: 'blocker', label: 'Блокер / зависимость', fmt: (v) => (v ? `<span class="mx-tag mx-bad">${esc(v)}</span>` : '—') },
    { key: 'source', label: 'Источник', fmt: (v) => (v?.startsWith('D-') ? `<a href="#/decisions?open=${esc(v)}">${esc(v)}</a>` : esc(v)) },
    { key: 'criterion', label: 'Критерий подтверждения' }, { key: 'status', label: 'Статус', fmt: (v) => esc(statusName[v] ?? v) },
    { key: 'id', label: '', fmt: (v, r) => (r.status === 'done' ? '' : `<button class="mx-btn" data-close="${esc(v)}">Закрыть</button>`) }], tasks, { flag: (r) => r.status === 'blocked' })
    : noOps('Активных задач нет');
  return { html: screen({ title: 'Tasks & Jobs', question: 'Кто отвечает за задачу, что её блокирует, какой срок и как подтвердить результат?',
    body: `<p class="mx-muted">Три сущности разделены: ${tag('Сигнал', 'info')} — информация, ${tag('Решение', 'warn')} — в Decision Room, ${tag('Задача', 'good')} — исполнение с подтверждающим фактом.</p>${card('Задачи', body)}<div data-result></div>` }),
    bind(root) { root.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => {
      const t = tasks.find((x) => x.id === b.dataset.close);
      try { closeTask(role, t, null); } catch (e) { root.querySelector('[data-result]').innerHTML = `<p class="mx-state mx-noacc">${esc(e.message)}</p>`; }
    })); } };
}

function connectScreen({ role }) {
  const src = read(role, 'sources');
  const recon = { ok: ['Сверено и актуально', 'good'], gap: ['Пропуск периода', 'bad'], partial: ['Частично', 'warn'] };
  if (role !== 'owner') {
    return { html: screen({ title: 'Свежесть данных', question: 'Можно ли прямо сейчас доверять этим цифрам?',
      body: card('Индикатор свежести', `<ul class="mx-list">${src.map((s) => `<li class="mx-row"><span>${esc(s.name)}</span><span>${tag(recon[s.recon][0], recon[s.recon][1])} ${esc(s.freshness.slice(5, 16).replace('T', ' '))}</span></li>`).join('')}</ul><p class="mx-muted">Админ-логи сверки доступны только администратору/владельцу.</p>`) }) };
  }
  const unreliable = src.filter((s) => s.recon !== 'ok' || s.gaps).flatMap((s) => s.affects.map((a) => `${a} (${s.name})`));
  return { html: screen({ title: 'Connect & Data Trust', question: 'Можно ли прямо сейчас доверять этим цифрам и принимать по ним решения?',
    body: `${card('Что сейчас нельзя считать надёжным', `<ul>${unreliable.map((u) => `<li>${esc(u)}</li>`).join('')}</ul><p class="mx-muted">Зависимые выводы теряют статус подтверждённых до завершения сверки.</p>`, { hero: true })}
    ${card('Реестр источников', table([{ key: 'name', label: 'Источник' }, { key: 'connected', label: 'Статус подключения', fmt: (v) => (v ? tag('Подключено', 'good') : tag('Проект / не подключено', 'proj')) },
      { key: 'freshness', label: 'Свежесть', fmt: (v) => esc(v.slice(0, 16).replace('T', ' ')) }, { key: 'coverage', label: 'Покрытие' },
      { key: 'recon', label: 'Сверка', fmt: (v) => tag(recon[v][0], recon[v][1]) }, { key: 'gaps', label: 'Открытые пропуски', num: true }], src))}
    ${card('Лог сверки: POS Old Town', '<ul class="mx-list"><li>14.11 — выгрузка чеков не получена → затронуты: смена ot-2026-11-14, Close & VAT, Store Home (Old Town)</li><li>13.11 — сверено</li></ul><p>Atlas: 1) запросить повторную выгрузку; 2) сверить Z-отчёт; 3) снять предупреждения после сверки.</p>')}` }) };
}

function settingsScreen({ role }) {
  const flags = (r) => [r.rights.workbench, r.rights.preparePayments || r.label === 'Buyer', r.rights.approveDecisions, true];
  const matrix = Object.entries(ROLES).map(([k, r]) => ({ role: r.label, who: fmt.person(r.person), scope: r.stores.map(fmt.store).join(', '),
    read: tag('Чтение', 'good'), prep: flags(r)[1] ? tag('Подготовка', 'good') : '—', appr: r.rights.approveDecisions ? tag('Утверждение', 'good') : '—', exec: tag('Исполнение', 'good'),
    cost: r.rights.cost ? 'да' : 'нет', bank: r.rights.bankBalance ? 'да' : 'нет', admin: r.rights.adminAccess ? 'да' : 'нет' }));
  const rules = read(role, 'approvalRules'); const audit = read(role, 'audit');
  const conflicts = ['Нет дублёра утверждающего: все утверждения на Виктора', 'Магазину доступ к себестоимости закрыт — конфликтов нет'];
  return { html: screen({ title: 'Settings & Access', question: 'Кто что видит, кто готовит, кто утверждает и кто исполняет?',
    body: `${card('Матрица ролей (ровно 5 ролей; склад — только точка входа в Receiving Queue)', table([{ key: 'role', label: 'Роль' }, { key: 'who', label: 'Сотрудник' }, { key: 'scope', label: 'Область' },
      { key: 'read', label: 'Чтение' }, { key: 'prep', label: 'Подготовка' }, { key: 'appr', label: 'Утверждение' }, { key: 'exec', label: 'Исполнение' },
      { key: 'cost', label: 'Себестоимость' }, { key: 'bank', label: 'Остатки банка' }, { key: 'admin', label: 'Управление доступом' }], matrix))}
    <div class="mx-grid">${card('Правила согласования', table([{ key: 'area', label: 'Область' }, { key: 'prepares', label: 'Готовит' }, { key: 'approves', label: 'Утверждает' }], rules))}
    ${card('Тест роли', `<p>Проверка применяется к UI, API, поиску, экспорту, URL и Atlas.</p><select class="mx-input" data-test-role>${Object.entries(ROLES).map(([k, r]) => `<option value="${k}">${esc(r.label)}</option>`).join('')}</select><div data-test-out></div>`)}
    ${card('Конфликты прав (Atlas)', `<ul>${conflicts.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`)}
    ${card('Журнал изменений (неизменяемый)', `<ul class="mx-list">${audit.map((a) => `<li>${esc(a.at.replace('T', ' '))} · ${esc(fmt.person(a.by))}: ${esc(a.what)}</li>`).join('')}</ul>`)}</div>` }),
    bind(root) {
      const out = root.querySelector('[data-test-out]'); const sel = root.querySelector('[data-test-role]');
      const run = () => {
        const r = sel.value; const checks = [['/dd/sales', 'Deep Dive: Sales & Margin'], ['/dd/otb', 'Deep Dive: Open-to-Buy'], ['/bank', 'Остатки и строки банка'], ['/clients', 'Клиенты'], ['/settings', 'Управление доступом']];
        let cost = 'скрыта'; try { const s = read(r, 'sales'); cost = s.some((x) => 'cogs' in x) ? 'видна' : 'скрыта (вырезана на чтении)'; } catch { cost = 'нет доступа к продажам'; }
        out.innerHTML = `<ul>${checks.map(([p, t]) => `<li>${esc(t)}: ${routeAllowed(r, p) ? tag('доступно', 'good') : tag('нет прав', 'bad')}</li>`).join('')}<li>Себестоимость: ${esc(cost)}</li><li>Магазины: ${esc(ROLES[r].stores.map(fmt.store).join(', '))}</li></ul>`;
      };
      sel.addEventListener('change', run); run();
    } };
}

export const routes = { '/owner': ownerHome, '/decisions': decisionsScreen, '/tasks': tasksScreen, '/connect': connectScreen, '/settings': settingsScreen };
