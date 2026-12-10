// [Project] / Mockup — Package 0: Core & Governance. Every figure comes through read(); nothing approves for a person.
import { read, can, fmt, atlas, ROLES, routeAllowed } from '../access.js';
import { AS_OF } from '../data.js';
import { moveDecision, closeTask } from '../actions.js';
import { screen, card, kpi, table, tag, link, btn, esc, noSource, noOps, noAccess, eurNet, askAnswer, ifCan, statusLabel, bindRows } from '../ui.js';

const sum = (rows, k) => rows.reduce((a, r) => a + (r[k] ?? 0), 0);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** '2026-11-14T18:00' → '14 Nov 18:00'; '2026-11-14' → '14 Nov 2026'. Display only. */
const when = (iso) => {
  if (!iso) return '—';
  const [y, m, d] = iso.slice(0, 10).split('-');
  const t = iso.length > 10 ? ` ${iso.slice(11, 16)}` : ` ${y}`;
  return `${Number(d)} ${MON[Number(m) - 1]}${t}`;
};
const snapshot = when(AS_OF.snapshot.slice(0, 16));
const who = (id) => (id === 'atlas' ? 'Atlas' : fmt.person(id));
const statusKind = { idea: 'info', draft: '', approval: 'warn', approved: 'good', verified: 'good' };

