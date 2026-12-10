/**
 * Data presentation: KPI tiles and grids, tables, sparklines, bar lists, activity trails and the decision gate.
 * Props are plain, already-computed values. A restricted value is never passed in at all, only its reason.
 */
import { act, cx, empty, html,           } from '../html.js';
import { Note } from './primitives.js';

                               
                                                                                              
                                                                                                                          
                                                                                                          
                                                                                     
                                                   
 
export function KpiTile(p              )       {
  const v = p.state === 'restricted' ? 'Not in this role' : p.state === 'missing' ? 'Not available' : p.formatted ?? '—';
  const label = `${p.name}: ${p.state === 'ok' ? v : p.state === 'restricted' ? 'restricted' : 'not available'}${p.delta ? `, ${p.delta} ${p.comparison ?? ''}` : ''}. Open details.`;
  const inner = html`
    <span class="n"><span>${p.name}</span>${p.badge ?? empty}</span><span class="v">${v}</span>
    ${p.delta ? html`<span class="${cx('d', p.deltaGood === true && 'up', p.deltaGood === false && 'down')}">${p.delta} <span class="muted">${p.comparison ?? ''}</span></span>` : html`<span class="c">${p.state === 'ok' ? p.caption ?? p.comparison ?? '' : p.reason ?? ''}</span>`}
    ${p.period ? html`<span class="s">${p.period}</span>` : empty}`;
  // a tile with nothing to open is not a button (a control that does nothing misleads)
  return p.openKey ? html`<button type="button" class="${cx('kpi', p.state !== 'ok' && p.state, p.alert && 'alert')}" data-open="${p.openKey}" data-k="${p.openKey}" aria-label="${label}">${inner}</button>` : html`<div class="${cx('kpi', p.state !== 'ok' && p.state, p.alert && 'alert')}" role="group" aria-label="${label}">${inner}</div>`;
}
export const KpiGrid = (tiles                         , opts                                                          = {})       =>
  html`<div class="${cx('kpis', opts.animate && 'animate')}" role="group" aria-label="${opts.label ?? 'Key figures'}">${tiles.map(KpiTile)}</div>`;

                            
                                                                                                         
                                                                                                                         
 
                                    
                                                                                                                     
                                                                                                                        
                                                                                                                                                         
                                                                                                     
 
/** A plain cell value. A document number (INV-SK-2291, PO-2026-0012) and a short value with figures in it (a date, a week,
 *  an amount: "W46 · 09 Nov 2026", "03 Nov 2026") stay on one line instead of breaking between their parts. */
