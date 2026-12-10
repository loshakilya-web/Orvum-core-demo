/**
 * Ops module components (owner/executive, finance, people, reporting): the quality-gate verdict, the scope banner
 * that says when a figure is company-level or store-only, typed form fields for command forms, and a compact
 * two-column money list. Pure render functions over already-computed values; no data access, no business rules.
 */
import { cx, empty, html,           } from '../html.js';
import { ProductImage,               } from './commerce.js';
                                              
import { Badge, Icon, Note,                                      } from './primitives.js';

/** A quality-gate verdict (SURFACE, NO_ACTION_RECOMMENDED, INSUFFICIENT_EVIDENCE …); unknown values render as given. */
                                
const VERDICT                                                     = {
  SURFACE: ['Recommended', 'accent', 'info'], NO_ACTION_RECOMMENDED: ['No action recommended', 'neutral', 'no-action'], INSUFFICIENT_EVIDENCE: ['Insufficient evidence', 'warn', 'insufficient'],
  CONFLICTING_EVIDENCE: ['Conflicting evidence', 'warn', 'conflict'], EXPIRED: ['Expired', 'neutral', 'stale'], SUPPRESSED_DUPLICATE: ['Already standing', 'neutral', 'info'], REJECTED: ['Rejected by the quality gate', 'bad', 'error'],
};
/** The badge for a quality-gate verdict, in plain words. */
export const OpsVerdictBadge = (state            )       => { const v = VERDICT[state] ?? [state, 'neutral'        , 'info'            ]; return Badge(v[0], v[1]); };
/** A verdict that is not advice, said plainly (NO ACTION RECOMMENDED, INSUFFICIENT EVIDENCE …). */
export const OpsVerdictNote = (state            , detail        )       => { const v = VERDICT[state]; return Note(v?.[2] ?? 'info', detail, state === 'SURFACE' ? '' : undefined); };
/** Says which population a figure covers when it differs from the global filter (company-level, store-only …). */
export const OpsScopeBanner = (text        , tone                        = 'info')       => html`<p class="${cx('ops-scope', tone === 'restricted' && 'restricted')}" role="note"><span class="mono">SCOPE</span> ${text}</p>`;

                                                                                                                                                                                                                                                                                                                             
/** A command-form field whose value reaches the command typed (number / date), never as free text. */
export const OpsField = (p               )       => html`<div class="field"><label for="${p.id}">${p.label}${p.required ? html` <span class="req" aria-hidden="true">*</span>` : empty}</label><input class="inp" id="${p.id}" name="${p.name}" type="${p.type}" ${p.type !== 'text' ? html`data-type="${p.type}"` : empty} value="${p.value ?? ''}" ${p.min !== undefined ? html`min="${p.min}"` : empty} ${p.max !== undefined ? html`max="${p.max}"` : empty} ${p.step !== undefined ? html`step="${p.step}"` : empty} ${p.required ? html`required aria-required="true"` : empty} ${p.hint ? html`aria-describedby="${p.id + '-hint'}"` : empty}>${p.hint ? html`<span class="hint" id="${p.id + '-hint'}">${p.hint}</span>` : empty}</div>`;
                                                                                                                                                                                                                
export const OpsSelect = (p                )       => html`<div class="field"><label for="${p.id}">${p.label}</label><select class="inp" id="${p.id}" name="${p.name}">${p.options.map((o) => html`<option value="${o.value}" ${o.value === p.value ? html`selected` : empty}>${o.label}</option>`)}</select></div>`;

                                                                                                                                                                           
/** Label → amount lines (cash composition, VAT working, invoice match). Rows with `open` open their Deep Dive. */
export const OpsMoneyList = (rows                        , label        )       => html`<ul class="ops-money" aria-label="${label}">${rows.map((r) => html`<li ${r.open ? html`data-open="${r.open}" tabindex="0" class="click"` : empty}><span>${r.strong ? html`<b>${r.label}</b>` : r.label}</span><span class="${cx('n', r.tone)}">${r.strong ? html`<b>${r.value}</b>` : r.value}</span></li>`)}</ul>`;

// ── Owner Home (canon p03): greeting header, KPI tile with a target bar, decision list, image panel ──────────────
                                                                                                                                                                                           