// ---------------------------------------------------------------------------------------------------------------------
// /owner — Owner Home
// ---------------------------------------------------------------------------------------------------------------------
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
  const cuts = [...lag(sales, (r) => fmt.brand(r.brand), 'Brand'), ...lag(sales, (r) => fmt.store(r.store), 'Store'), ...lag(sales, (r) => r.category, 'Category'), ...lag(sales, (r) => r.gender, 'Gender')];

  // The cause line of the main decision, from the same reads (sold this season vs available now, per store).
  const av08 = (store) => ({ sold: sum(sales.filter((r) => r.style === 'AV-08' && r.store === store), 'units'),
    avail: sum(stock.filter((x) => x.style === 'AV-08' && x.store === store), 'available'), recv: sum(stock.filter((x) => x.style === 'AV-08' && x.store === store), 'receiving') });
  const ot = av08('ot'); const hg = av08('hg');

  const hero = card('Main decision', `<div class="mx-grid mx-g2" style="margin:0;align-items:start">
    <div><p class="mx-big">${esc(main.title)}</p>
    <p>Coat AV-08 is stuck in Old Town and selling fast in Harbor Gallery.</p>
    <p>${esc(main.impact)}</p>
    <div class="mx-row" style="justify-content:flex-start;margin-top:4px">${tag(statusLabel[main.status], statusKind[main.status])} <span class="mx-muted">Due <b>${esc(when(main.due))}</b> · approver ${esc(fmt.person(main.approver))} · check ${esc(when(main.checkDate))}</span></div></div>
    <div class="mx-kpis">${kpi('Old Town', `${ot.sold} sold`, `${ot.avail} available · fact, season to ${AS_OF.week}`)}${kpi('Harbor Gallery', `${hg.sold} sold`, `${hg.avail} available${hg.recv ? ` · ${hg.recv} in receiving` : ''} · fact`)}</div></div>
    <div class="mx-actions">${link(`/decisions?open=${main.id}`, 'Open decision', 'mx-btn mx-primary')}${link('/dd/brands?brand=av', 'Check the calculation')}${link('/dd/stock?style=AV-08', 'Stock by size')}${link('/tasks', 'Assign an owner')}</div>`, { hero: true });

  const priorities = card('Priorities', `<ol class="mx-list">${[main, ...approvals.filter((d) => d.id !== main.id)].slice(0, 3).map((d) => `<li class="mx-row"><span>${esc(d.title)}</span>${link(`/decisions?open=${d.id}`, 'Open')}</li>`).join('')}</ol>
    <div class="mx-actions">${link('/decisions', 'Show all')}</div>`, { hero: true });

  const economy = card('Economy', `<div class="mx-kpis">
    ${kpi('Net sales', eurNet(net), `Fact · season to ${AS_OF.week}`)}
    ${kpi('Output VAT', fmt.eur(vat), 'Shown separately, not in sales')}
    ${kpi('Gross profit', eurNet(gp), 'Excludes SKUs with no cost')}
    ${kpi('Gross margin', fmt.pct(gm), 'On lines with a known cost')}
    ${kpi('Capital in stock', eurNet(capital), `At cost, confirmed stock only${unconfirmed ? ` · ${unconfirmed} item${unconfirmed > 1 ? 's' : ''} with no cost left out` : ''}`)}
    </div>${pos.recon === 'gap' ? `<p class="mx-muted" style="margin:12px 0 0">Old Town, 14 Nov: ${noSource('POS receipts for the day')}. Not shown as 0.</p>` : ''}`);

  const changed = card('What changed by brand and store', `<p class="mx-muted">Lagging rows first. Click a row for the Deep Dive.</p>${table([
    { key: 'cut', label: 'Cut' }, { key: 'name', label: 'Row' }, { key: 'net', label: 'Fact, excl. VAT', num: true, fmt: fmt.eur },
    { key: 'plan', label: 'Plan, excl. VAT', num: true, fmt: fmt.eur }, { key: 'pct', label: 'Fact / plan', num: true, fmt: (v) => (v == null ? '—' : `${v}%`) }],
    cuts.filter((c) => c.gap < 0).slice(0, 6), { flag: (r) => r.pct != null && r.pct < 70, onRow: (r) => (r.cut === 'Brand' ? `/dd/brands?brand=${r.name === 'Atelier Verve' ? 'av' : 'cb'}` : '/dd/sales') })}`);

  const rest = card('Other decisions and signals', `<h4 style="margin-top:0">Awaiting my approval</h4>${approvals.length ? `<ul class="mx-list">${approvals.map((d) => `<li class="mx-row"><a href="#/decisions?open=${d.id}" style="text-decoration:none">${esc(d.title)}</a>${tag(statusLabel[d.status], 'warn')}</li>`).join('')}</ul>` : noOps('No decisions awaiting approval')}
    <h4>Signals</h4>${signals.length ? `<ul class="mx-list">${signals.map((d) => `<li class="mx-row"><span>${esc(d.title)}</span>${tag('Signal', 'info')}</li>`).join('')}</ul>` : noOps('No open signals')}`);

  const stale = `<div class="mx-card" style="border-color:rgba(240,180,90,.4);padding:11px 18px;margin-bottom:14px"><div class="mx-row" style="justify-content:flex-start">${tag('Data as of', 'warn')}<span class="mx-muted"><b style="color:var(--mx-text)">${snapshot}</b> · ERP last updated 13 Nov 23:00, so capital in stock for items with no cost is unconfirmed.</span></div></div>`;
  return { html: screen({ eyebrow: 'Core & Governance · Owner Home', title: 'Owner Home', question: 'What needs my decision now, and how does it affect profit and stock?',
    body: `${stale}${simple ? `<div class="mx-grid">${priorities}</div>` : ''}<div class="mx-grid">${hero}</div><div class="mx-grid">${economy}</div><div class="mx-grid mx-g2">${changed}${rest}</div>` }), bind: bindRows };
}

