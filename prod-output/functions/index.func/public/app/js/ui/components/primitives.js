/**
 * Primitive components: buttons, badges, maturity labels, notes and states, facts, sections, page headers, tabs,
 * segmented controls, form fields. Pure render functions; behaviour is attached by delegated `data-act` handlers.
 */
import { act, cx, empty, html, join, trusted,           } from '../html.js';

                                                                         
                                                                        
export const MATURITY_LABEL                                     = { working: 'Working demo', simulation: 'Simulation', preview: 'Preview only', blocked: 'Not available' };

                                                                                      
                              
                                                                                                                                                  
                                                                                                                                                          
                                                                                                                     
 
export function Button(p             )       {
  const cls = cx('btn', p.variant && p.variant !== 'default' && p.variant, p.size && p.size !== 'md' && p.size);
  return html`<button type="${p.type ?? 'button'}" class="${cls}" ${p.action ? act(p.action, p.data) : empty} ${p.go ? html`data-go="${p.go.route}" ${p.go.param ? html`data-param="${p.go.param}"` : empty}` : empty} ${p.open ? html`data-open="${p.open}"` : empty} ${p.disabled ? html`disabled aria-disabled="true"` : empty} ${p.ariaLabel ? html`aria-label="${p.ariaLabel}"` : empty} ${p.title ? html`title="${p.title}"` : empty}>${p.icon ?? empty}${p.label}</button>`;
}
export const Badge = (label        , tone       = 'neutral')       => html`<span class="${cx('badge', tone !== 'neutral' && tone)}">${label}</span>`;
export const MaturityBadge = (m          )       => html`<span class="${'mat mat-' + m}">${MATURITY_LABEL[m]}</span>`;

                                                                                                                                                          
const NOTE_TITLE                                     = { info: '', warn: 'Check', error: 'Something failed', empty: 'Nothing here yet', restricted: 'Not part of this role', loading: 'Loading', stale: 'Stale data', conflict: 'Conflict', insufficient: 'INSUFFICIENT EVIDENCE', 'no-action': 'NO ACTION RECOMMENDED', simulated: 'SIMULATED' };
/** One component for every universal state (#328 section P): empty, loading, stale, conflict, restricted, error … */
export function Note(kind          , body               , title         )       {
  const role = kind === 'error' ? 'alert' : kind === 'loading' ? 'status' : 'note';
  const t = title ?? NOTE_TITLE[kind];
  return html`<div class="${cx('note', 'note-' + kind)}" role="${role}" ${kind === 'loading' ? html`aria-busy="true"` : empty}>${t ? html`<b>${t}.</b> ` : empty}${body}</div>`;
}

export const Facts = (rows                                                                                 )       =>
  html`<dl class="facts">${(rows.filter(Boolean)                                                           ).filter((r) => r[1] !== null && r[1] !== undefined && r[1] !== '').map(([k, v]) => html`<dt>${k}</dt><dd>${v}</dd>`)}</dl>`;

export const Section = (title        , right                , body       )       =>
  html`<section class="sec-block"><div class="sec"><h2>${title}</h2>${right ? html`<span class="muted">${right}</span>` : empty}</div>${body ?? empty}</section>`;

                                                                                                  
                                                                                                                                                                                                                      
export function PageHeader(p                 )       {
  return html`<nav class="crumbs" aria-label="Breadcrumb">${(p.crumbs ?? []).map((c) => html`<button type="button" data-go="${c.route}" ${c.param ? html`data-param="${c.param}"` : empty}>${c.label}</button><span aria-hidden="true">›</span>`)}<span aria-current="page">${p.title}</span></nav>
  <div class="page-head"><div><h1>${p.title} ${p.maturity && p.maturity !== 'working' ? MaturityBadge(p.maturity) : empty}</h1>${p.subtitle ? html`<p>${p.subtitle}</p>` : empty}${p.sourceRef ? html`<details class="src-ref"><summary>References</summary><p class="mono muted">${p.sourceRef}</p></details>` : empty}</div><div class="toolbar">${p.actions ?? empty}</div></div>`;
}

                                                                                                                                                                                                          
/** Subdivision tabs (Overview · Records · Create · History · Proof · Settings …): only those relevant to a module. */
export function Tabs(p           )       {
  return html`<div class="tabs-row" role="tablist" aria-label="${p.id}">${p.tabs.map((t) => html`<button type="button" role="tab" id="${`tab-${p.id}-${t.key}`}" aria-selected="${t.key === p.active}" ${act(p.action ?? 'tab', { group: p.id, key: t.key })}>${t.label}${t.count !== undefined ? html` <span class="${t.count === 0 ? 'count zero' : 'count'}">${t.count}</span>` : empty}</button>`)}</div>`;
}
                                                                                                                                                                                                             
