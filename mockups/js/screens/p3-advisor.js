// [Проект] / Mockup — Package 3: Clienteling & Advisor (My Day, Delivery Match, My Clients, Client 360, Ask ORVUM Sales).
// Mobile-first. Only the advisor's own clients and own-store confirmed availability, read through read(). Delivery Match
// comes only from read('advisor','matches') (physically accepted, available units). No probabilities, no auto-send:
// «Подготовить сообщение» opens an editable draft; «Отправить» is a separate manual step, blocked without channel consent.
import { read, fmt, storesFor, AccessDenied } from '../access.js';
import { sendMessage, closeTask } from '../actions.js';
import { AS_OF } from '../data.js';
import { screen, card, table, tag, link, btn, noOps, noAccess, esc, bindRows } from '../ui.js';

const TODAY = AS_OF.snapshot.slice(0, 10);
const dmy = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}` : '—');
const daysAgo = (iso) => Math.round((Date.parse(TODAY) - Date.parse(iso.slice(0, 10))) / 864e5);
const ago = (iso) => { if (!iso) return 'контактов не было'; const d = daysAgo(iso); return d <= 0 ? 'сегодня' : `${d} дн. назад`; };
const CHANNEL = { whatsapp: 'WhatsApp', email: 'E-mail', sms: 'SMS' };
const STALE_MIN = 60; // [Проект] допущение макета: остаток старше часа считается устаревшим
function attempt(fn) { try { return { ok: true, v: fn() }; } catch (e) { if (e instanceof AccessDenied) return { ok: false, what: e.what }; throw e; } }
function stockFresh(role) {
  const scan = read(role, 'sources').find((s) => s.id === 'scan');
  if (!scan) return { at: null, stale: true };
  return { at: scan.freshness, stale: (Date.parse(AS_OF.snapshot) - Date.parse(scan.freshness)) / 60000 > STALE_MIN };
}
const staleWarn = (f) => (f.stale ? `<p>${tag('Проверьте физическое наличие на складе перед отправкой', 'warn')}</p>` : `<p class="mx-muted">Остаток магазина обновлён ${dmy(f.at)} ${esc(f.at?.slice(11, 16))}. Перед отправкой всё равно проверьте вещь на полке.</p>`);

/** Promises of own clients: overdue first, then by due date. */
function promisesOf(clients) {
  return clients.flatMap((c) => c.promises.map((p) => ({ c, p })))
    .sort((a, b) => (b.p.state === 'overdue') - (a.p.state === 'overdue') || a.p.due.localeCompare(b.p.due));
}
const promiseTag = (p) => tag(`Обещано · ${p.state === 'overdue' ? `просрочено с ${dmy(p.due)}` : `до ${dmy(p.due)}`}`, p.state === 'overdue' ? 'bad' : 'warn');
const atlasTag = (m) => tag(`Предложено Atlas · ${m.name} ${m.size}`, 'info');
function urgency(c, matches) {
  const ov = c.promises.some((p) => p.state === 'overdue') ? 4 : 0;
  const soon = c.promises.some((p) => p.state !== 'overdue' && daysAgo(p.due) >= -3) ? 2 : 0;
  return ov + soon + (matches.some((m) => m.client === c.id) ? 1 : 0) + (c.openRequest ? 1 : 0);
}
const brandOf = (styles, styleId) => styles.find((s) => s.id === styleId)?.brand;
const catOf = (styles, styleId) => styles.find((s) => s.id === styleId)?.category;

// ───────────────────────────── My Day ─────────────────────────────
function myDay({ role }) {
  const clients = read(role, 'clients');
  const matches = read(role, 'matches');
  const fresh = stockFresh(role);
  const proms = promisesOf(clients);
  const next = proms[0];
  const nextHtml = next ? `<div class="mx-row"><span><b>${esc(next.c.name)}</b> · ${esc(next.p.text)}</span>${promiseTag(next.p)}</div>
      ${next.c.openRequest ? `<p class="mx-muted">Открытый запрос: ${esc(next.c.openRequest)}</p>` : ''}
      <div class="mx-actions">${link(`/clients/${next.c.id}`, 'Открыть Client 360', 'mx-btn mx-primary')}</div>`
    : `${noOps('Встреч и обещаний со сроком нет')}`;
  const matchHtml = matches.length ? `${staleWarn(fresh)}<ul class="mx-list">${matches.slice(0, 3).map((m) => `<li class="mx-row">
      <span style="display:flex;gap:10px;align-items:center"><span class="mx-img">${esc(m.img)}</span><span><b>${esc(m.name)}</b> · размер ${esc(m.size)} · ${esc(fmt.store(m.store))}<br>для <a href="#/clients/${esc(m.client)}">${esc(m.clientName)}</a><br><span class="mx-muted">${esc(m.reasons[0])}</span></span></span>
      ${link('/matches', 'Подготовить сообщение')}</li>`).join('')}</ul>`
    : `${noOps('Новых совпадений нет')}<p class="mx-muted">Переходите к плановому follow-up:</p><ul class="mx-list">${clients.slice().sort((a, b) => a.lastContact.localeCompare(b.lastContact)).slice(0, 3)
      .map((c) => `<li>${link(`/clients/${c.id}`, c.name, '')} · последний контакт ${ago(c.lastContact)}</li>`).join('')}</ul>`;
  const rows = clients.slice().sort((a, b) => urgency(b, matches) - urgency(a, matches));
  const clientsHtml = `<ul class="mx-list">${rows.map((c) => {
    const ms = matches.filter((m) => m.client === c.id);
    return `<li><div class="mx-row"><a href="#/clients/${esc(c.id)}"><b>${esc(c.name)}</b></a><span class="mx-muted">контакт ${ago(c.lastContact)}</span></div>
      <div style="margin-top:4px">${c.promises.map(promiseTag).join(' ')} ${ms.map(atlasTag).join(' ')}${!c.promises.length && !ms.length ? '<span class="mx-muted">Нет обещаний и предложений</span>' : ''}</div>
      ${ms.length ? `<div class="mx-actions">${link('/matches', 'Черновик сообщения')}</div>` : ''}</li>`;
  }).join('')}</ul><p class="mx-muted">«Обещано» — зафиксированное обязательство. «Предложено Atlas» — идея, которую решаете вы.</p>`;
  const body = `
    <div class="mx-actions" style="margin-bottom:12px"><a class="mx-btn mx-primary" href="#/sell" style="flex:1;text-align:center;padding:14px;font-size:16px">Продать</a></div>
    ${card('Ближайшая встреча или обещание', nextHtml, { hero: true })}
    <div style="height:12px"></div>${card('Delivery Match · только принятые и доступные', matchHtml, { extra: link('/matches', 'Все', '') + ' ' })}
    <div style="height:12px"></div>${card('Клиенты и черновики сообщений', clientsHtml)}
    <div style="height:12px"></div>${card('Мои результаты', '<p class="mx-state">Личные продажи и личный план в деньгах появятся здесь только при отдельном решении компании о видимости. По умолчанию не показываются; цифр коллег и магазина здесь нет.</p>')}`;
  return { html: screen({ title: 'Мой день', question: 'Кому я сегодня должен помочь и что могу предложить прямо сейчас?', body }) };
}

// ───────────────────────────── Delivery Match ─────────────────────────────
const STATUSES = ['Новое', 'Черновик', 'Отправлено', 'Отложено'];
function matchesScreen({ role }) {
  const matches = read(role, 'matches');
  const clients = read(role, 'clients');
  const styles = read(role, 'styles');
  const fresh = stockFresh(role);
  const brands = [...new Set(matches.map((m) => brandOf(styles, m.style)))];
  const cats = [...new Set(matches.map((m) => catOf(styles, m.style)))];
  const cardHtml = (m, i) => {
    const c = clients.find((x) => x.id === m.client);
    const chans = Object.entries(c.channels);
    const anyConsent = chans.some(([, v]) => v);
    return `<section class="mx-card ${i === 0 ? 'mx-hero' : ''}" data-card="${i}" data-brand="${esc(brandOf(styles, m.style))}" data-cat="${esc(catOf(styles, m.style))}" style="margin-bottom:12px">
      <div style="display:flex;gap:12px">
        <div class="mx-img">${esc(m.img)}</div>
        <div style="flex:1">
          <div class="mx-row"><b>${esc(m.name)} · размер ${esc(m.size)}</b><span data-status>${tag('Новое', 'info')}</span></div>
          <div class="mx-muted">Подтверждено: ${esc(fmt.store(m.store))}, физически принято, доступно к продаже</div>
          <div>Клиент: <b>${esc(m.clientName)}</b> · последний контакт ${ago(m.lastContact)}</div>
          <div>Согласие на канал: ${anyConsent ? chans.filter(([, v]) => v).map(([k]) => tag(CHANNEL[k] ?? k, 'good')).join(' ') : tag('нет согласия — отправка заблокирована', 'bad')}</div>
        </div>
      </div>
      <ul style="margin:8px 0 0 18px;padding:0">${m.reasons.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
      <div class="mx-actions">${btn('Подготовить сообщение', `data-draft="${i}"`, true)}${btn('Отложить', `data-later="${i}"`)}
        ${link(`/clients/${m.client}`, 'Client 360')}${link(`/ask-sales?q=${encodeURIComponent(m.style)}`, 'Подтвердить наличие')}</div>
      <div data-editor="${i}" hidden style="margin-top:10px">
        ${c.notes ? `<p class="mx-muted">Заметка: ${esc(c.notes)}</p>` : ''}
        <textarea class="mx-input" rows="4" data-text>${esc(`Здравствуйте, ${c.name.split(' ')[0]}! В ${fmt.store(m.store)} приняли ${m.name}, размер ${m.size}. Могу отложить для примерки — когда вам удобно зайти?`)}</textarea>
        <div class="mx-actions"><select class="mx-input" style="max-width:220px" data-ch>${chans.map(([k, v]) => `<option value="${esc(k)}" ${v ? '' : 'disabled'}>${esc(CHANNEL[k] ?? k)}${v ? '' : ' (нет согласия)'}</option>`).join('')}</select>
          ${btn('Отправить', `data-send="${i}" ${anyConsent ? '' : 'disabled'}`)}</div>
        <p class="mx-muted">Черновик не отправляется сам. Отправка — только вручную, по разрешённому каналу.</p>
        <p data-out></p>
      </div>
    </section>`;
  };
  const sel = (key, label, opts, name = (x) => x) => `<label class="mx-muted">${esc(label)} <select class="mx-input" data-f="${key}"><option value="">Все</option>${opts.map((o) => `<option value="${esc(o)}">${esc(name(o))}</option>`).join('')}</select></label>`;
  const body = `${staleWarn(fresh)}
    <p class="mx-muted">Только физически принятые и доступные к продаже единицы своего магазина. В пути, на приёмке и в резерве — никогда. Объяснение текстом, без процентов вероятности.</p>
    <div class="mx-actions" style="margin-bottom:12px">${sel('brand', 'Бренд', brands, fmt.brand)}${sel('cat', 'Категория', cats)}${sel('status', 'Статус', STATUSES)}</div>
    ${matches.length ? matches.map(cardHtml).join('') : `${noOps('Новых совпадений нет')}<p class="mx-muted">Переходите к плановому follow-up в ${link('/clients', 'Мои клиенты', '')}.</p>`}
    <p data-empty hidden>${noOps('Под фильтр ничего не попало')}</p>`;
  return {
    html: screen({ title: 'Delivery Match', question: 'Какому моему клиенту я могу предложить именно этот только что принятый и доступный товар?', body }),
    bind(root) {
      const status = matches.map(() => 'Новое');
      const setStatus = (i, s) => { status[i] = s; root.querySelector(`[data-card="${i}"] [data-status]`).innerHTML = tag(s, s === 'Отправлено' ? 'good' : s === 'Отложено' ? '' : 'info'); apply(); };
      const apply = () => {
        const f = {}; root.querySelectorAll('[data-f]').forEach((s) => { f[s.dataset.f] = s.value; });
        let shown = 0;
        root.querySelectorAll('[data-card]').forEach((el) => {
          const i = Number(el.dataset.card);
          const ok = (!f.brand || el.dataset.brand === f.brand) && (!f.cat || el.dataset.cat === f.cat) && (!f.status || status[i] === f.status);
          el.hidden = !ok; if (ok) shown += 1;
        });
        const e = root.querySelector('[data-empty]'); if (e) e.hidden = shown > 0 || !matches.length;
      };
      root.querySelectorAll('[data-f]').forEach((s) => s.addEventListener('change', apply));
      root.querySelectorAll('[data-draft]').forEach((b) => b.addEventListener('click', () => {
        const i = Number(b.dataset.draft); root.querySelector(`[data-editor="${i}"]`).hidden = false; if (status[i] === 'Новое') setStatus(i, 'Черновик');
      }));
      root.querySelectorAll('[data-later]').forEach((b) => b.addEventListener('click', () => setStatus(Number(b.dataset.later), 'Отложено')));
      root.querySelectorAll('[data-send]').forEach((b) => b.addEventListener('click', () => {
        const i = Number(b.dataset.send); const ed = root.querySelector(`[data-editor="${i}"]`); const out = ed.querySelector('[data-out]');
        const client = clients.find((c) => c.id === matches[i].client);
        try {
          const r = sendMessage(role, client, ed.querySelector('[data-ch]').value, ed.querySelector('[data-text]').value);
          out.innerHTML = `${tag('Отправлено вручную', 'good')} ${esc(CHANNEL[r.channel] ?? r.channel)} · ${esc(r.at.slice(11, 16))} UTC <span class="mx-muted">— макет: фиксируется в Client 360 только на этой странице</span>`;
          b.disabled = true; setStatus(i, 'Отправлено');
        } catch (e) { out.innerHTML = tag(e.message, 'bad'); }
      }));
    },
  };
}

// ───────────────────────────── My Clients ─────────────────────────────
function clientsScreen({ role }) {
  const clients = read(role, 'clients');
  const m = attempt(() => read(role, 'matches'));
  const matches = m.ok ? m.v : [];
  const rows = clients.slice().sort((a, b) => urgency(b, matches) - urgency(a, matches) || a.lastContact.localeCompare(b.lastContact)).map((c) => ({
    id: c.id, name: c.name, promises: c.promises, atlas: matches.filter((x) => x.client === c.id), last: c.lastContact, request: c.openRequest,
    channels: Object.entries(c.channels).filter(([, v]) => v).map(([k]) => CHANNEL[k] ?? k), ...(role === 'store' ? { advisor: fmt.person(c.advisor) } : {}),
  }));
  const cols = [
    { key: 'name', label: 'Клиент', fmt: (v) => `<b>${esc(v)}</b>` },
    ...(role === 'store' ? [{ key: 'advisor', label: 'Продавец' }] : []),
    { key: 'promises', label: 'Обещано', fmt: (v) => (v.length ? v.map((p) => `${promiseTag(p)}<div class="mx-muted">${esc(p.text)}</div>`).join('') : '<span class="mx-muted">—</span>') },
    ...(m.ok ? [{ key: 'atlas', label: 'Предложено Atlas', fmt: (v) => (v.length ? v.map(atlasTag).join(' ') : '<span class="mx-muted">—</span>') }] : []),
    { key: 'request', label: 'Открытый запрос', fmt: (v) => (v ? esc(v) : '<span class="mx-muted">—</span>') },
    { key: 'last', label: 'Последний контакт', fmt: (v) => ago(v) },
    { key: 'channels', label: 'Разрешённые каналы', fmt: (v) => (v.length ? v.map((x) => tag(x, 'good')).join(' ') : tag('нет согласий', 'bad')) },
  ];
  const body = `${role === 'store' ? `<p class="mx-muted">Клиенты своего магазина. Личные заметки продавцов и переписка не загружаются для вашей роли. Delivery Match — только в окне продавца.</p>` : '<p class="mx-muted">Только ваш портфель. Сначала — просроченные обещания.</p>'}
    ${rows.length ? table(cols, rows, { flag: (r) => r.promises.some((p) => p.state === 'overdue'), onRow: (r) => `/clients/${r.id}` }) : noOps('Клиентов в портфеле нет')}`;
  return { html: screen({ title: role === 'store' ? 'Клиенты магазина' : 'Мои клиенты', question: 'Кому из моих клиентов нужно внимание прямо сейчас, что я ему обещал и какой следующий контакт уместен?', body }), bind: (root) => bindRows(root) };
}

// ───────────────────────────── Client 360 ─────────────────────────────
function client360({ role, params }) {
  const c = read(role, 'client', { id: params.id }); // a foreign client throws AccessDenied → «Нет прав»
  const styles = read(role, 'styles');
  const m = attempt(() => read(role, 'matches'));
  const sugg = m.ok ? m.v.filter((x) => x.client === c.id) : null;
  const crm = read(role, 'sources').find((s) => s.id === 'crm');
  const styleName = (id) => styles.find((s) => s.id === id)?.name ?? id;
  const isAdvisor = role === 'advisor';
  const newbie = !c.purchases.length && !c.messages.length;

  const purchases = c.purchases.length ? table([{ key: 'at', label: 'Дата', fmt: (v) => dmy(v) }, { key: 'style', label: 'Вещь', fmt: (v) => esc(styleName(v)) }, { key: 'size', label: 'Размер' }], c.purchases) : noOps('Покупок не зафиксировано');
  const sizes = Object.keys(c.sizes).length ? table([{ key: 'k', label: 'Категория' }, { key: 'v', label: 'Размер' }], Object.entries(c.sizes).map(([k, v]) => ({ k, v }))) : noOps('Размеры не заполнены');
  const chans = `<ul class="mx-list">${Object.entries(c.channels).map(([k, v]) => `<li class="mx-row"><span>${esc(CHANNEL[k] ?? k)}</span>${v ? tag('согласие есть', 'good') : tag('нет согласия — отправка заблокирована', 'bad')}</li>`).join('')}</ul>`;
  const feed = !isAdvisor ? noAccess('переписка клиента — только у продавца клиента')
    : c.messages.length ? `<ul class="mx-list">${c.messages.map((x) => `<li><span class="mx-muted">${dmy(x.at)} ${esc(x.at.slice(11, 16))} · ${esc(CHANNEL[x.channel] ?? x.channel)} · ${esc(fmt.person(x.by))}</span><br>${esc(x.text)}</li>`).join('')}</ul>`
    : noOps('Переписки не было');
  const commitments = c.promises.length ? `<ul class="mx-list">${c.promises.map((p, i) => `<li><div class="mx-row"><span>${esc(p.text)}</span>${promiseTag(p)}</div>
      ${isAdvisor ? `<div class="mx-actions" data-promise="${i}"><select class="mx-input" style="max-width:240px" data-fact><option value="">Подтверждающий факт…</option><option value="Контакт: сообщение клиенту">Контакт: сообщение клиенту</option><option value="Визит клиента в магазин">Визит клиента в магазин</option></select>${btn('Выполнено', 'data-done')}</div><p class="mx-muted" data-out></p>` : ''}</li>`).join('')}</ul>`
    : noOps('Открытых обещаний нет');
  const suggestions = sugg == null ? noAccess('предложения Atlas — только в окне продавца')
    : sugg.length ? `<ul class="mx-list">${sugg.map((s, i) => `<li data-sugg="${i}"><div class="mx-row"><span>${atlasTag(s)}</span><span>${link('/matches', 'Подготовить сообщение')} ${btn('Отклонить идею', `data-reject="${i}"`)}</span></div>
      <div class="mx-muted">${s.reasons.map(esc).join(' · ')}</div></li>`).join('')}</ul>` : noOps('Предложений Atlas нет');
  const notes = isAdvisor ? (c.notes ? esc(c.notes) : '<span class="mx-muted">Заметок нет</span>') : noAccess('личные заметки — отдельное право');

  const body = `
    <div class="mx-crumbs">${link('/clients', '← Мои клиенты', '')}</div>
    <p class="mx-muted">Продавец: ${esc(fmt.person(c.advisor))} · ${esc(fmt.store(c.store))} · последний контакт ${ago(c.lastContact)} · переписка синхронизирована ${dmy(crm?.freshness)} ${esc(crm?.freshness?.slice(11, 16) ?? '')}</p>
    ${newbie ? `<p>${tag('Новый клиент без истории', 'info')} Заполните базовый профиль: размеры, предпочтения, согласия.</p>` : ''}
    ${c.openRequest ? card('Открытый запрос', esc(c.openRequest), { hero: true }) : ''}
    <div class="mx-grid" style="margin-top:12px">
      ${card('Обязательства («Обещано»)', commitments)}
      ${card('Предложения («Предложено Atlas»)', suggestions)}
    </div>
    <div class="mx-grid" style="margin-top:12px">
      ${card('Покупки и возвраты', `${purchases}<h4 class="mx-muted">Возвраты</h4>${noOps('Возвратов не зафиксировано')}`)}
      ${card('Сетка размеров', sizes)}
      ${card('Предпочтения', `${c.prefers.length ? c.prefers.map((b) => tag(fmt.brand(b), 'info')).join(' ') : noOps('Не указаны')}<p class="mx-muted">Заметка: ${notes}</p>`)}
      ${card('Каналы и согласия', chans)}
    </div>
    <div style="margin-top:12px">${card('Лента переписки', feed)}</div>`;
  return {
    html: screen({ title: `Client 360 · ${c.name}`, question: 'Что я обещал этому клиенту и какой следующий контакт уместен?', body }),
    bind(root) {
      root.querySelectorAll('[data-promise]').forEach((box) => box.querySelector('[data-done]').addEventListener('click', () => {
        const out = box.nextElementSibling; const p = c.promises[Number(box.dataset.promise)];
        try { const r = closeTask(role, { title: p.text, mustVerify: true, criterion: 'контакт или визит с клиентом', status: p.state }, box.querySelector('[data-fact]').value || null); out.textContent = `Макет: обещание выполнено · ${r.fact} (только на этой странице).`; }
        catch (e) { out.textContent = e.message; }
      }));
      root.querySelectorAll('[data-reject]').forEach((b) => b.addEventListener('click', () => { const li = root.querySelector(`[data-sugg="${b.dataset.reject}"]`); li.innerHTML = '<span class="mx-muted">Идея Atlas отклонена (макет: только на этой странице).</span>'; }));
    },
  };
}

// ───────────────────────────── My Decisions / Ask ORVUM Sales ─────────────────────────────
const OUT_OF_SCOPE = /марж|себестоим|выручк|прибыл|otb|финанс|банк|коллег|комисс|план магазин/i;
function askSales({ role, params }) {
  const clients = read(role, 'clients');
  const matches = read(role, 'matches');
  const avail = read(role, 'stock', { purpose: 'availability' });
  const store = storesFor(role)[0];
  const q = (params.q ?? '').trim();
  const proms = promisesOf(clients);

  const work = [
    ...proms.slice(0, 2).map(({ c, p }) => ({ t: `${c.name}: ${p.text}`, badge: promiseTag(p), route: `/clients/${c.id}`, cta: 'Client 360' })),
    ...matches.slice(0, 2).map((x) => ({ t: `${x.clientName}: ${x.name} ${x.size} доступно в магазине`, badge: atlasTag(x), route: '/matches', cta: 'Подготовить сообщение' })),
  ];
  const workHtml = work.length ? `<ul class="mx-list">${work.map((w) => `<li><div class="mx-row"><span>${esc(w.t)}</span>${link(w.route, w.cta)}</div><div>${w.badge}</div></li>`).join('')}</ul>` : noOps('Ближайших шагов нет');

  let results = '';
  if (q) {
    if (OUT_OF_SCOPE.test(q)) results = card('Ответ', noAccess('выручка, закупочные цены, маржа, финансы, OTB и показатели коллег закрыты для окна продавца'));
    else {
      const s = q.toLowerCase();
      const units = avail.filter((x) => x.style.toLowerCase() === s || x.style.toLowerCase().includes(s) || x.name.toLowerCase().includes(s));
      const cl = clients.filter((c) => c.name.toLowerCase().includes(s));
      const pr = proms.filter(({ p }) => p.text.toLowerCase().includes(s));
      const availHtml = units.length ? `${table([{ key: 'name', label: 'Модель' }, { key: 'size', label: 'Размер' }, { key: 'store', label: 'Магазин', fmt: (v) => esc(fmt.store(v)) },
        { key: 'available', label: 'Доступно к продаже', num: true, fmt: (v) => (v > 0 ? `<b>${v}</b>` : '<span class="mx-state">нет доступных</span>') }], units)}
        ${staleWarn(stockFresh(role))}<p class="mx-muted">Подтверждённое наличие: только физически принятые и свободные единицы ${esc(fmt.store(store))}. В пути, на приёмке и в резерве не показываются.</p>
        ${units.some((u) => u.available > 0) ? `<div class="mx-actions">${link(`/sell?sku=${encodeURIComponent(units.find((u) => u.available > 0).sku)}`, 'Продать', 'mx-btn mx-primary')}</div>` : ''}` : '';
      results = (availHtml ? card(`Наличие в ${fmt.store(store)}: «${q}»`, availHtml, { hero: true }) : '')
        + (cl.length ? card('Мои клиенты', `<ul class="mx-list">${cl.map((c) => `<li>${link(`/clients/${c.id}`, c.name, '')}</li>`).join('')}</ul>`) : '')
        + (pr.length ? card('Обещания', `<ul class="mx-list">${pr.map(({ c, p }) => `<li>${esc(c.name)}: ${esc(p.text)} ${promiseTag(p)}</li>`).join('')}</ul>`) : '');
      if (!results) results = card('Ответ', noOps('В ваших клиентах, обещаниях и наличии магазина ничего не найдено'));
    }
  }
  const body = `${card('Мои ближайшие шаги', workHtml, { hero: true })}
    <form class="mx-actions" data-ask style="margin:14px 0"><input class="mx-input" style="flex:1" name="q" value="${esc(q)}" placeholder="Клиент, обещание или модель (например, AV-08)" aria-label="Поиск по моим клиентам и наличию">${btn('Найти', 'type="submit"', true)}</form>
    <p class="mx-muted">Поиск строго в пределах ваших клиентов, обещаний и подтверждённого наличия ${esc(fmt.store(store))}.</p>
    <div class="mx-grid">${results}</div>`;
  return {
    html: screen({ title: 'My Decisions · Ask ORVUM Sales', question: 'Какой мой ближайший клиентский шаг и где лежит нужный размер для моего клиента?', body }),
    bind(root) { root.querySelector('[data-ask]').addEventListener('submit', (e) => { e.preventDefault(); location.hash = `/ask-sales?q=${encodeURIComponent(new FormData(e.target).get('q'))}`; }); },
  };
}

export const routes = {
  '/myday': myDay,
  '/matches': matchesScreen,
  '/clients': clientsScreen,
  '/clients/:id': client360,
  '/ask-sales': askSales,
};