// ---------------------------------------------------------------------------------------------------------------------
// /decisions — Atlas · Decisions · Decision Room · Ask ORVUM
// ---------------------------------------------------------------------------------------------------------------------
function decisionsScreen({ role, params }) {
  const all = read(role, 'decisions'); const open = all.find((d) => d.id === params.open);
  const cols = ['idea', 'draft', 'approval', 'verified'];
  const filter = params.status;
  const tabs = `<div class="mx-tabs">${['', ...cols].map((s) => `<a href="#/decisions${s ? `?status=${s}` : ''}" ${(filter ?? '') === s ? 'aria-current="page"' : ''}>${s ? statusLabel[s] : 'All statuses'}</a>`).join('')}</div>`;
  const board = `<div class="mx-status">${cols.map((s) => { const items = all.filter((d) => d.status === s && (!filter || filter === s));
    return `<div><b>${statusLabel[s]} · ${items.length}</b>${items.map((d) =>
      `<p style="margin:0 0 10px"><a href="#/decisions?open=${d.id}" style="text-decoration:none${d.id === params.open ? ';color:var(--mx-ort)' : ''}"><b style="color:inherit">${esc(d.id)}</b> · ${esc(d.title)}</a><br><span class="mx-muted">${esc(d.module)} · owner ${esc(who(d.owner))}${d.approver ? ` · approver ${esc(fmt.person(d.approver))}` : ''}</span></p>`).join('') || '<p class="mx-muted">—</p>'}</div>`; }).join('')}</div>`;
  const detail = open ? card(`Decision ${open.id}`, `<p class="mx-big">${esc(open.title)}</p>
    <div class="mx-row" style="justify-content:flex-start;margin-bottom:10px">${tag(statusLabel[open.status], statusKind[open.status])}<span class="mx-muted">${esc(open.module)} · owner ${esc(who(open.owner))}${open.approver ? ` · approver ${esc(fmt.person(open.approver))}` : ''}</span></div>
    <p>${esc(open.impact)}</p>
    <div class="mx-kpis" style="margin:10px 0">${kpi('Check metric', `<span style="font-size:15px;font-weight:500">${esc(open.checkMetric ?? '—')}</span>`)}${kpi('Check date', `<span style="font-size:15px;font-weight:500">${esc(when(open.checkDate))}</span>`)}${open.status === 'verified' ? kpi('Forecast · actual', `${open.forecast} · ${open.actual}`) : ''}</div>
    <h4>Evidence <span class="mx-muted">· filters frozen at ${esc(when(open.snapshot))}</span></h4>
    <p>${open.evidence.map((e) => `<a href="#/dd/${e.dd}?snapshot=${encodeURIComponent(open.snapshot)}&path=${encodeURIComponent(e.path.join('/'))}">Deep Dive: ${esc(e.dd)} · ${esc(e.path.join(' → '))}</a>`).join('<br>') || noOps('No evidence attached')}</p>
    <div class="mx-actions">${open.status === 'approval' ? ifCan(role, 'approveDecisions', btn('Approve', `data-approve="${open.id}"`, true)) : ''}
    ${open.status === 'draft' ? btn('Submit for approval', `data-submit="${open.id}"`) : ''}${link('/tasks', 'Tasks for this decision')}</div>
    <p class="mx-muted" style="margin-top:10px">Atlas drafts and states its assumptions. Only a person approves, per Settings & Access.</p><div data-result></div>`, { hero: true }) : '';
  const ask = card('Ask ORVUM', `<p class="mx-muted">Every answer has six blocks: fact, cause, options, evidence, who decides, check.</p>
    <div class="mx-row" style="flex-wrap:nowrap"><input class="mx-input" data-ask value="Why did Casa Bellini margin drop in Old Town?" style="flex:1">${btn('Ask', 'data-ask-go', true)}</div><p class="mx-muted" style="margin:10px 0 0">Ask about any figure you can see. With no confirmed data Atlas says so and fills in nothing.</p><div data-ask-out style="margin-top:12px"></div>`);
  return { html: screen({ eyebrow: 'Core & Governance · Atlas · Decision Room', title: 'Decision Room', question: 'What happened, why, what are the options, where is the evidence, who decides and how will we check the result?',
    body: `${tabs}${card('Decision register', board)}<div class="mx-grid ${open ? 'mx-g2' : ''}" style="margin-top:14px">${detail}${ask}</div>` }),
    bind(root) {
      root.querySelector('[data-ask-go]')?.addEventListener('click', () => { root.querySelector('[data-ask-out]').innerHTML = askAnswer(atlas(role, root.querySelector('[data-ask]').value)); });
      root.querySelector('[data-approve]')?.addEventListener('click', (e) => {
        try { const d = moveDecision(role, open, 'approved'); root.querySelector('[data-result]').innerHTML = `<p>${tag('Approved (mockup)', 'good')} Check: ${esc(d.checkMetric)} on ${esc(when(d.checkDate))}</p>`; e.target.disabled = true; }
        catch (err) { root.querySelector('[data-result]').innerHTML = `<p class="mx-state mx-noacc">${esc(err.message)}</p>`; }
      });
      root.querySelector('[data-submit]')?.addEventListener('click', (e) => { const d = moveDecision(role, open, 'approval'); root.querySelector('[data-result]').innerHTML = `<p>${tag(statusLabel[d.status], 'warn')} Sent to ${esc(fmt.person(d.approver))}</p>`; e.target.disabled = true; });
    } };
}

