// [Project] / Mockup — Package 4: Finance, Control & Release. Finance Home, Finance & Reports (Bank Lines, Close & VAT),
// Delivery Release. Every figure is read through read(); AccessDenied propagates to the router.
// Atlas proposes candidates and drafts; it never pays, never files, never confirms. Nothing here has a real effect.
import { read, can, fmt } from '../access.js';
import { movePack } from '../actions.js';
import { AS_OF } from '../data.js';
import { screen, card, kpi, table, tag, link, btn, noSource, noOps, noAccess, eur, eurNet, esc } from '../ui.js';

const PKG = 'Finance, Control & Release';
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dt = (s) => (s ? String(s).slice(0, 16).replace('T', ' ') : '—');
const day = (s) => (s ? `${Number(s.slice(8, 10))} ${MON[Number(s.slice(5, 7)) - 1]}` : '—');
const eurS = (v) => (v < 0 ? `−${fmt.eur(-v)}` : fmt.eur(v));
const nowrap = (h) => `<span style="white-space:nowrap">${h}</span>`;
const sum = (rs, k) => rs.reduce((a, r) => a + (r[k] ?? 0), 0);
const PACK_LABEL = { draft: 'Draft', submitted: 'In approval', approved: 'Approved', bank_confirmed: 'Bank confirmed' };
const PACK_STEPS = ['draft', 'submitted', 'approved', 'bank_confirmed'];
const INV_STATUS = { disputed: ['Disputed', 'bad'], matched: ['Matched', 'good'], unlinked: ['Unlinked', 'warn'] };
const RECON = { ok: ['reconciled', 'good'], gap: ['source gap', 'bad'], partial: ['partial', 'warn'] };
const invTag = (s) => tag(...(INV_STATUS[s] ?? [s]));
const reconTag = (r) => tag(...(RECON[r] ?? [r ?? '—']));
const linkState = (i) => (i.order == null ? tag('No link to receiving established', 'warn')
  : i.status === 'disputed' ? tag('Order + receiving · mismatch', 'bad')
  : i.noLines ? tag('Order linked · no line detail', 'warn') : tag('Order + receiving', 'good'));
const invRoute = (i) => `/dd/invoices?supplier=${encodeURIComponent(i.supplier)}&invoice=${encodeURIComponent(i.id)}`;
const notFiled = '<span class="mx-state">Not filed</span>';

/** Revenue / VAT / GP from the sales collection. Season to date (W46): the data has no period-level revenue split. */
function revenue(role) {
  const s = read(role, 'sales');
  const out = { net: sum(s, 'net'), vat: sum(s, 'vat') };
  if (s.some((r) => 'cogs' in r)) {
    const withCost = s.filter((r) => r.cogs != null);
    out.gp = sum(withCost, 'gp'); out.netWithCost = sum(withCost, 'net');
    out.gm = out.netWithCost ? Math.round((out.gp / out.netWithCost) * 1000) / 10 : null;
    out.excluded = s.filter((r) => r.cogs == null).map((r) => `${r.name} · ${fmt.store(r.store)} (${fmt.eur(r.net)} excl. VAT)`);
  }
  return out;
}

function packBoard(pack, note = '') {
  const cols = PACK_STEPS.map((st, i) => {
    const here = pack.state === st;
    return `<div${here ? ' style="border-color:rgba(252,86,9,.55)"' : ''}><b>${i + 1} · ${PACK_LABEL[st]}</b>
      ${here ? `<p style="margin:0 0 6px">${tag(pack.id, 'info')}</p><p style="margin:0 0 6px"><b>${fmt.eur(pack.amount)}</b> <span class="mx-muted">excl. VAT</span></p>
        <div class="mx-muted">Invoices: ${pack.items.map(esc).join(', ')}</div>
        <div class="mx-muted">Prepared by ${esc(fmt.person(pack.preparedBy))} · approver ${esc(fmt.person(pack.approver))}</div>
        <div class="mx-muted">Bank: ${pack.bankConfirmed ? 'confirmed' : 'not confirmed'}</div>` : noOps('No packs')}</div>`;
  }).join('');
  return `<div class="mx-status">${cols}</div>${note ? `<p class="mx-muted" style="margin-top:10px">${note}</p>` : ''}
    <p class="mx-muted" style="margin-top:10px">“Paid” only after signatory approval and bank confirmation. There is no such button here: Atlas and ORVUM never pay.</p>`;
}

