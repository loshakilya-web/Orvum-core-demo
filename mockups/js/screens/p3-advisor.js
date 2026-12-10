// [Project] / Mockup — Package 3: Clienteling & Advisor (My Day, Delivery Match, My Clients, Client 360, Ask ORVUM Sales).
// Mobile-first. Only the advisor's own clients and own-store confirmed availability, read through read(). Delivery Match
// comes only from read('advisor','matches') (physically accepted, available units). No probabilities, no auto-send:
// "Prepare message" opens an editable draft; "Send" is a separate manual step, blocked without channel consent.
import { read, fmt, storesFor, AccessDenied } from '../access.js';
import { sendMessage, closeTask } from '../actions.js';
import { AS_OF } from '../data.js';
import { screen, card, table, tag, link, btn, noOps, noAccess, esc, bindRows } from '../ui.js';

const TODAY = AS_OF.snapshot.slice(0, 10);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dmy = (iso) => (iso ? `${Number(iso.slice(8, 10))} ${MON[Number(iso.slice(5, 7)) - 1]}` : '—');
const daysAgo = (iso) => Math.round((Date.parse(TODAY) - Date.parse(iso.slice(0, 10))) / 864e5);
const ago = (iso) => { if (!iso) return 'no contact yet'; const d = daysAgo(iso); return d <= 0 ? 'today' : d === 1 ? '1 day ago' : `${d} days ago`; };
const CHANNEL = { whatsapp: 'WhatsApp', email: 'Email', sms: 'SMS' };
const STALE_MIN = 60; // [Project] mockup assumption: stock older than an hour counts as stale
const gap = '<div style="height:12px"></div>';
const side = 'style="justify-content:flex-start;align-items:flex-start;flex-wrap:nowrap;gap:12px"';
function attempt(fn) { try { return { ok: true, v: fn() }; } catch (e) { if (e instanceof AccessDenied) return { ok: false, what: e.what }; throw e; } }
function stockFresh(role) {
  const scan = read(role, 'sources').find((s) => s.id === 'scan');
  if (!scan) return { at: null, stale: true };
  return { at: scan.freshness, stale: (Date.parse(AS_OF.snapshot) - Date.parse(scan.freshness)) / 60000 > STALE_MIN };
}
const staleWarn = (f) => (f.stale ? `<p>${tag('Check physical stock in the store before sending', 'warn')}</p>` : `<p class="mx-muted">Store stock updated ${dmy(f.at)}, ${esc(f.at?.slice(11, 16))}. Still check the item on the shelf before sending.</p>`);