// ---------------------------------------------------------------------------------------------------------------------
// /tasks — Tasks & Jobs
// ---------------------------------------------------------------------------------------------------------------------
function tasksScreen({ role }) {
  const tasks = read(role, 'tasks');
  const statusName = { new: ['New', ''], in_progress: ['In progress', 'info'], blocked: ['Blocked', 'bad'], review: ['In review', 'warn'], done: ['Done', 'good'] };
  const active = tasks.filter((t) => t.status !== 'done');
  const figures = `<div class="mx-kpis" style="margin-bottom:14px">${kpi('Active', String(active.length))}${kpi('Blocked', String(active.filter((t) => t.status === 'blocked').length))}${kpi('Need a confirming fact', String(active.filter((t) => t.mustVerify).length))}</div>`;
  const body = tasks.length ? table([
    { key: 'title', label: 'Task' }, { key: 'owner', label: 'Owner', fmt: (v) => esc(fmt.person(v)) }, { key: 'due', label: 'Due', fmt: (v) => `<span style="white-space:nowrap">${esc(when(v))}</span>` },
    { key: 'blocker', label: 'Blocker', fmt: (v) => (v ? `<span style="color:var(--mx-neg)">${esc(v)}</span>` : '—') },
    { key: 'source', label: 'Source', fmt: (v) => (v?.startsWith('D-') ? `<a href="#/decisions?open=${esc(v)}">${esc(v)}</a>` : esc(v)) },
    { key: 'criterion', label: 'Done when' }, { key: 'status', label: 'Status', fmt: (v) => tag(statusName[v]?.[0] ?? v, statusName[v]?.[1] ?? '') },
    { key: 'id', label: '', fmt: (v, r) => (r.status === 'done' ? '' : `<button class="mx-btn" data-close="${esc(v)}">Close</button>`) }], tasks, { flag: (r) => r.status === 'blocked' })
    : noOps('No active tasks');
  return { html: screen({ eyebrow: 'Core & Governance · Tasks & Jobs', title: 'Tasks & Jobs', question: 'Who owns the task, what blocks it, when is it due and how is the result confirmed?',
    body: `${figures}${card('Tasks', `<p class="mx-muted">Kept apart: ${tag('Signal', 'info')} information · ${tag('Decision', 'warn')} in Decision Room · ${tag('Task', 'good')} execution with a confirming fact.</p>${body}`, { hero: true })}<div data-result></div>` }),
    bind(root) { root.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => {
      const t = tasks.find((x) => x.id === b.dataset.close);
      try { closeTask(role, t, null); } catch (e) { root.querySelector('[data-result]').innerHTML = `<p class="mx-state mx-noacc">${esc(e.message)}</p>`; }
    })); } };
}