/* ----------------------------------------------------------------- Finance Home */
function financeHome({ role, simple }) {
  const invoices = read(role, 'invoices');
  const lines = read(role, 'bankLines');
  const pack = read(role, 'paymentPack');
  const close = read(role, 'close');
  const sources = read(role, 'sources');
  const shifts = read(role, 'shifts');
  const releases = read(role, 'releases');
  const rev = revenue(role);
  const src = (id) => sources.find((s) => s.id === id);
  const blocked = close.checklist.filter((c) => c.state === 'blocked');
  const posOpen = shifts.filter((s) => s.state !== 'closed_reconciled');

  const due = [...invoices].filter((i) => i.due).sort((a, b) => a.due.localeCompare(b.due));
  const disputed = invoices.find((i) => i.status === 'disputed');
  const unmatched = lines.find((l) => l.state === 'unmatched');
  const heldRel = releases.filter((r) => r.status === 'held');
  const next = due[0];

  // 1. Hero: nearest deadline and holds
  const heroHtml = `${next ? `<p class="mx-big">Next payment due ${day(next.due)} · ${esc(next.id)} · ${esc(fmt.brand(next.supplier))}</p>
      <p>${fmt.eur(next.net)} <span class="mx-muted">excl. VAT</span> · VAT ${eur(next.vat)} ${invTag(next.status)}
      ${next.status === 'disputed' ? ` — <b>hold until credit note</b>: ${esc(next.reason)}` : ''}</p>` : `<p class="mx-big">${noOps('No payments due')}</p>`}
    <ul class="mx-list">
      ${due.slice(1).map((i) => `<li class="mx-row"><span><b>${day(i.due)}</b> · ${esc(i.id)} · ${esc(fmt.brand(i.supplier))} ${invTag(i.status)}</span>
        <span>${eurNet(i.net)} · VAT ${eur(i.vat)}</span></li>`).join('')}
      ${heldRel.map((r) => `<li class="mx-row"><span><b>Held</b> · ${esc(r.id)} · ${esc(fmt.brand(r.brand))} ${tag('Held', 'bad')}</span><span class="mx-muted">${esc(r.hold)}</span></li>`).join('')}
      <li class="mx-row"><span><b>Period close ${esc(close.period)}</b></span><span>${noSource('close calendar', 'Close & VAT')}</span></li>
      <li class="mx-row"><span><b>VAT filing ${esc(close.period)}</b></span><span>${noSource('VAT filing calendar', 'Close & VAT')}</span></li>
    </ul>
    <div class="mx-actions">${disputed ? link(invRoute(disputed), 'Open invoice', 'mx-btn mx-primary') : ''}${link('/bank?tab=bank', 'Reconcile lines')}${link('/release', 'Delivery Release')}</div>`;

  const freshHtml = table([{ key: 'name', label: 'Source' }, { key: 'freshness', label: 'Updated', fmt: (v) => esc(dt(v)) }, { key: 'recon', label: 'Reconciliation', fmt: reconTag }],
    ['bank', 'pos'].map(src).filter(Boolean))
    + `<p class="mx-muted" style="margin-top:10px">Supplier invoice register: ${noSource('register freshness stamp')}</p>
      ${posOpen.length ? `<p class="mx-muted">POS shifts not reconciled: ${posOpen.map((s) => esc(`${fmt.store(s.store)} ${day(s.date)} — ${s.state === 'no_source' ? 'no source' : 'shift open'}`)).join('; ')}</p>` : ''}`;

  // 2. Discrepancies and disputed documents
  const actOf = (i) => i.lines.find((x) => x.act)?.act;
  const disc = [
    ...lines.filter((l) => l.state !== 'matched').map((l) => ({ what: `Bank line ${l.id} · ${l.text}`, amount: eurS(l.amount),
      source: 'Bank', owner: l.state === 'candidate' ? `${fmt.person('klara')} (confirm ${l.match})` : 'Unassigned',
      state: l.state === 'candidate' ? tag('Atlas candidate', 'info') : tag('Unmatched', 'bad'), route: `/bank?tab=bank&line=${l.id}` })),
    ...invoices.filter((i) => i.status !== 'matched').map((i) => ({ what: `${i.id} · ${fmt.brand(i.supplier)} — ${i.reason ?? ''}${actOf(i) && !(i.reason ?? '').includes(actOf(i)) ? ` (act ${actOf(i)})` : ''}`,
      amount: i.diff != null ? `${fmt.eur(i.diff)} diff · of ${fmt.eur(i.net)} excl. VAT` : `${fmt.eur(i.net)} excl. VAT · VAT ${fmt.eur(i.vat)}`,
      source: 'Supplier Invoices', owner: fmt.person(i.owner), state: invTag(i.status), route: invRoute(i) })),
  ];
  const discHtml = table([{ key: 'what', label: 'Document' }, { key: 'amount', label: 'Amount', num: true }, { key: 'source', label: 'Source' },
    { key: 'owner', label: 'Owner' }, { key: 'state', label: 'Status', fmt: (v) => v }, { key: 'route', label: '', fmt: (v) => link(v, 'Open') }], disc)
    + `<p class="mx-muted" style="margin-top:10px">Sales awaiting payment: ${noSource('acquiring / deferred payments')}</p>`;

  // 3. Payment pack by status
  const packHtml = pack.length ? `<div data-pack>${packBoard(pack[0])}</div>
    <div class="mx-actions">${can(role, 'preparePayments') && pack[0].state === 'draft' ? btn('Submit pack for approval', 'data-act="submit-pack"', true) : ''}
      ${link('/decisions', 'Decision Room')}
      ${!can(role, 'preparePayments') ? '<span class="mx-muted">Finance prepares the pack; the signatory approves it in Decision Room.</span>' : ''}</div>
    <p class="mx-muted" data-pack-msg></p>` : noOps('No payment packs');

  // 4. Close and VAT
  const closeHtml = `<div class="mx-kpis">
      ${kpi('Revenue · excl. VAT', fmt.eur(rev.net), `Season ${AS_OF.season} to ${AS_OF.week}`)}
      ${kpi('Sales VAT', fmt.eur(rev.vat), 'separate, not in revenue')}
      ${kpi('Revenue · incl. VAT', fmt.eur(rev.net + rev.vat), 'reference: revenue + VAT')}
      ${'gp' in rev ? kpi('Gross profit · excl. VAT', fmt.eur(rev.gp), 'lines with cost only') : ''}
      ${'gm' in rev ? kpi('Gross margin', fmt.pct(rev.gm), 'GP / net revenue, same lines') : ''}
      ${kpi('VAT · preliminary', fmt.eur(close.vatPreliminary), `period ${close.period}, calculated`)}
      ${kpi('VAT · filed', close.vatFiled == null ? notFiled : fmt.eur(close.vatFiled), 'filed by a person, not Atlas')}
    </div>
    ${rev.excluded?.length ? `<p class="mx-muted" style="margin-top:10px">Excluded from margin (no cost): ${rev.excluded.map(esc).join('; ')}</p>` : ''}
    <p class="mx-muted">Revenue is not split by period ${esc(close.period)} in the data — season to ${AS_OF.week} shown.</p>
    <p>${blocked.length ? `${tag('Period not ready to close', 'bad')} <span class="mx-muted">${blocked.map((b) => esc(`${b.item}: ${b.note ?? ''}`)).join('; ')}</span>` : tag('No blocking items', 'good')}</p>
    <div class="mx-actions">${link('/close', 'Open Close & VAT', 'mx-btn mx-primary')}</div>`;

  // Simple: Priorities (hold/discrepancy and nearest deadline); reconciliation still one click
  const priorities = card('Priorities', `<ol class="mx-list">
      ${disputed ? `<li class="mx-row"><span>Hold ${esc(disputed.id)}: ${esc(disputed.reason)} · ${fmt.eur(disputed.diff)}</span>${link(invRoute(disputed), 'Open invoice')}</li>` : ''}
      ${unmatched ? `<li class="mx-row"><span>Reconcile bank line ${esc(unmatched.id)} · ${eurS(unmatched.amount)} · ${esc(unmatched.text)}</span>${link(`/bank?tab=bank&line=${unmatched.id}`, 'Reconcile lines')}</li>` : ''}
      ${next ? `<li class="mx-row"><span>Next deadline: ${day(next.due)} — ${esc(next.id)}, ${fmt.eur(next.net)} excl. VAT</span>${link('/bank', 'Show all')}</li>` : ''}
    </ol>`, { hero: true });

  const body = `${simple ? priorities : ''}
    <div class="mx-grid mx-g2">
      ${card('Nearest deadline & holds', heroHtml, { hero: !simple })}
      ${card('Data freshness', freshHtml)}
    </div>
    ${card('Discrepancies & disputed documents', discHtml)}
    <div style="height:14px"></div>
    ${card('Payment pack by status', packHtml)}
    <div style="height:14px"></div>
    ${card('Period close & VAT', closeHtml)}
    <p class="mx-muted" style="margin-top:14px">Atlas proposes reconciliation candidates and drafts the pack. It never pays, approves or files. Client CRM profiles and notes are not read here.</p>`;

  return {
    html: screen({ eyebrow: `${PKG} · Finance Home`, title: 'Finance Home', question: 'What to reconcile, what to hold, and what is ready for approval?', body }),
    bind(root, ctx) {
      root.querySelector('[data-act="submit-pack"]')?.addEventListener('click', (e) => {
        const msg = root.querySelector('[data-pack-msg]');
        try {
          const nextPack = movePack(ctx.role, read(ctx.role, 'paymentPack')[0], 'submitted');
          root.querySelector('[data-pack]').innerHTML = packBoard(nextPack, `Mock: pack ${esc(nextPack.id)} sent to ${esc(fmt.person(nextPack.approver))} in Decision Room. State changed on this page only; no real effect.`);
          e.currentTarget.remove();
          msg.textContent = 'Next: signatory approval, then bank confirmation. Only then can it become “Paid”.';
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
  const contour = (name, value, notes) => `<div><div class="mx-eyebrow">${esc(name)}</div><b>${value}</b>${notes.filter(Boolean).map((n) => `<div class="mx-muted">${n}</div>`).join('')}</div>`;
  const contours = `<div class="mx-ribbon" style="margin-bottom:16px">
    ${contour('Cash', accounts.length ? fmt.eur(sum(accounts, 'balance')) : noOps('No accounts'), accounts.map((a) => `${esc(a.name)} · statement ${esc(dt(a.asOf))}`))}
    ${contour('Revenue', fmt.eur(rev.net), ['excl. VAT', `incl. VAT ${fmt.eur(rev.net + rev.vat)} · separate base`, `season ${AS_OF.season} to ${AS_OF.week}`])}
    ${contour('Liabilities', fmt.eur(sum(openInv, 'net')), [`payables excl. VAT · ${openInv.length} invoices`, `VAT on invoices ${fmt.eur(sum(openInv, 'vat'))}, separate`, `releases pending ${fmt.eur(sum(releases, 'commitment'))}`])}
    ${contour('VAT', fmt.eur(close.vatPreliminary), [`preliminary · period ${esc(close.period)}`, `filed: ${close.vatFiled == null ? 'not filed' : fmt.eur(close.vatFiled)}`])}
    ${'gp' in rev ? contour('Margin', fmt.eur(rev.gp), ['gross profit excl. VAT', `gross margin ${fmt.pct(rev.gm)}`, rev.excluded.length ? `excluded (no cost): ${rev.excluded.map(esc).join('; ')}` : '']) : contour('Margin', noAccess('margin'), [])}
  </div>`;

  // Tab 1: Accounts Payable & Reports
  const apRows = invoices.map((i) => ({ ...i, supplierName: fmt.brand(i.supplier), payFact: null, link: invRoute(i) }));
  const ap = table([
    { key: 'id', label: 'Invoice' }, { key: 'supplierName', label: 'Supplier' }, { key: 'order', label: 'Order', fmt: (v) => (v ? esc(v) : '<span class="mx-state">no link</span>') },
    { key: 'net', label: 'Excl. VAT', num: true, fmt: eur }, { key: 'vat', label: 'VAT', num: true, fmt: eur },
    { key: 'due', label: 'Due date', fmt: (v) => nowrap(esc(day(v))) },
    { key: 'payFact', label: 'Payment fact', fmt: (v, r) => { const c = lines.find((l) => l.match === r.id); return c ? `${tag(`candidate ${c.id}`, 'info')} <span class="mx-muted">unconfirmed</span>` : '<span class="mx-state">No payment recorded</span>'; } },
    { key: 'diff', label: 'Difference', num: true, fmt: (v) => (v == null ? '<span class="mx-state">not calculated</span>' : fmt.eur(v)) },
    { key: 'status', label: 'Status · link', fmt: (v, r) => `${invTag(v)}<div style="margin-top:6px">${linkState(r)}</div>` },
    { key: 'owner', label: 'Owner', fmt: (v) => esc(fmt.person(v)) }, { key: 'link', label: '', fmt: (v) => link(v, 'Deep Dive') },
  ], apRows, { flag: (r) => r.status !== 'matched' });

  // Tab 2: Bank Lines — two panes, statement ↔ posting / receipt / invoice
  const sel = lines.find((l) => l.id === params.line) ?? lines.find((l) => l.state !== 'matched') ?? lines[0];
  const candidate = (l) => {
    if (l.state === 'matched') return `<p>${tag('Confirmed', 'good')} Matched to ${esc(l.match)} (${/^INV/.test(l.match) ? 'invoice' : 'acquiring posting / POS shift'}).</p>`;
    if (l.state === 'candidate') {
      const inv = invoices.find((i) => i.id === l.match);
      return `<p>${tag('Atlas proposal', 'info')} Candidate <b>${esc(l.match)}</b>${inv ? ` · ${esc(fmt.brand(inv.supplier))} · ${eurNet(inv.net)} · VAT ${eur(inv.vat)} · due ${day(inv.due)}` : ''}</p>
        <p class="mx-muted">Match: amount ${fmt.eur(Math.abs(l.amount))} equals the invoice; invoice number in the payment reference. A person confirms.</p>
        <div class="mx-actions">${btn('Confirm match', `data-confirm="${esc(l.id)}"`, true)}${btn('Reject candidate', `data-reject="${esc(l.id)}"`)}</div>`;
    }
    return `<p>${tag('Unmatched', 'bad')}</p><p>${noOps('No candidates: Atlas does not invent a link without a document.')}</p>
      <div class="mx-actions">${btn('Assign owner', `data-assign="${esc(l.id)}"`)}${link('/bank?tab=ap', 'Find invoice manually')}</div>`;
  };
  const bank = `<div class="mx-grid mx-g2">
    ${card('Bank statement', table([{ key: 'id', label: 'Line' }, { key: 'date', label: 'Date', fmt: (v) => esc(day(v)) }, { key: 'text', label: 'Reference' },
      { key: 'amount', label: 'Amount', num: true, fmt: (v) => eurS(v) }, { key: 'state', label: 'Status', fmt: (v) => ({ matched: tag('reconciled', 'good'), candidate: tag('candidate', 'info'), unmatched: tag('unmatched', 'bad') }[v]) }],
      lines, { onRow: (r) => r.id, flag: (r) => r.state === 'unmatched' }) + `<p class="mx-muted" style="margin-top:10px">Statement as of ${esc(dt(sources.find((s) => s.id === 'bank')?.freshness))}. Select a line.</p>`)}
    ${card('Posting / receipt / invoice', lines.map((l) => `<div data-bl-pane="${esc(l.id)}" ${l === sel ? '' : 'hidden'}><p class="mx-big">${esc(l.id)} · ${eurS(l.amount)}</p><p class="mx-muted">${esc(l.text)} · ${day(l.date)}</p>${candidate(l)}<p class="mx-muted" data-bl-msg></p></div>`).join(''), { hero: true })}
  </div>`;

  // Tab 3: Close & VAT
  const blocked = close.checklist.filter((c) => c.state === 'blocked');
  const posGap = sources.find((s) => s.id === 'pos')?.recon === 'gap';
  const notReady = blocked.length > 0 || posGap;
  const STATE = { done: tag('done', 'good'), open: tag('open', 'warn'), blocked: tag('blocking', 'bad') };
  const closeTab = `${notReady ? `<p>${tag('Period not ready to close', 'bad')} <span class="mx-muted">${esc(blocked.map((b) => b.note ?? b.item).join('; ') || 'POS source gap')}</span></p>` : ''}
    ${card('Close checklist', table([{ key: 'item', label: 'Item' }, { key: 'state', label: 'Status', fmt: (v) => STATE[v] ?? esc(v) }, { key: 'source', label: 'Source' },
      { key: 'period', label: 'Period' }, { key: 'owner', label: 'Owner', fmt: (v) => esc(fmt.person(v)) }, { key: 'note', label: 'Discrepancy / note', fmt: (v) => (v ? esc(v) : '—') }],
      close.checklist.map((c) => ({ ...c, period: close.period })), { flag: (r) => r.state === 'blocked' }))}
    <div class="mx-grid mx-g2" style="margin-top:14px">
      ${card('POS shifts in period', table([{ key: 'store', label: 'Store', fmt: (v) => esc(fmt.store(v)) }, { key: 'date', label: 'Date', fmt: (v) => esc(day(v)) },
        { key: 'state', label: 'State', fmt: (v) => ({ open: tag('shift open', 'warn'), closed_reconciled: tag('closed & reconciled', 'good'), no_source: noSource('shift export', 'POS') }[v] ?? esc(v)) }], shifts))}
      ${card('VAT', `<div class="mx-kpis">${kpi('VAT · preliminary', fmt.eur(close.vatPreliminary), 'calculated by ORVUM')}${kpi('VAT · filed', close.vatFiled == null ? notFiled : fmt.eur(close.vatFiled), 'filed by a person')}</div>
        <div class="mx-actions">${btn('Send close to signatory', notReady ? 'disabled title="Period not ready to close"' : 'data-close-submit', !notReady)}</div>
        <p class="mx-muted" style="margin-top:10px">The authorised signatory (Owner) approves the close. Atlas never closes the period or files VAT.</p>`)}
    </div>`;

  const panes = { ap, bank, close: closeTab };
  const body = `${contours}
    <div class="mx-tabs" role="tablist" data-ftabs>${TABS.map(([k, t]) => `<button role="tab" aria-selected="${k === active}" data-ftab="${k}">${esc(t)}</button>`).join('')}</div>
    ${TABS.map(([k]) => `<div data-fpane="${k}" ${k === active ? '' : 'hidden'}>${k === 'ap' ? card('Accounts payable', panes[k]) : panes[k]}</div>`).join('')}
    <div class="mx-ctx" style="margin-top:14px">${[['Entity', 'Maison Solaris'], ['Period', close.period], ['Currency', 'EUR'], ['Supplier', 'all'], ['Account', accounts[0]?.name ?? '—'], ['Reconciliation', 'all'], ['Tax base', 'separate']]
      .map(([k, v]) => `<span class="mx-chip">${esc(k)} <b>${esc(v)}</b></span>`).join('')}</div>`;

  const tabName = TABS.find(([k]) => k === active)[1];
  return {
    html: screen({ eyebrow: `${PKG} · ${tabName}`, title: 'Finance & Reports', question: 'What must be reconciled and confirmed before payment and period close?', body,
      crumbs: `<a href="#/finance">Finance Home</a><span>→</span><b>${esc(tabName)}</b>` }),
    bind(root) {
      root.querySelectorAll('[data-ftab]').forEach((b) => b.addEventListener('click', () => {
        root.querySelectorAll('[data-ftab]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
        root.querySelectorAll('[data-fpane]').forEach((p) => { p.hidden = p.dataset.fpane !== b.dataset.ftab; });
      }));
      root.querySelectorAll('[data-fpane="bank"] tr[data-row]').forEach((tr) => tr.addEventListener('click', () => {
        root.querySelectorAll('[data-bl-pane]').forEach((p) => { p.hidden = p.dataset.blPane !== tr.dataset.row; });
      }));
      const say = (el, t) => { const m = el.closest('[data-bl-pane]').querySelector('[data-bl-msg]'); m.textContent = t; };
      root.querySelectorAll('[data-confirm]').forEach((b) => b.addEventListener('click', () => { say(b, `Mock: match ${b.dataset.confirm} confirmed by a person (${fmt.person('klara')}). Atlas only proposed it; this does not mark anything paid.`); b.disabled = true; }));
      root.querySelectorAll('[data-reject]').forEach((b) => b.addEventListener('click', () => say(b, 'Mock: candidate rejected; the line is back to “unmatched”.')));
      root.querySelectorAll('[data-assign]').forEach((b) => b.addEventListener('click', () => say(b, `Mock: owner assigned — ${fmt.person('klara')}. A task will appear in Tasks & Jobs.`)));
    },
  };
}

/* ----------------------------------------------------------------- Delivery Release (Buying × Finance) */
const REL_STATUS = { ready: ['Ready', 'good'], waiting_finance: ['Waiting for Finance', 'warn'], held: ['Held', 'bad'], sent: ['Sent', 'info'] };

function deliveryRelease({ role }) {
  const releases = read(role, 'releases').sort((a, b) => a.buyerPriority - b.buyerPriority);
  const otb = read(role, 'otb');
  const isBuyer = role === 'buyer';
  const confirms = ['finance', 'owner'].includes(role);
  const free = (brand) => { const b = otb.brands.find((x) => x.brand === brand); return b ? b.limit - b.ordered : null; };
  const rows = releases.map((r) => ({ ...r, brandName: fmt.brand(r.brand), otbFree: free(r.brand) }));

  const cols = [
    { key: 'buyerPriority', label: '#', num: true, fmt: (v, r) => nowrap(`${isBuyer ? `<button class="mx-btn" style="padding:4px 8px" data-up="${esc(r.id)}" title="Move up">↑</button> ` : ''}${esc(v)}`) },
    { key: 'id', label: 'Release', fmt: (v, r) => nowrap(`${link(`/dd/otb?brand=${r.brand}&order=${encodeURIComponent(r.order)}`, v, '')}<div class="mx-muted">${esc(r.brandName)} · order ${esc(r.order)}</div>`) },
    { key: 'due', label: 'Due', fmt: (v) => nowrap(esc(day(v))) },
    { key: 'commitment', label: 'Commitment', num: true, fmt: (v) => `${eur(v)}<div class="mx-muted">excl. VAT</div>` },
    { key: 'otbFree', label: 'Brand OTB left', num: true, fmt: (v) => (v == null ? '<span class="mx-state">no data</span>' : v < 0 ? `<span class="mx-tag mx-bad">${fmt.eur(-v)} over</span>` : fmt.eur(v)) },
    { key: 'effect', label: 'Expected effect' },
    { key: 'hold', label: 'Hold reason', fmt: (v) => (v ? esc(v) : '—') },
    { key: 'status', label: 'Finance status', fmt: (v, r) => `<span data-status="${esc(r.id)}">${tag(...REL_STATUS[v])}</span><div class="mx-muted" style="margin-top:6px">Arrival not promised until the supplier confirms</div>` },
  ];
  if (confirms) cols.push({ key: 'act', label: 'Payment readiness', always: true, fmt: (v, r) => `${r.status === 'waiting_finance'
    ? btn('Confirm readiness', `data-ready="${esc(r.id)}" style="white-space:nowrap"`, true)
    : r.status === 'held' ? `${btn('Release hold', 'disabled title="Contract terms incomplete"')}<div class="mx-muted" style="margin-top:6px">Auto-priority blocked: contract terms incomplete</div>` : '—'}
    <div style="margin-top:8px">${link(`/dd/invoices?supplier=${r.brand}`, 'Invoice & terms →', '')}</div>` });

  // Finance / Owner only: payment window against the bank position. Buyer never reaches read('bankBalance').
  let cash = '';
  if (confirms) {
    const acc = read(role, 'bankBalance');
    cash = card('Payment window · Finance & Owner only', `<div class="mx-kpis">${acc.map((a) => kpi(`Cash · ${a.name}`, fmt.eur(a.balance), `as of ${dt(a.asOf)}`)).join('')}
      ${kpi('Releases pending', fmt.eur(sum(releases, 'commitment')), 'commitment, excl. VAT')}</div>
      <p class="mx-muted" style="margin-top:10px">Cash plan: ${noSource('cash plan')} — readiness stays “Awaiting Finance review” until it is loaded.</p>`);
  }

  const top = rows[0];
  const body = `${card('Release queue', table(cols, rows, { flag: (r) => r.status === 'held' }) + `<p class="mx-muted" data-rel-msg></p>
      <p class="mx-muted">Batches at the supplier awaiting payment or go-ahead. Not Receiving Queue (the dock) and not Delivery Match (the advisor window).</p>`, { hero: true })}
    <div class="mx-grid" style="margin-top:14px">
      ${card('Atlas proposal', `<p>Weighs commercial urgency against the payment schedule: release <b>${esc(top?.id ?? '—')}</b> first — ${esc(top?.effect ?? '')}.</p>
        <p class="mx-muted">Assumption: supplier due date ${esc(day(top?.due))} holds. Atlas does not release batches or pay.</p>`)}
      ${card('Who decides', `<ul class="mx-list"><li>Buyer (${esc(fmt.person('sofia'))}) sets commercial priority.</li>
        <li>Finance (${esc(fmt.person('klara'))}) and Owner (${esc(fmt.person('viktor'))}) confirm payment readiness and release; the signatory approves payment in Decision Room.</li>
        <li>No arrival date is promised until the supplier confirms.</li>
        ${isBuyer ? '<li>Buying sees Finance status and hold reason only — no company cash positions.</li>' : ''}</ul>`)}
      ${cash}
    </div>`;

  return {
    html: screen({ eyebrow: `${PKG} · Delivery Release`, title: 'Delivery Release', question: 'Which batch to release first, given commitments, demand, stock and available budget?', body }),
    bind(root, ctx) {
      const msg = root.querySelector('[data-rel-msg]');
      root.querySelectorAll('[data-up]').forEach((b) => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const tr = b.closest('tr'); const prev = tr.previousElementSibling;
        if (prev) tr.parentNode.insertBefore(tr, prev);
        msg.textContent = `Mock: Buying raised the priority of ${b.dataset.up}. Finance sees the new order; payment status is unchanged.`;
      }));
      root.querySelectorAll('[data-ready]').forEach((b) => b.addEventListener('click', () => {
        root.querySelector(`[data-status="${b.dataset.ready}"]`).innerHTML = `${tag('Ready', 'good')} <span class="mx-muted">payment sent to ${esc(fmt.person('viktor'))} for approval</span>`;
        b.disabled = true;
        msg.textContent = `Mock: ${fmt.person(ctx.role === 'owner' ? 'viktor' : 'klara')} confirmed the payment window. Nothing paid; once the hold clears the batch moves to “Sent”.`;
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
