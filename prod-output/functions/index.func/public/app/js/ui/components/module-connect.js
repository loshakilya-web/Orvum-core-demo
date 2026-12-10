/**
 * Connect (migration) components: the "every row accounted for" census (canon p61), source cards (canon p60), the
 * evidence legend and a value/field comparison table. Pure render functions over already-computed values: no data
 * access and no business rules (dispositions are decided by the adapter, not here).
 */
import { act, cx, empty, html,           } from '../html.js';
import { Badge,           } from './primitives.js';

                                                                                                                                                   
                                                                                                                                                                                                                                 
/** Every record accounted for: one tile per disposition, the arithmetic shown, and the honest claim. */
export function DispositionCensus(p             )       {
  const sum = p.items.reduce((a, i) => a + i.count, 0);
  const tile = (i            )       => html`<${p.filterKey ? 'button' : 'div'} ${p.filterKey ? html`type="button" ${act('ui', { key: p.filterKey, value: i.key })} aria-pressed="${p.active === i.key}"` : empty} class="${cx('kpi static census-tile', 'tone-' + i.tone, p.active === i.key && 'on')}"><span class="n">${i.label}</span><span class="v">${i.count}</span><span class="c">${i.caption}</span></${p.filterKey ? 'button' : 'div'}>`;
  return html`<section class="card census" aria-label="${p.title}"><div class="card-head"><h3>${p.title} · ${sum} of ${p.total}</h3>${p.meta ? html`<span class="mono muted small">${p.meta}</span>` : empty}</div>
    <div class="kpis census-tiles">${p.items.map(tile)}</div>
    <p class="mono muted small census-eq">${p.items.map((i) => String(i.count)).join(' + ')} = ${sum}${sum === p.total ? '' : ` (expected ${p.total})`}</p>
    <p class="census-claim">${p.statement}</p></section>`;
}

                                                                                                                                                                                                                                            
export const SourceCard = (p                 )       => html`<div class="${cx('card src-card', p.open && 'click')}" ${p.open ? html`data-open="${p.open}" tabindex="0" role="button" aria-label="${`${p.name}: open details`}"` : empty}>
  <div class="src-main"><h3>${p.name}</h3><p class="src-chips">${p.chips.map((c) => Badge(c.label, c.tone))}</p><p class="muted small">${p.freshness}</p></div>
  <div class="src-unlocks"><p class="mono tiny muted">UNLOCKS</p><p class="small">${p.unlocks}</p>${p.action ?? empty}</div></div>`;

/** How every screen labels its data (canon p60). */
export const EvidenceLegend = ()       => html`<dl class="legend-list">${([['Internally reported', 'neutral', 'From one source, not yet checked against another.'], ['Reconciled', 'ok', 'Two sources agree, for example invoice, order and receipt.'], ['Partial', 'warn', 'Some of the data is missing; the screen says which part.'], ['Conflict', 'bad', 'Sources disagree; a named person decides. ORVUM does not choose.'], ['Stale', 'warn', 'Older than its freshness limit; agents stop preparing money or stock actions from it.']]         ).map(([l, t, d]) => html`<dt>${Badge(l, t)}</dt><dd>${d}</dd>`)}</dl>`;

                                                                                                                                                                                                                                       
/** File drop whose input carries extra data attributes (sent with every file, e.g. the import job it belongs to). */
export const CxFileDrop = (p                 )       => html`<label class="filedrop" for="${p.id}" data-drop="${p.action}"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" class="ic" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg><b>${p.label}</b><span class="muted small">${p.hint}</span><input id="${p.id}" type="file" accept="${p.accept}" ${p.multiple ? html`multiple` : empty} data-file="${p.action}" ${Object.entries(p.data).map(([k, v]) => html` data-${k.replace(/[^a-z0-9-]/g, '')}="${v}"`)}></label>`;

                                                                                                                                                                                 
/** Field-by-field: what the source file says, what ORVUM would record, and whether it was corrected in ORVUM. */
export const SourceCompare = (rows                       )       => rows.length ? html`<div class="tbl-wrap"><table class="tbl compare"><caption class="sr">Source values and ORVUM values</caption><thead><tr><th scope="col">Field</th><th scope="col">Source file</th><th scope="col">ORVUM</th></tr></thead><tbody>${rows.map((r) => html`<tr class="${cx(r.edited && 'edited')}"><th scope="row">${r.field}</th><td class="mono small">${r.source === '' ? html`<span class="muted">empty</span>` : r.source}</td><td>${r.value === '' ? html`<span class="muted">empty (not zero)</span>` : r.value}${r.edited ? html` ${Badge('corrected in ORVUM', 'warn')}` : empty}${r.note ? html`<br><span class="muted small">${r.note}</span>` : empty}${r.editor ?? empty}</td></tr>`)}</tbody></table></div>` : html`<p class="muted">No mapped values.</p>`;