/** Promises of own clients: overdue first, then by due date. */
function promisesOf(clients) {
  return clients.flatMap((c) => c.promises.map((p) => ({ c, p })))
    .sort((a, b) => (b.p.state === 'overdue') - (a.p.state === 'overdue') || a.p.due.localeCompare(b.p.due));
}
const promiseTag = (p) => tag(`Promised · ${p.state === 'overdue' ? `overdue since ${dmy(p.due)}` : `by ${dmy(p.due)}`}`, p.state === 'overdue' ? 'bad' : 'warn');
const atlasTag = (m) => tag(`Suggested by Atlas · ${m.name} ${m.size}`, 'info');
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
  const nextHtml = next ? `<p class="mx-big">${esc(next.c.name)}</p>
      <p>${esc(next.p.text)}</p><p>${promiseTag(next.p)}</p>
      ${next.c.openRequest ? `<p class="mx-muted">Open request: ${esc(next.c.openRequest)}</p>` : ''}
      <div class="mx-actions">${link(`/clients/${next.c.id}`, 'Open Client 360', 'mx-btn mx-primary')}</div>`
    : `${noOps('No meetings or promises due')}`;
  const matchHtml = matches.length ? `${staleWarn(fresh)}<ul class="mx-list">${matches.slice(0, 3).map((m) => `<li>
      <div class="mx-row" ${side}><span class="mx-img">${esc(m.img)}</span>
        <div style="flex:1;min-width:0"><b>${esc(m.name)} · ${esc(m.size)}</b>
          <div class="mx-muted">${esc(fmt.store(m.store))} · accepted, available</div>
          <div style="margin-top:6px">For <a href="#/clients/${esc(m.client)}"><b>${esc(m.clientName)}</b></a></div>
          <div class="mx-muted">${esc(m.reasons[0])}</div>
          <div class="mx-actions" style="margin-top:8px">${link('/matches', 'Prepare message', 'mx-btn mx-primary')}</div></div></div></li>`).join('')}</ul>`
    : `${noOps('No new matches')}<p class="mx-muted">Move on to planned follow-ups:</p><ul class="mx-list">${clients.slice().sort((a, b) => a.lastContact.localeCompare(b.lastContact)).slice(0, 3)
      .map((c) => `<li>${link(`/clients/${c.id}`, c.name, '')} · last contact ${ago(c.lastContact)}</li>`).join('')}</ul>`;
  const rows = clients.slice().sort((a, b) => urgency(b, matches) - urgency(a, matches));
  const clientsHtml = `<ul class="mx-list">${rows.map((c) => {
    const ms = matches.filter((m) => m.client === c.id);
    return `<li><div class="mx-row"><a href="#/clients/${esc(c.id)}" style="text-decoration:none"><b>${esc(c.name)}</b></a><span class="mx-muted">${ago(c.lastContact)}</span></div>
      <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">${c.promises.map(promiseTag).join('')}${ms.map(atlasTag).join('')}${!c.promises.length && !ms.length ? '<span class="mx-muted">No promises or suggestions</span>' : ''}</div>
      ${ms.length ? `<div class="mx-actions" style="margin-top:8px">${link('/matches', 'Message draft')}</div>` : ''}</li>`;
  }).join('')}</ul><p class="mx-muted" style="margin-top:8px">“Promised” is a recorded commitment. “Suggested by Atlas” is an idea you decide on.</p>`;
  const body = `
    <a class="mx-btn mx-primary" href="#/sell" style="display:flex;justify-content:center;padding:18px;font-size:17px;border-radius:16px;margin-bottom:14px">Sell</a>
    ${card(next ? 'Next promise' : 'Next meeting or promise', nextHtml, { hero: true })}
    ${gap}${card('Delivery Match', `<p class="mx-muted" style="margin-top:-4px">Accepted and available in your store only.</p>${matchHtml}<div class="mx-actions">${link('/matches', 'All matches')}</div>`)}
    ${gap}${card('Clients & message drafts', clientsHtml)}
    ${gap}${card('My results', '<p class="mx-state">Personal sales and targets in money appear here only if the company decides to show them. Hidden by default; no colleagues’ figures.</p>')}`;
  return { html: screen({ eyebrow: `Clienteling · My Day · ${fmt.store(storesFor(role)[0])}`, title: 'My Day', question: 'Who do I need to help today, and what can I offer right now?', body }) };
}