// ---------------------------------------------------------------------------------------------------------------------
// /connect — Connect & Data Trust
// ---------------------------------------------------------------------------------------------------------------------
function connectScreen({ role }) {
  const src = read(role, 'sources');
  const recon = { ok: ['Reconciled', 'good'], gap: ['Period gap', 'bad'], partial: ['Partial', 'warn'] };
  if (role !== 'owner') {
    return { html: screen({ eyebrow: 'Core & Governance · Connect & Data Trust', title: 'Data freshness', question: 'Can I trust these figures right now?',
      body: `<div class="mx-grid mx-g2">${card('Freshness', `<ul class="mx-list">${src.map((s) => `<li class="mx-row"><span>${esc(s.name)}</span><span class="mx-row">${tag(recon[s.recon][0], recon[s.recon][1])}<span class="mx-muted">${esc(when(s.freshness.slice(0, 16)))}</span></span></li>`).join('')}</ul>
        <p class="mx-muted" style="margin:10px 0 0">Reconciliation logs are for the owner and admin only.</p>`, { hero: true })}</div>` }) };
  }
  const unreliable = src.filter((s) => s.recon !== 'ok' || s.gaps).flatMap((s) => s.affects.map((a) => ({ a, s: s.name, kind: recon[s.recon][1] })));
  return { html: screen({ eyebrow: 'Core & Governance · Connect & Data Trust', title: 'Connect & Data Trust', question: 'Can I trust these figures right now and make decisions on them?',
    body: `<div class="mx-grid mx-g2">${card('Not reliable right now', `<ul class="mx-list">${unreliable.map((u) => `<li class="mx-row"><span>${esc(u.a)}</span><span class="mx-muted">${esc(u.s)}</span></li>`).join('')}</ul>
      <p class="mx-muted" style="margin:10px 0 0">Dependent conclusions lose “confirmed” status until reconciliation is done.</p>`, { hero: true })}
    ${card('Reconciliation log · POS Old Town', `<ul class="mx-list"><li class="mx-row"><span><b>14 Nov</b> · receipt export not received</span>${tag('Gap', 'bad')}</li><li class="mx-muted">Affects shift ot-2026-11-14, Close & VAT, Store Home (Old Town)</li><li class="mx-row"><span><b>13 Nov</b> · reconciled</span>${tag('OK', 'good')}</li></ul>
      <h4>Atlas: re-check steps</h4><ol class="mx-list"><li>Request the export again</li><li>Reconcile against the Z report</li><li>Clear the warnings once reconciled</li></ol>`)}</div>
    ${card('Source register', table([{ key: 'name', label: 'Source' }, { key: 'connected', label: 'Connection', fmt: (v) => (v ? tag('Connected', 'good') : tag('Project · not connected', 'proj')) },
      { key: 'freshness', label: 'Fresh as of', fmt: (v) => `<span style="white-space:nowrap">${esc(when(v.slice(0, 16)))}</span>` }, { key: 'coverage', label: 'Coverage' },
      { key: 'recon', label: 'Reconciliation', fmt: (v) => tag(recon[v][0], recon[v][1]) }, { key: 'gaps', label: 'Open gaps', num: true }], src))}` }) };
}

