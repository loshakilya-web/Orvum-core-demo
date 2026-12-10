// [Project] / Mockup — shared components in the ORVUM visual language (mx- only). Screens return { html, bind?(root, ctx) }.
import { AS_OF } from './data.js';
import { fmt, can } from './access.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const proj = '<span class="mx-tag mx-proj">Project</span>';
export const tag = (text, kind = '') => `<span class="mx-tag ${kind ? `mx-${kind}` : ''}">${esc(text)}</span>`;
export const link = (route, text, cls = 'mx-btn') => `<a class="${cls}" href="#${route}">${esc(text)}</a>`;
export const btn = (text, attrs = '', primary = false) => `<button class="mx-btn ${primary ? 'mx-primary' : ''}" ${attrs}>${esc(text)}</button>`;

/** Page: eyebrow (package · module), title, the module's working question, body. */
export function screen({ title, question, body, crumbs, eyebrow }) {
  return `${crumbs ? `<div class="mx-crumbs">${crumbs}</div>` : ''}${eyebrow ? `<div class="mx-eyebrow">${esc(eyebrow)}</div>` : ''}
    <h1 class="mx-h1">${esc(title)}</h1>${question ? `<p class="mx-q">${esc(question)}</p>` : ''}${body}`;
}
export function card(title, body, { hero = false, extra = '', cls = '' } = {}) {
  return `<section class="mx-card ${hero ? 'mx-hero' : ''} ${cls}"><h3><span>${esc(title)}</span><span>${extra}${proj}</span></h3>${body}</section>`;
}
export function kpi(label, value, note = '') { return `<div class="mx-kpi"><small>${esc(label)}</small><b>${value}</b>${note ? `<em>${esc(note)}</em>` : ''}</div>`; }
export const bar = (pct) => `<div class="mx-bar"><i style="width:${Math.max(0, Math.min(100, Number(pct) || 0))}%"></i></div>`;

/** The three empty states are never the same and never 0. */
export const noSource = (what, src = 'Connect & Data Trust') => `<span class="mx-state mx-nosrc">No source: ${esc(what)} · <a href="#/connect">${esc(src)}</a></span>`;
export const noOps = (what = 'No operations recorded') => `<span class="mx-state">${esc(what)}</span>`;
export const noAccess = (what) => `<span class="mx-state mx-noacc">No access: ${esc(what)}</span>`;

/** cols: [{ key, label, num?, fmt? }] — a column absent from every row is not rendered at all (it was cut in read()). */
export function table(cols, rows, { total, flag, onRow } = {}) {
  const present = cols.filter((c) => c.always || rows.some((r) => c.key in r) || (total && c.key in total));
  const cell = (c, r) => { const v = r[c.key]; const out = c.fmt ? c.fmt(v, r) : esc(v ?? '—'); return `<td class="${c.num ? 'mx-num' : ''}">${out}</td>`; };
  const tr = (r, cls = '') => { const route = onRow && !cls.includes('mx-total') ? onRow(r) : null;
    return `<tr class="${cls}" ${route ? `data-row="${esc(route)}" style="cursor:pointer"` : ''}>${present.map((c) => cell(c, r)).join('')}</tr>`; };
  return `<div class="mx-scroll"><table class="mx-table"><thead><tr>${present.map((c) => `<th class="${c.num ? 'mx-num' : ''}">${esc(c.label)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r) => tr(r, flag && flag(r) ? 'mx-flag' : '')).join('')}${total ? tr(total, 'mx-total') : ''}</tbody></table></div>`;
}
export const eur = (v) => (v == null ? '<span class="mx-state">no data</span>' : fmt.eur(v));
export const eurNet = (v) => (v == null ? '<span class="mx-state">no data</span>' : `${fmt.eur(v)} <span class="mx-muted">excl. VAT</span>`);

/** Deep Dive contract: carried context, source, snapshot time, reconciliation status, crumbs + Back, three tabs on every level. */
export function deepDive({ role, title, question, path, levels, source, recon, filters = {}, sources, calc, history, body }) {
  const crumbs = levels.map((l, i) => (i < levels.length - 1 ? `<a href="#${l.route}">${esc(l.label)}</a>` : `<b>${esc(l.label)}</b>`)).join('<span>→</span>');
  const ctx = [`Company <b>Maison Solaris</b>`, `Season <b>${AS_OF.season}</b>`, `Period <b>${AS_OF.period}</b>`, `As of <b>${AS_OF.week}</b>`,
    ...Object.entries(filters).map(([k, v]) => `${esc(k)} <b>${esc(v)}</b>`), `Source <b>${esc(source)}</b>`, `Snapshot <b>${AS_OF.snapshot.slice(0, 16).replace('T', ' ')}</b>`,
    `Reconciliation <b>${esc(recon)}</b>`].map((x) => `<span class="mx-chip">${x}</span>`).join('');
  return `<div class="mx-crumbs"><a href="javascript:history.back()">← Back</a>${crumbs}</div>
    <div class="mx-eyebrow">Deep Dive · path to evidence</div><h1 class="mx-h1">${esc(title)}</h1><p class="mx-q">${esc(question)}</p><div class="mx-ctx" style="margin-bottom:14px">${ctx}</div>
    <div class="mx-tabs" role="tablist" data-dd-tabs><button role="tab" aria-selected="true" data-tab="calc">Calculation</button><button role="tab" aria-selected="false" data-tab="src">Sources</button><button role="tab" aria-selected="false" data-tab="hist">History</button></div>
    <div data-pane="calc">${body}${calc ? `<p class="mx-muted">${calc}</p>` : ''}</div>
    <div data-pane="src" hidden>${sources}</div><div data-pane="hist" hidden>${history}</div>`;
}
export function bindTabs(root) {
  root.querySelectorAll('[data-dd-tabs] button').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('[data-dd-tabs] button').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    root.querySelectorAll('[data-pane]').forEach((p) => { p.hidden = p.dataset.pane !== b.dataset.tab; });
  }));
}
export function bindRows(root) { root.querySelectorAll('tr[data-row]').forEach((tr) => tr.addEventListener('click', () => { if (tr.dataset.row) location.hash = tr.dataset.row; })); }

/** Ask ORVUM answer: always the six blocks, or a refusal, or "not enough confirmed data". */
export function askAnswer(a) {
  if (a.denied) return `<div class="mx-card mx-ask">${noAccess(a.text.replace(/^(No access|Нет прав):\s*/, ''))}</div>`;
  if (a.insufficient) return `<div class="mx-card mx-ask"><span class="mx-state">${esc(a.text)}</span></div>`;
  const b = a.blocks;
  return `<dl class="mx-card mx-ask"><dt>1 · What happened (fact)</dt><dd>${esc(b.fact)}</dd><dt>2 · Why (cause)</dt><dd>${esc(b.why)}</dd>
    <dt>3 · Options with assumptions</dt><dd><ul>${b.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ul></dd>
    <dt>4 · Evidence</dt><dd>${b.evidence.map((e) => `<a href="#${esc(e)}">${esc(e)}</a>`).join(' · ')}</dd>
    <dt>5 · Who decides</dt><dd>${esc(b.decides)}</dd><dt>6 · Check criterion and date</dt><dd>${esc(b.check)}</dd></dl>`;
}
/** Buttons without the right are not rendered at all. */
export const ifCan = (role, right, html) => (can(role, right) ? html : '');
export const statusLabel = { idea: 'Idea', draft: 'Ready draft', approval: 'Approval', approved: 'Approved', verified: 'Verified result' };