export const Seg = (p          )       => html`<div class="seg" role="group" aria-label="${p.label}">${p.options.map((o) => html`<button type="button" aria-pressed="${o.key === p.value}" ${act(p.action, { ...p.data, value: o.key })}>${o.label}</button>`)}</div>`;

// ── forms ────────────────────────────────────────────────────────────────────────────────────────────────
                                                                                                                                                                                                             
const fieldWrap = (p           , control      )       =>
  html`<div class="${cx('field', p.error && 'has-error')}"><label for="${p.id}">${p.label}${p.required ? html` <span class="req" aria-hidden="true">*</span>` : empty}</label>${control}${p.hint ? html`<span class="hint" id="${p.id + '-hint'}">${p.hint}</span>` : empty}${p.error ? html`<span class="err" role="alert" id="${p.id + '-err'}">${p.error}</span>` : empty}</div>`;
const described = (p           )       => (p.hint || p.error ? html`aria-describedby="${[p.hint ? p.id + '-hint' : '', p.error ? p.id + '-err' : ''].filter(Boolean).join(' ')}"` : empty);
                                                                                                                                                                                                                                                                                                                                                                                 
export const TextField = (p                )       => fieldWrap(p, html`<input class="inp" id="${p.id}" name="${p.id}" type="${p.type ?? 'text'}" value="${p.value ?? ''}" ${p.placeholder ? html`placeholder="${p.placeholder}"` : empty} ${p.min !== undefined ? html`min="${p.min}"` : empty} ${p.max !== undefined ? html`max="${p.max}"` : empty} ${p.step !== undefined ? html`step="${p.step}"` : empty} ${p.inputmode ? html`inputmode="${p.inputmode}"` : empty} ${p.autocomplete ? html`autocomplete="${p.autocomplete}"` : empty} ${p.required ? html`required aria-required="true"` : empty} ${p.disabled ? html`disabled` : empty} ${p.error ? html`aria-invalid="true"` : empty} ${p.bind ? html`data-bind="${p.bind}"` : empty} ${described(p)}>`);
                                                                                                                                                                                                                                   
export const SelectField = (p                  )       => fieldWrap(p, html`<select class="inp" id="${p.id}" name="${p.id}" ${p.required ? html`required aria-required="true"` : empty} ${p.disabled ? html`disabled` : empty} ${p.bind ? html`data-bind="${p.bind}"` : empty} ${described(p)}>${p.placeholder !== undefined ? html`<option value="">${p.placeholder}</option>` : empty}${p.options.map((o) => html`<option value="${o.value}" ${o.value === p.value ? html`selected` : empty} ${o.disabled ? html`disabled` : empty}>${o.label}</option>`)}</select>`);
                                                                                                                                   
export const TextArea = (p               )       => fieldWrap(p, html`<textarea class="inp" id="${p.id}" name="${p.id}" rows="${p.rows ?? 3}" ${p.placeholder ? html`placeholder="${p.placeholder}"` : empty} ${p.required ? html`required` : empty} ${p.bind ? html`data-bind="${p.bind}"` : empty} ${described(p)}>${p.value ?? ''}</textarea>`);
                                                                                                                                                              
export const Checkbox = (p               )       => html`<label class="check"><input type="checkbox" id="${p.id}" ${p.checked ? html`checked` : empty} ${p.disabled ? html`disabled` : empty} ${p.bind ? html`data-bind="${p.bind}"` : empty}> ${p.label}</label>`;
                                                                                                                                                           