const DOC_NO = /^[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+$/;
const SHORT_FIGURE = /^(?=.*\d).{1,24}$/;
function plainCell(v                                    )                { const s = v === null || v === undefined ? '' : String(v); return DOC_NO.test(s) || SHORT_FIGURE.test(s) ? html`<span class="nw">${s}</span>` : s; }
/** Accessible data grid with sort headers, row drill-down and universal states. */
export function DataTable   (p                   )       {
  if (p.state === 'loading') return Note('loading', 'Loading the latest records…');
  if (p.state === 'error') return Note('error', p.error ?? 'This table could not be loaded. The rest of the screen still works.');
  if (!p.rows.length) return Note('empty', p.empty ?? 'Nothing here yet.', '');
  let rows = p.rows;
  if (p.sort) { const c = p.columns.find((x) => x.key === p.sort?.key); if (c?.value) { const f = c.value; const d = p.sort.dir === 'asc' ? 1 : -1; rows = [...rows].sort((a, b) => { const x = f(a), y = f(b); return (x === y ? 0 : x === null || x === undefined ? 1 : y === null || y === undefined ? -1 : x > y ? 1 : -1) * d; }); } }
  const shown = p.limit ? rows.slice(0, p.limit) : rows;
  const th = (c           ) => { const s = p.sort?.key === c.key ? p.sort.dir : null; return html`<th scope="col" class="${cx(c.numeric && 'n')}" ${s ? html`aria-sort="${s === 'asc' ? 'ascending' : 'descending'}"` : empty} ${c.width ? html`style="width:${c.width}"` : empty}>${c.sortable && c.value ? html`<button type="button" class="th-sort" ${act('table.sort', { table: p.id, key: c.key, dir: s === 'asc' ? 'desc' : 'asc' })}>${c.header}<span aria-hidden="true">${s === 'asc' ? ' ↑' : s === 'desc' ? ' ↓' : ''}</span></button>` : c.header}</th>`; };
  const tr = (r   ) => { const o = p.rowOpen?.(r) ?? null; return html`<tr class="${cx(o && 'click', p.selected?.(r) && 'sel')}" ${o ? html`data-open="${o}" tabindex="0" data-k="${o}"` : empty}>${p.columns.map((c) => html`<td class="${cx(c.numeric && 'n')}">${c.cell ? c.cell(r) : plainCell(c.value?.(r))}</td>`)}</tr>`; };
  return html`<div class="${cx('tbl-wrap', p.dense && 'dense')}" id="${'tbl-' + p.id}"><table class="tbl"><caption class="sr">${p.caption}</caption><thead><tr>${p.columns.map(th)}</tr></thead><tbody>${shown.map(tr)}</tbody>${p.footer ? html`<tfoot>${p.footer}</tfoot>` : empty}</table>${p.limit && rows.length > p.limit ? html`<p class="muted tbl-more">${shown.length} of ${rows.length} shown</p>` : empty}</div>`;
}

                                                                                                                                                                                                         
/** Trend line (this period vs comparison, dashed). Scales to its container; height fixed. */
export function Sparkline(p                )       {
  const w = p.width ?? 320, h = p.height ?? 56; const all = [...p.values, ...(p.compare ?? [])].filter((x)              => x !== null && Number.isFinite(x));
  if (all.length < 2) return Note('insufficient', 'Not enough points for a trend.', '');
  const mn = Math.min(...all), mx = Math.max(...all); const n = Math.max(p.values.length, p.compare?.length ?? 0);
  const sx = (i        ) => (i / Math.max(1, n - 1)) * (w - 4) + 2; const sy = (x        ) => h - 3 - ((x - mn) / (mx - mn || 1)) * (h - 6);
  const path = (vs                            ) => vs.map((x, i) => (x === null ? '' : `${i && vs[i - 1] !== null ? 'L' : 'M'}${sx(i).toFixed(1)},${sy(x).toFixed(1)}`)).join(' ');
  return html`<svg class="spark" viewBox="${`0 0 ${w} ${h}`}" preserveAspectRatio="none" role="img" aria-label="${p.label}" style="${`width:100%;max-width:${w}px;height:${h}px`}"><path d="${path(p.values)}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>${p.compare ? html`<path d="${path(p.compare)}" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-dasharray="3 3" stroke-width="1.2"/>` : empty}</svg>`;
}
                                                                                                                                                                 
export const BarList = (items                        , label        )       => {
  const mx = Math.max(1e-9, ...items.map((i) => Math.abs(i.value)));
  return html`<ul class="barlist" aria-label="${label}">${items.map((i) => html`<li ${i.open ? html`data-open="${i.open}" tabindex="0" class="click"` : empty}><span class="bl-l">${i.label}</span><span class="bl-b"><i class="${cx(i.highlight && 'o', i.value < 0 && 'neg')}" style="${`width:${((Math.abs(i.value) / mx) * 100).toFixed(1)}%`}"></i></span><span class="bl-v">${i.formatted}</span></li>`)}</ul>`;
};
export const Meter = (fraction               , opts                                                      )       =>
  html`<div class="bar" role="img" aria-label="${opts.label}"><i class="${cx(opts.alert && 'o')}" style="${`width:${Math.max(0, Math.min(100, (fraction ?? 0) * 100)).toFixed(1)}%`}"></i></div>`;

                                                                                                                                                               
export const Trail = (items                      )       =>
  html`<ol class="trail">${items.map((x, i) => html`<li class="${cx(i === items.length - 1 && 'o', x.tone)}"><span></span><div><b>${x.what}</b><div class="muted small">${x.at}${x.who ? ` · ${x.who}` : ''}${x.note ? ` · ${x.note}` : ''}</div></div></li>`)}</ol>`;

                                                                                                                                                                                                                                                                                                          
/** The five-question gate every material recommendation must answer (Intelligence Quality Law). */
export function PreparedDecision(p           )       {
  const rows                                                            = [['Why this', p.why], ['Why now', p.now], ['Why here', p.here], ['Based on', p.basedOn], ['If nothing is done', p.ifNothing], ['Who approves', p.approver]];
  return html`<div class="card prepared"><p class="mono accent">${/^prepared$/i.test(p.state) ? 'ORVUM PREPARED' : `ORVUM PREPARED · ${p.state}`}</p><h3>${p.title}</h3><dl class="gate">${rows.filter((r) => r[1]).map(([k, v]) => html`<dt>${k}</dt><dd>${v ?? ''}</dd>`)}</dl>${p.actions ? html`<div class="toolbar">${p.actions}</div>` : empty}</div>`;
}