// ───────────────────────────── Delivery Match ─────────────────────────────
const STATUSES = ['New', 'Draft', 'Sent', 'Snoozed'];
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
      <div class="mx-row" ${side}>
        <div class="mx-img">${esc(m.img)}</div>
        <div style="flex:1;min-width:0">
          <div class="mx-row"><b style="font-size:15px">${esc(m.name)} · ${esc(m.size)}</b><span data-status>${tag('New', 'info')}</span></div>
          <div class="mx-muted">${esc(fmt.store(m.store))} · physically accepted, available to sell</div>
          <div style="margin-top:8px">For <b>${esc(m.clientName)}</b> <span class="mx-muted">· last contact ${ago(m.lastContact)}</span></div>
          <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">${anyConsent ? chans.filter(([, v]) => v).map(([k]) => tag(`${CHANNEL[k] ?? k} · consent`, 'good')).join('') : tag('No consent — sending blocked', 'bad')}</div>
        </div>
      </div>
      <h4>Why this client</h4>
      <ul class="mx-list">${m.reasons.map((r) => `<li style="padding:6px 0">${esc(r)}</li>`).join('')}</ul>
      <div class="mx-actions">${btn('Prepare message', `data-draft="${i}"`, true)}${btn('Snooze', `data-later="${i}"`)}
        ${link(`/clients/${m.client}`, 'Client 360')}${link(`/ask-sales?q=${encodeURIComponent(m.style)}`, 'Confirm on shelf')}</div>
      <div data-editor="${i}" hidden style="margin-top:12px">
        ${c.notes ? `<p class="mx-muted">Note: ${esc(c.notes)}</p>` : ''}
        <textarea class="mx-input" rows="4" data-text>${esc(`Hello ${c.name.split(' ')[0]}, the ${m.name} in size ${m.size} has just arrived at ${fmt.store(m.store)}. I can set it aside for a fitting — when would suit you?`)}</textarea>
        <div class="mx-actions"><select class="mx-input" style="max-width:220px" data-ch>${chans.map(([k, v]) => `<option value="${esc(k)}" ${v ? '' : 'disabled'}>${esc(CHANNEL[k] ?? k)}${v ? '' : ' (no consent)'}</option>`).join('')}</select>
          ${btn('Send', `data-send="${i}" ${anyConsent ? '' : 'disabled'}`)}</div>
        <p class="mx-muted">The draft never sends itself. You send it by hand, on a consented channel.</p>
        <p data-out></p>
      </div>
    </section>`;
  };
  const sel = (key, label, opts, name = (x) => x) => `<label class="mx-muted">${esc(label)} <select class="mx-input" data-f="${key}"><option value="">All</option>${opts.map((o) => `<option value="${esc(o)}">${esc(name(o))}</option>`).join('')}</select></label>`;
  const body = `${staleWarn(fresh)}
    <p class="mx-muted">Accepted, available units in your store only — never in transit, in receiving or reserved. Reasons in words, no probabilities.</p>
    <div class="mx-actions" style="margin-bottom:14px">${sel('brand', 'Brand', brands, fmt.brand)}${sel('cat', 'Category', cats)}${sel('status', 'Status', STATUSES)}</div>
    ${matches.length ? matches.map(cardHtml).join('') : `${noOps('No new matches')}<p class="mx-muted">Move on to planned follow-ups in ${link('/clients', 'My Clients', '')}.</p>`}
    <p data-empty hidden>${noOps('Nothing matches the filter')}</p>`;
  return {
    html: screen({ eyebrow: 'Clienteling · Delivery Match', title: 'Delivery Match', question: 'Which of my clients can I offer this just-accepted, available item to?', body }),
    bind(root) {
      const status = matches.map(() => 'New');
      const setStatus = (i, s) => { status[i] = s; root.querySelector(`[data-card="${i}"] [data-status]`).innerHTML = tag(s, s === 'Sent' ? 'good' : s === 'Snoozed' ? '' : 'info'); apply(); };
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
        const i = Number(b.dataset.draft); root.querySelector(`[data-editor="${i}"]`).hidden = false; if (status[i] === 'New') setStatus(i, 'Draft');
      }));
      root.querySelectorAll('[data-later]').forEach((b) => b.addEventListener('click', () => setStatus(Number(b.dataset.later), 'Snoozed')));
      root.querySelectorAll('[data-send]').forEach((b) => b.addEventListener('click', () => {
        const i = Number(b.dataset.send); const ed = root.querySelector(`[data-editor="${i}"]`); const out = ed.querySelector('[data-out]');
        const client = clients.find((c) => c.id === matches[i].client);
        try {
          const r = sendMessage(role, client, ed.querySelector('[data-ch]').value, ed.querySelector('[data-text]').value);
          out.innerHTML = `${tag('Sent manually', 'good')} ${esc(CHANNEL[r.channel] ?? r.channel)} · ${esc(r.at.slice(11, 16))} UTC <span class="mx-muted">— mockup: logged in Client 360 on this page only</span>`;
          b.disabled = true; setStatus(i, 'Sent');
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
  const chanTags = (v) => (v.length ? v.map((x) => tag(x, 'good')).join(' ') : tag('No consent', 'bad'));
  let list;
  if (!rows.length) list = noOps('No clients in the portfolio');
  else if (role === 'store') {
    const cols = [
      { key: 'name', label: 'Client', fmt: (v) => `<b>${esc(v)}</b>` },
      { key: 'advisor', label: 'Advisor' },
      { key: 'promises', label: 'Promised', fmt: (v) => (v.length ? v.map((p) => `${promiseTag(p)}<div class="mx-muted">${esc(p.text)}</div>`).join('') : '<span class="mx-muted">—</span>') },
      ...(m.ok ? [{ key: 'atlas', label: 'Suggested by Atlas', fmt: (v) => (v.length ? v.map(atlasTag).join(' ') : '<span class="mx-muted">—</span>') }] : []),
      { key: 'request', label: 'Open request', fmt: (v) => (v ? esc(v) : '<span class="mx-muted">—</span>') },
      { key: 'last', label: 'Last contact', fmt: (v) => ago(v) },
      { key: 'channels', label: 'Consented channels', fmt: chanTags },
    ];
    list = card('Store clients', table(cols, rows, { flag: (r) => r.promises.some((p) => p.state === 'overdue'), onRow: (r) => `/clients/${r.id}` }));
  } else {
    // Mobile-first list: the whole row opens Client 360.
    const kind = (r) => (r.promises.some((p) => p.state === 'overdue') ? 'Overdue promise' : r.promises.length ? 'Promise due' : r.atlas.length ? 'Atlas suggestion' : r.request ? 'Open request' : 'Follow-up');
    list = rows.map((r, i) => {
      const hero = i === 0 && r.promises.some((p) => p.state === 'overdue');
      return card(kind(r), `
      <p class="${hero ? 'mx-big' : ''}" style="${hero ? '' : 'font-size:16px;font-weight:600;color:var(--mx-text);margin:0 0 6px'}">${esc(r.name)}</p>
      ${r.promises.map((p) => `<p style="margin:0 0 6px">${esc(p.text)}</p>`).join('')}
      <div style="display:flex;gap:6px;flex-wrap:wrap">${r.promises.map(promiseTag).join('')}${r.atlas.map(atlasTag).join('')}${!r.promises.length && !r.atlas.length ? '<span class="mx-muted">No promises or suggestions</span>' : ''}</div>
      ${r.request ? `<p style="margin-top:8px">Open request: <b>${esc(r.request)}</b></p>` : ''}
      <div class="mx-row" style="margin-top:10px"><span class="mx-muted">Last contact ${ago(r.last)}</span><span>${chanTags(r.channels)}</span></div>
      <div class="mx-actions">${link(`/clients/${r.id}`, 'Client 360', hero ? 'mx-btn mx-primary' : 'mx-btn')}</div>`, { hero });
    }).join(gap);
  }
  const body = `${role === 'store' ? '<p class="mx-muted">Clients of your store. Advisors’ private notes and conversations are not loaded for your role. Delivery Match lives in the advisor’s window only.</p>' : '<p class="mx-muted">Your portfolio only. Overdue promises first.</p>'}
    ${list}`;
  return { html: screen({ eyebrow: 'Clienteling · My Clients', title: role === 'store' ? 'Store clients' : 'My Clients', question: 'Which of my clients needs attention now, what did I promise, and what is the right next contact?', body }), bind: (root) => bindRows(root) };
}

// ───────────────────────────── Client 360 ─────────────────────────────
function client360({ role, params }) {
  const c = read(role, 'client', { id: params.id }); // a foreign client throws AccessDenied → "No access"
  const styles = read(role, 'styles');
  const m = attempt(() => read(role, 'matches'));
  const sugg = m.ok ? m.v.filter((x) => x.client === c.id) : null;
  const crm = read(role, 'sources').find((s) => s.id === 'crm');
  const styleName = (id) => styles.find((s) => s.id === id)?.name ?? id;
  const isAdvisor = role === 'advisor';
  const newbie = !c.purchases.length && !c.messages.length;

  const purchases = c.purchases.length ? table([{ key: 'at', label: 'Date', fmt: (v) => dmy(v) }, { key: 'style', label: 'Item', fmt: (v) => esc(styleName(v)) }, { key: 'size', label: 'Size' }], c.purchases) : noOps('No purchases recorded');
  const sizes = Object.keys(c.sizes).length ? table([{ key: 'k', label: 'Category' }, { key: 'v', label: 'Size' }], Object.entries(c.sizes).map(([k, v]) => ({ k, v }))) : noOps('Sizes not filled in');
  const chans = `<ul class="mx-list">${Object.entries(c.channels).map(([k, v]) => `<li class="mx-row"><span>${esc(CHANNEL[k] ?? k)}</span>${v ? tag('Consent', 'good') : tag('No consent — sending blocked', 'bad')}</li>`).join('')}</ul>`;
  const feed = !isAdvisor ? noAccess('client conversation — the client’s advisor only')
    : c.messages.length ? `<ul class="mx-list">${c.messages.map((x) => `<li><span class="mx-muted">${dmy(x.at)}, ${esc(x.at.slice(11, 16))} · ${esc(CHANNEL[x.channel] ?? x.channel)} · ${esc(fmt.person(x.by))}</span><br>${esc(x.text)}</li>`).join('')}</ul>`
    : noOps('No conversation yet');
  const commitments = c.promises.length ? `<ul class="mx-list">${c.promises.map((p, i) => `<li><div class="mx-row"><span>${esc(p.text)}</span>${promiseTag(p)}</div>
      ${isAdvisor ? `<div class="mx-actions" data-promise="${i}"><select class="mx-input" style="max-width:240px" data-fact><option value="">Confirming fact…</option><option value="Contact: message to client">Contact: message to client</option><option value="Client visit to the store">Client visit to the store</option></select>${btn('Mark done', 'data-done')}</div><p class="mx-muted" data-out></p>` : ''}</li>`).join('')}</ul>`
    : noOps('No open promises');
  const suggestions = sugg == null ? noAccess('Atlas suggestions — advisor’s window only')
    : sugg.length ? `<ul class="mx-list">${sugg.map((s, i) => `<li data-sugg="${i}"><div>${atlasTag(s)}</div>
      <div class="mx-muted" style="margin-top:6px">${s.reasons.map(esc).join(' · ')}</div>
      <div class="mx-actions" style="margin-top:8px">${link('/matches', 'Prepare message', 'mx-btn mx-primary')} ${btn('Dismiss idea', `data-reject="${i}"`)}</div></li>`).join('')}</ul>` : noOps('No Atlas suggestions');
  const notes = isAdvisor ? (c.notes ? esc(c.notes) : '<span class="mx-muted">No notes</span>') : noAccess('private notes — a separate right');

  const body = `
    <div class="mx-crumbs">${link('/clients', `← ${role === 'store' ? 'Store clients' : 'My Clients'}`, '')}</div>
    <p class="mx-muted">Advisor ${esc(fmt.person(c.advisor))} · ${esc(fmt.store(c.store))} · last contact ${ago(c.lastContact)} · conversation synced ${dmy(crm?.freshness)}, ${esc(crm?.freshness?.slice(11, 16) ?? '')}</p>
    ${newbie ? `<p>${tag('New client, no history', 'info')} <span class="mx-muted">Fill in the basic profile: sizes, preferences, consents.</span></p>` : ''}
    ${c.openRequest ? card('Open request', `<p class="mx-big">${esc(c.openRequest)}</p>${sugg?.length ? `<p class="mx-muted">Atlas found ${sugg.length === 1 ? 'an available item' : `${sugg.length} available items`} in your store: ${esc(sugg.map((x) => `${x.name} ${x.size}`).join(', '))}.</p><div class="mx-actions">${link('/matches', 'Prepare message', 'mx-btn mx-primary')}</div>` : ''}`, { hero: true }) : ''}
    <div class="mx-grid" style="margin-top:12px">
      ${card('Promised · commitments', commitments)}
      ${card('Suggested by Atlas · ideas', suggestions)}
    </div>
    <div class="mx-grid">
      ${card('Purchases & returns', `${purchases}<h4>Returns</h4>${noOps('No returns recorded')}`)}
      ${card('Sizes', sizes)}
      ${card('Preferences', `${c.prefers.length ? c.prefers.map((b) => tag(fmt.brand(b), 'info')).join(' ') : noOps('Not specified')}<p class="mx-muted" style="margin-top:10px">Note: ${notes}</p>`)}
      ${card('Channels & consent', chans)}
    </div>
    ${card('Conversation', feed)}`;
  return {
    html: screen({ eyebrow: 'Clienteling · Client 360', title: c.name, question: 'What did I promise this client, and what is the right next contact?', body }),
    bind(root) {
      root.querySelectorAll('[data-promise]').forEach((box) => box.querySelector('[data-done]').addEventListener('click', () => {
        const out = box.nextElementSibling; const p = c.promises[Number(box.dataset.promise)];
        try { const r = closeTask(role, { title: p.text, mustVerify: true, criterion: 'a contact or visit with the client', status: p.state }, box.querySelector('[data-fact]').value || null); out.textContent = `Mockup: promise done · ${r.fact} (this page only).`; }
        catch (e) { out.textContent = e.message; }
      }));
      root.querySelectorAll('[data-reject]').forEach((b) => b.addEventListener('click', () => { const li = root.querySelector(`[data-sugg="${b.dataset.reject}"]`); li.innerHTML = '<span class="mx-muted">Atlas idea dismissed (mockup: this page only).</span>'; }));
    },
  };
}

// ───────────────────────────── My Decisions / Ask ORVUM Sales ─────────────────────────────
const OUT_OF_SCOPE = /margin|cost|revenue|profit|otb|finance|bank|colleague|commission|store plan/i;
function askSales({ role, params }) {
  const clients = read(role, 'clients');
  const matches = read(role, 'matches');
  const avail = read(role, 'stock', { purpose: 'availability' });
  const store = storesFor(role)[0];
  const q = (params.q ?? '').trim();
  const proms = promisesOf(clients);

  const work = [
    ...proms.slice(0, 2).map(({ c, p }) => ({ who: c.name, t: p.text, badge: promiseTag(p), route: `/clients/${c.id}`, cta: 'Client 360' })),
    ...matches.slice(0, 2).map((x) => ({ who: x.clientName, t: `${x.name} ${x.size} available in store`, badge: atlasTag(x), route: '/matches', cta: 'Prepare message' })),
  ];
  const workHtml = work.length ? `<ul class="mx-list">${work.map((w) => `<li><div class="mx-row"><b>${esc(w.who)}</b>${link(w.route, w.cta)}</div><div class="mx-muted">${esc(w.t)}</div><div style="margin-top:6px">${w.badge}</div></li>`).join('')}</ul>` : noOps('No next steps');

  let results = '';
  if (q) {
    if (OUT_OF_SCOPE.test(q)) results = card('Answer', noAccess('revenue, purchase prices, margin, finance, OTB and colleagues’ figures are closed to the advisor window'));
    else {
      const s = q.toLowerCase();
      const units = avail.filter((x) => x.style.toLowerCase() === s || x.style.toLowerCase().includes(s) || x.name.toLowerCase().includes(s));
      const cl = clients.filter((c) => c.name.toLowerCase().includes(s));
      const pr = proms.filter(({ p }) => p.text.toLowerCase().includes(s));
      const availHtml = units.length ? `${table([{ key: 'name', label: 'Style' }, { key: 'size', label: 'Size' },
        { key: 'available', label: 'Available', num: true, fmt: (v) => (v > 0 ? `<b>${v}</b>` : '<span class="mx-state">none available</span>') }], units)}
        ${staleWarn(stockFresh(role))}<p class="mx-muted">Confirmed availability: physically accepted, unreserved units at ${esc(fmt.store(store))} only. In transit, in receiving and reserved are not shown.</p>
        ${units.some((u) => u.available > 0) ? `<div class="mx-actions">${link(`/sell?sku=${encodeURIComponent(units.find((u) => u.available > 0).sku)}`, 'Sell', 'mx-btn mx-primary')}</div>` : ''}` : '';
      results = (availHtml ? card(`Availability at ${fmt.store(store)} · “${q}”`, availHtml, { hero: true }) : '')
        + (cl.length ? card('My clients', `<ul class="mx-list">${cl.map((c) => `<li>${link(`/clients/${c.id}`, c.name, '')}</li>`).join('')}</ul>`) : '')
        + (pr.length ? card('Promises', `<ul class="mx-list">${pr.map(({ c, p }) => `<li>${esc(c.name)}: ${esc(p.text)} ${promiseTag(p)}</li>`).join('')}</ul>`) : '');
      if (!results) results = card('Answer', noOps('Nothing found in your clients, promises or store availability'));
    }
  }
  const body = `${card('My next steps', workHtml, { hero: true })}
    <form class="mx-actions" data-ask style="margin:14px 0 6px"><input class="mx-input" style="flex:1;min-width:200px" name="q" value="${esc(q)}" placeholder="Client, promise or style (e.g. AV-08)" aria-label="Search my clients and availability">${btn('Search', 'type="submit"', true)}</form>
    <p class="mx-muted" style="margin-bottom:14px">Searches only your clients, promises and confirmed availability at ${esc(fmt.store(store))}.</p>
    <div class="mx-grid">${results}</div>`;
  return {
    html: screen({ eyebrow: 'Clienteling · Ask ORVUM Sales', title: 'Ask ORVUM Sales', question: 'What is my next client step, and where is the size my client needs?', body }),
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