export const FormSection = (p                  )       => html`<fieldset class="form-section"><legend>${p.title}</legend>${p.description ? html`<p class="muted">${p.description}</p>` : empty}<div class="${cx('grid', 'g' + (p.columns ?? 2))}">${p.fields}</div></fieldset>`;
export const Toolbar = (...items                 )       => html`<div class="toolbar">${items}</div>`;
export const Card = (body      , opts                                                                             = {})       =>
  html`<div class="${cx('card', opts.cls)}">${opts.title ? html`<div class="card-head"><h3>${opts.title}</h3>${opts.action ?? empty}</div>` : empty}${body}</div>`;
export const Grid = (cols               , items                 )       => html`<div class="${'grid g' + cols}">${items}</div>`;
export const Stepper = (steps                                                                                                                      )       =>
  html`<ol class="stepper" aria-label="Progress">${steps.map((s, i) => html`<li class="${'st-' + s.state}" ${s.state === 'current' ? html`aria-current="step"` : empty}><span class="n">${i + 1}</span><span>${s.label}</span></li>`)}</ol>`;
export const Icon = (name                    , size = 18)       => html`<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" class="ic" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
export const ICONS = {
  search: trusted('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
  bell: trusted('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
  sun: trusted('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  moon: trusted('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
  out: trusted('<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10"/>'),
  menu: trusted('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  mic: trusted('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'),
  filter: trusted('<path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/>'),
  close: trusted('<path d="M6 6l12 12M18 6L6 18"/>'),
  upload: trusted('<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>'),
  doc: trusted('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>'),
  image: trusted('<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5"/>'),
  chat: trusted('<path d="M4 5h16v11H9l-5 4z"/>'),
  task: trusted('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
  globe: trusted('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17"/>'),
  lock: trusted('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
  plus: trusted('<path d="M12 5v14M5 12h14"/>'),
  arrow: trusted('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  box: trusted('<path d="M12 3l8.5 4.5v9L12 21l-8.5-4.5v-9z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/>'),
  user: trusted('<circle cx="12" cy="8.5" r="3.2"/><path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/>'),
  bag: trusted('<path d="M5.5 8h13l-1 12.5h-11z"/><path d="M9 8a3 3 0 0 1 6 0"/>'),
  chart: trusted('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  coin: trusted('<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.5c-.6-1-1.5-1.5-2.7-1.5-1.6 0-2.8.9-2.8 2.2 0 3 5.8 1.6 5.8 4.4 0 1.3-1.3 2.4-3 2.4-1.3 0-2.4-.6-3-1.6M12 6v2M12 16.5v1.5"/>'),
  truck: trusted('<path d="M3 6h11v10H3zM14 9h4l3 3.5V16h-7"/><circle cx="7" cy="17.5" r="1.7"/><circle cx="17.5" cy="17.5" r="1.7"/>'),
  gear: trusted('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'),
  spark: trusted('<path d="M12 2.5l2.1 7.4 7.4 2.1-7.4 2.1-2.1 7.4-2.1-7.4-7.4-2.1 7.4-2.1z"/>'),
  home: trusted('<path d="M4 11l8-6.5L20 11"/><path d="M6 9.5V20h12V9.5"/>'),
  tag: trusted('<path d="M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z"/><circle cx="8" cy="8.5" r="1.4"/>'),
  cart: trusted('<path d="M3 4h2.5l2 11h10.5l2-8H6.5"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>'),
  users: trusted('<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0"/><path d="M15.5 5.6a3 3 0 0 1 0 5.8M17.5 14.5a5 5 0 0 1 3 5"/>'),
  shield: trusted('<path d="M12 3.5l7 3v5.2c0 4.3-3 7.6-7 8.8-4-1.2-7-4.5-7-8.8V6.5z"/>'),
  layers: trusted('<path d="M12 4l8.5 4.5L12 13 3.5 8.5z"/><path d="M3.5 12.5L12 17l8.5-4.5"/><path d="M3.5 16.5L12 21l8.5-4.5"/>'),
  link: trusted('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
}         ;
export { join };