// ---------------------------------------------------------------------------------------------------------------------
// /settings — Settings & Access
// ---------------------------------------------------------------------------------------------------------------------
function settingsScreen({ role }) {
  const flags = (r) => [r.rights.workbench, r.rights.preparePayments || r.label === 'Buyer', r.rights.approveDecisions, true];
  const yes = (v) => (v ? tag('Yes', 'info') : '<span class="mx-muted">—</span>');
  const matrix = Object.entries(ROLES).map(([k, r]) => ({ role: r.label, who: fmt.person(r.person), scope: r.stores.map(fmt.store).join(', '),
    read: tag('Read'), prep: flags(r)[1] ? tag('Prepare') : '<span class="mx-muted">—</span>', appr: r.rights.approveDecisions ? tag('Approve', 'good') : '<span class="mx-muted">—</span>', exec: tag('Execute'),
    cost: yes(r.rights.cost), bank: yes(r.rights.bankBalance), admin: yes(r.rights.adminAccess) }));
  const html = (k) => ({ key: k, fmt: (v) => v });
  const rules = read(role, 'approvalRules'); const audit = read(role, 'audit');
  const roleName = (k) => esc(ROLES[k]?.label ?? k);
  const conflicts = [['warn', 'No backup approver: every approval goes to Victor'], ['good', 'Store manager has no access to cost: no conflict']];
  return { html: screen({ eyebrow: 'Core & Governance · Settings & Access', title: 'Settings & Access', question: 'Who sees what, who prepares, who approves and who executes?',
    body: `<div class="mx-grid">${card('Role matrix', `<p class="mx-muted">Exactly five roles. Warehouse is an entry point into Receiving Queue only, not a sixth role.</p>${table([{ key: 'role', label: 'Role' }, { key: 'who', label: 'Person' }, { key: 'scope', label: 'Scope' },
      { ...html('read'), label: 'Read' }, { ...html('prep'), label: 'Prepare' }, { ...html('appr'), label: 'Approve' }, { ...html('exec'), label: 'Execute' },
      { ...html('cost'), label: 'Cost' }, { ...html('bank'), label: 'Bank balances' }, { ...html('admin'), label: 'Access admin' }], matrix)}`, { hero: true })}</div>
    <div class="mx-grid mx-g2">${card('Approval rules', table([{ key: 'area', label: 'Area' }, { key: 'prepares', label: 'Prepares', fmt: roleName }, { key: 'approves', label: 'Approves', fmt: roleName }], rules))}
    ${card('Role test', `<p class="mx-muted">Applies to UI, API, search, export, URLs and Atlas.</p><select class="mx-input" data-test-role style="width:100%">${Object.entries(ROLES).map(([k, r]) => `<option value="${k}">${esc(r.label)}</option>`).join('')}</select><div data-test-out style="margin-top:10px"></div>`)}</div>
    <div class="mx-grid mx-g2">${card('Change log · immutable', `<ul class="mx-list">${audit.map((a) => `<li><span class="mx-muted">${esc(when(a.at))} · ${esc(fmt.person(a.by))}</span><br>${esc(a.what)}</li>`).join('')}</ul>`)}
    ${card('Rights conflicts · Atlas', `<ul class="mx-list">${conflicts.map(([k, c]) => `<li class="mx-row"><span>${esc(c)}</span>${tag(k === 'good' ? 'OK' : 'Review', k)}</li>`).join('')}</ul>`)}</div>` }),
    bind(root) {
      const out = root.querySelector('[data-test-out]'); const sel = root.querySelector('[data-test-role]');
      const run = () => {
        const r = sel.value; const checks = [['/dd/sales', 'Deep Dive: Sales & Margin'], ['/dd/otb', 'Deep Dive: Open-to-Buy'], ['/bank', 'Bank balances and lines'], ['/clients', 'Clients'], ['/settings', 'Access admin']];
        let cost = 'hidden'; try { const s = read(r, 'sales'); cost = s.some((x) => 'cogs' in x) ? 'visible' : 'hidden (cut at read)'; } catch { cost = 'no access to sales'; }
        out.innerHTML = `<ul class="mx-list">${checks.map(([p, t]) => `<li class="mx-row"><span>${esc(t)}</span>${routeAllowed(r, p) ? tag('Allowed', 'good') : tag('No access', 'bad')}</li>`).join('')}<li class="mx-row"><span>Cost</span><span class="mx-muted">${esc(cost)}</span></li><li class="mx-row"><span>Stores</span><span class="mx-muted">${esc(ROLES[r].stores.map(fmt.store).join(', '))}</span></li></ul>`;
      };
      sel.addEventListener('change', run); run();
    } };
}

export const routes = { '/owner': ownerHome, '/decisions': decisionsScreen, '/tasks': tasksScreen, '/connect': connectScreen, '/settings': settingsScreen };
