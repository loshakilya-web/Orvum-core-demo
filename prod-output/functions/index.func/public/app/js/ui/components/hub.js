/**
 * The Intelligence Core hub: module cards around the globe, the context switch, top attention (at most three) and the
 * KPI context window. The globe itself is a separate stage (see `stage.ts`); the hub never carries business logic.
 */
import { act, cx, empty, html,           } from '../html.js';
import { KpiGrid,                   } from './data.js';
import { Icon, MATURITY_LABEL,               } from './primitives.js';
                                             

                                                                                                                                                                                                                                                              
export const ModuleCard = (p                 )       =>
  html`<button type="button" class="${cx('mcard', p.selected && 'on')}" ${act('hub.card', { id: p.id })} data-k="${'hub-' + p.id}" aria-expanded="${p.selected}" aria-label="${`${p.label}: ${p.value} ${p.valueCaption}. ${MATURITY_LABEL[p.maturity]}. Open its context window.`}"><span class="ic">${Icon(p.icon, 22)}</span><span><b>${p.label}</b><small>${p.subtitle}</small></span><span class="kv"><b>${p.value}</b><small>${p.valueCaption}</small></span></button>`;

                                                                                                                             
                                                                                                                                                                                                                                                                                                                                                          
export const Hub = (p          )       => html`<section class="hub" aria-label="ORVUM Intelligence Core"><div class="col l" aria-label="Modules">${p.left.map(ModuleCard)}</div>
  <div class="centre"><div class="greet"><p class="mono accent">${p.kicker}</p><h1>${p.greeting}</h1><p>${p.lead}</p><div class="ctx" role="group" aria-label="Context">${p.contexts.map((c) => html`<button type="button" class="chip" aria-pressed="${c.key === p.context}" ${act('hub.context', { context: c.key })}>${c.label}</button>`)}</div></div><div aria-hidden="true"></div><div>${p.centre}<p class="hub-note">${p.footnote}</p></div></div>
  <div class="col r" aria-label="Modules">${p.right.map(ModuleCard)}</div></section>`;
/** Top attention: at most three role-relevant material items; the rest stay one click away in the full Attention list. */
export const AttentionList = (items                          , more        , emptyText        , moreRoute = 'notifications')       =>
  html`<div class="attn" aria-label="Top attention (at most three)">${items.length ? items.map((s) => html`<button type="button" data-open="${s.open}"><span class="dot"></span><span><b>${s.title}</b><br><small>${s.basis}</small></span><span aria-hidden="true">›</span></button>`) : html`<p class="hub-note">${emptyText}</p>`}${more ? html`<button type="button" data-go="${moreRoute}" data-param="attention"><span></span><span>${more} more in Attention</span><span aria-hidden="true">›</span></button>` : empty}</div>`;
                                                                                                                                                                                                                                       
export const ContextWindow = (p                    )       => html`<aside class="window" role="region" aria-label="${p.title + ' context window'}"><div class="win-head"><div><p class="mono accent">${p.kicker}</p><h2 tabindex="-1">${p.title}</h2><p class="win-desc">${p.description}</p></div><button type="button" class="btn sm ghost" ${act('hub.close')} aria-label="Close the context window">${Icon('close', 16)}</button></div>
  ${p.kpis ? KpiGrid(p.kpis, { animate: true, label: p.title }) : p.note ?? empty}<div class="toolbar"><button type="button" class="btn primary" data-go="${p.route}">Open ${p.title}</button><button type="button" class="btn ghost" ${act('ask.about', { q: `What matters in ${p.title.toLowerCase()} today?` })}>Ask ORVUM</button></div><p class="hub-note">Select any number for its Deep Dive: breakdown, history and proof.</p></aside>`;