/** Page head with an eyebrow line (canon p03 "OWNER HOME · ALL STORES") in the page's own sans family. */
export const OpsHead = (p              )       => html`<div class="page-head ops-head"><div><p class="ops-eyebrow">${p.eyebrow}</p><h1>${p.title} ${p.badge ?? empty}</h1>${p.subtitle ? html`<p>${p.subtitle}</p>` : empty}${p.sourceRef ? html`<details class="src-ref ops-src"><summary>References</summary><p class="mono muted">${p.sourceRef}</p></details>` : empty}${p.actions ? html`<div class="ops-pills">${p.actions}</div>` : empty}</div></div>`;

                                                                                                              
/**
 * A KPI tile with its target line and bar (canon p03 Gross margin and Full-price sell-through). Same anatomy, states and
 * Deep Dive key as KpiTile. The bar is drawn only for a value that exists; a missing target shows no bar.
 */
export function OpsTargetTile(t              , target                   = null)       {
  const v = t.state === 'restricted' ? 'Not in this role' : t.state === 'missing' ? 'Not available' : t.formatted ?? '—';
  const label = `${t.name}: ${t.state === 'ok' ? v : t.state === 'restricted' ? 'restricted' : 'not available'}${t.delta ? `, ${t.delta} ${t.comparison ?? ''}` : ''}${target && t.state === 'ok' ? `, ${target.label}` : ''}. Open details.`;
  const w = target && target.fraction !== null ? Math.max(0, Math.min(100, target.fraction * 100)).toFixed(1) : null;
  const inner = html`
    <span class="n"><span>${t.name}</span>${t.badge ?? empty}</span><span class="v">${v}</span>
    ${t.delta ? html`<span class="${cx('d', t.deltaGood === true && 'up', t.deltaGood === false && 'down')}">${t.delta} <span class="muted">${t.comparison ?? ''}</span></span>` : html`<span class="c">${t.state === 'ok' ? t.caption ?? t.comparison ?? '' : t.reason ?? ''}</span>`}
    ${target && t.state === 'ok' ? html`<span class="ops-target">${target.text}</span>${w !== null ? html`<span class="bar ops-bar" role="img" aria-label="${target.label}"><i class="o" style="${`width:${w}%`}"></i></span>` : empty}` : empty}
    ${t.period ? html`<span class="s">${t.period}</span>` : empty}`;
  // a tile with nothing to open is not a button (a control that does nothing misleads)
  return t.openKey ? html`<button type="button" class="${cx('kpi', 'ops-kpi', t.state !== 'ok' && t.state, t.alert && 'alert')}" data-open="${t.openKey}" data-k="${t.openKey}" aria-label="${label}">${inner}</button>` : html`<div class="${cx('kpi', 'ops-kpi', t.state !== 'ok' && t.state, t.alert && 'alert')}" role="group" aria-label="${label}">${inner}</div>`;
}
/** Four tiles in one row on a wide screen (canon p03), two on a tablet, one on a phone. */
export const OpsKpiRow = (tiles                 , label        )       => html`<div class="kpis ops-kpis4" role="group" aria-label="${label}">${tiles}</div>`;

/** A figure in a table cell that opens its own Deep Dive (every number opens its proof). */
export const OpsCellLink = (text        , open               , tone                          )       => (open ? html`<button type="button" class="${cx('ops-cell', tone)}" data-open="${open}">${text}</button>` : html`<span class="${cx(tone)}">${text}</span>`);
/** A status dot with its meaning spelled out for assistive technology. */
export const OpsDot = (tone                           , label        )       => html`<span class="${cx('ops-dot', tone)}" role="img" aria-label="${label}" title="${label}"></span>`;

                                                                                                                                                                    
/** The first decisions of the day as cards that open their dossier (canon p03 "Top decisions today"). Opening never approves. */
export const OpsDecisionList = (items                            , label        )       => html`<ul class="ops-dec" aria-label="${label}">${items.map((d) => html`<li><button type="button" class="ops-dec-item" data-open="${d.open}"><span class="ops-dec-ic">${Icon(d.icon, 16)}</span><span class="ops-dec-b"><b>${d.title}</b><span class="ops-dec-sub">${d.sub}</span><span class="ops-dec-st">${d.status}</span></span></button></li>`)}</ul>`;
/** A count beside a card title (canon p03). */
export const OpsCount = (n        , label        )       => html`<span class="ops-count" aria-label="${label}">${n}</span>`;

                                                                                                                                                                      
/** The product behind the top decision (canon p03 image panel). Synthetic illustrations carry their own tag. */
export const OpsImagePanel = (p                    )       => html`<figure class="card ops-figure">${p.open ? html`<button type="button" class="ops-figure-img" data-open="${p.open}" aria-label="${`Open ${p.label}`}">${ProductImage(p.media, p.label, '4 / 5')}</button>` : ProductImage(p.media, p.label, '4 / 5')}<figcaption><b>${p.title}</b><span class="muted small">${p.note}</span></figcaption></figure>`;
