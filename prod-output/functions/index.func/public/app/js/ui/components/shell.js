/**
 * Application shell: top bar with the Intelligence Core presence, founder role preview, global filter summary,
 * navigation rail, the right-side Deep Dive panel, dialogs, toasts and the Ask ORVUM bar.
 */
import { act, cx, empty, html, trusted,           } from '../html.js';
import { Icon, MaturityBadge,                           } from './primitives.js';

/** Canonical horizontal lockup (docs/brand/assets/orvum-logo/orvum-lockup-horizontal*.svg), paths unchanged. */
export const Lockup = (dark         )       => trusted(`<svg viewBox="0 0 483.83 80" role="img" aria-label="ORVUM"><g transform="translate(12,10.0) scale(0.2097902097902098)"><g transform="translate(-37,-30)"><path d="M 328 88 L 341 179 L 367 195 L 379 200 L 550 314 L 478 236 L 421 177 L 336 94 Z M 258 87 L 149 194 L 37 314 L 209 199 L 221 194 L 246 178 Z" fill="${dark ? '#FFFFFF' : '#0E0F10'}" fill-rule="evenodd"/><path d="M 287 30 L 287 315 L 299 315 L 299 30 Z" fill="#FC5609" fill-rule="evenodd"/></g></g><g class="word" transform="translate(149.83216783216784,17.0) scale(0.35384615384615387)"><g fill="${dark ? '#FFFFFF' : '#0E0F10'}" fill-rule="evenodd"><path d="M72 0 C29 0 2 25 2 65 C2 105 29 130 72 130 C115 130 142 105 142 65 C142 25 115 0 72 0 Z M72 8 C107 8 128 30 128 65 C128 100 107 122 72 122 C37 122 16 100 16 65 C16 30 37 8 72 8 Z"/><path d="M205 0 H220 V130 H205 Z M220 0 H281 C310 0 327 13 327 36 C327 57 312 69 288 72 L333 130 H316 L271 73 H220 V62 H279 C298 62 312 53 312 37 C312 21 299 11 280 11 H220 Z"/><path d="M395 0 H412 L462 109 L513 0 H522 L468 130 H456 Z"/><path d="M592 0 H607 V80 C607 108 621 121 649 121 C676 121 690 108 690 80 V0 H699 V81 C699 115 682 130 649 130 C612 130 592 114 592 81 Z"/><path d="M770 130 V0 H785 L841 91 L897 0 H910 V130 H895 V24 L847 104 H835 L785 24 V130 Z"/></g></g></svg>`);

                                                                                                                           
export const CORE_STATE_LABEL                                      = { quiet: 'available', attentive: 'attentive', listening: 'listening', thinking: 'thinking', responding: 'responding', alert: 'needs attention', celebration: 'a moment', calm: 'back to calm' };
/** The Intelligence Core presence in the top bar: the same states the globe carries. */
export const CorePresence = (state           )       =>
  html`<button type="button" class="btn ask-btn" ${act('ask.focus')} aria-label="Ask ORVUM: type or speak a question or task"><span id="orb" class="orb sm" data-mood="${state}" aria-hidden="true"></span><span>Ask ORVUM</span></button><span id="state-label" class="sr" aria-live="polite">ORVUM · ${CORE_STATE_LABEL[state]}</span>`;

                                                                            
                                                                                                     
                              
                                                                                                                                           
                                                                                                                         
                                                                                                  
                                                                                                 
                                                                                                                           
                                                                
                            
                                                                                                                
                         
 
/** "Last week (W44)" → "W44" for the phone's compact filter button; the full period is in the filter itself */
const shortPeriod = (v        )         => /\(([^)]+)\)/.exec(v)?.[1] ?? v;
const initials = (name        )         => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || '·';
export function TopBar(p             )       {
  const pills = p.pills ?? [{ label: 'Scope', value: p.filterSummary }];
  const pillSpans = pills.map((x, n) => html`<span class="${cx('pill', n > 0 && 'hide-sm', n > 1 && 'hide-md')}"><span class="k">${x.label}</span><b>${x.value}</b>${x.note ? html`<span class="k note">· ${x.note}</span>` : empty}</span>`);
  const home = !p.home || p.home === 'core' ? '#/core' : `#/s/${encodeURIComponent(p.home)}`;
  return html`<button type="button" class="btn ghost sm hide-desk" ${act('nav.toggle')} aria-label="Open navigation" aria-controls="nav" aria-expanded="false">${Icon('menu')}</button>
    <a class="logo" href="${home}" aria-label="${home === '#/core' ? 'ORVUM Intelligence Core home' : 'ORVUM home'}">${Lockup(p.dark)}</a>
    ${p.filter === false ? html`<span class="filter-pill static" role="note" aria-label="${`${pills.map((x) => `${x.label}: ${x.value}`).join(', ')}. This page does not use the global filter.`}">${pillSpans}</span>`
    : html`<button type="button" class="${cx('filter-pill', p.filterActive && 'on')}" ${act('filter.open')} aria-label="${`Global filter: ${p.filterSummary}. Change.`}">${pillSpans}<span class="pill only-sm">${Icon('filter', 15)}${pills.length > 1 ? html`<b class="per">${shortPeriod(pills[pills.length - 1]?.value ?? '')}</b>` : empty}</span></button>`}
    <span class="spacer"></span>
    ${p.rolePreview ? html`<label class="rolebar preview-pill" title="PROPOSED design preview for founder review — not the approved canon, not live. Switching the perspective is a founder review tool; ordinary users never choose their role."><span class="pv">DESIGN PREVIEW · synthetic data · not live</span><span class="pv-sm">PREVIEW</span><span class="sep" aria-hidden="true">·</span><span class="k">as</span><select id="role" aria-label="Founder role preview (synthetic)" data-bind="role">${p.roles.map((r) => html`<option value="${r.key}" ${r.key === p.role ? html`selected` : empty}>${r.label}</option>`)}</select></label>` : html`<span class="preview-pill" title="PROPOSED design preview — not the approved canon, not live"><span class="pv">DESIGN PREVIEW · synthetic data · not live</span><span class="pv-sm">PREVIEW</span></span>`}
    <button type="button" class="btn ghost icon-btn" ${act('search.open')} aria-label="Search (Ctrl+K)">${Icon('search', 18)}</button>
    ${CorePresence(p.state)}
    <button type="button" class="btn ghost icon-btn top-bell" data-go="notifications" aria-label="${`Notifications, ${p.unread} new`}">${Icon('bell', 18)}${p.unread ? html`<span class="count">${p.unread}</span>` : empty}</button>
    <button type="button" class="btn ghost icon-btn top-theme" ${act('theme.toggle')} aria-label="Switch between dark and light"><span class="t-when-dark">${Icon('sun', 18)}</span><span class="t-when-light">${Icon('moon', 18)}</span></button>
    <details class="avatar-menu"><summary class="avatar" aria-label="${`Account: ${p.userName ?? 'you'}${p.unread ? `, ${p.unread} new notifications` : ''}`}">${initials(p.userName ?? '')}${p.unread ? html`<span class="dot" aria-hidden="true"></span>` : empty}</summary>
      <div class="avatar-pop" role="menu"><p><b>${p.userName ?? ''}</b><br><span class="muted">${p.userTitle ?? ''}</span></p>
        <button type="button" class="menu-item" role="menuitem" data-go="messages">${Icon('chat', 16)} Messages &amp; tasks</button>
        <button type="button" class="menu-item" role="menuitem" data-go="notifications">${Icon('bell', 16)} Notifications${p.unread ? html` <span class="count">${p.unread}</span>` : empty}</button>
        <button type="button" class="menu-item only-phone" role="menuitem" ${act('theme.toggle')}><span class="t-when-dark">${Icon('sun', 16)} Light theme</span><span class="t-when-light">${Icon('moon', 16)} Dark theme</span></button>
        <button type="button" class="menu-item" role="menuitem" data-go="mySettings">${Icon('gear', 16)} My settings</button>
        <button type="button" class="menu-item" role="menuitem" ${act('session.logout')}>${Icon('out', 16)} Sign out</button></div></details>`;
}

                                                                                                                                 
                                                                                                                            
                                                                                                                                                   
/** Left icon rail with a flyout per group (#328 SH-RAIL; canon pp. 3, 18, 39). On narrow screens the same markup is a drawer. */
export function Nav(p          )       {
  return html`<div class="who"><b>${p.userName}</b><span>${p.userTitle}</span></div><ul class="rail" role="list">${p.groups.map((g, n) => {
    const active = g.items.some((i) => i.route === p.current); const id = `rail-fly-${n}`;
    return html`<li class="${cx('rail-group', active && 'active')}"><button type="button" class="rail-btn" aria-label="${g.title}" aria-expanded="false" aria-controls="${id}" ${act('rail.group')}>${Icon(g.icon ?? 'layers', 20)}</button>
      <div class="rail-fly" id="${id}" role="group" aria-label="${g.title}"><div class="nav-fam">${g.title}</div>${g.items.map((i) => html`<button type="button" class="nav-item" data-go="${i.route}" ${p.current === i.route ? html`aria-current="page"` : empty}><span>${i.label}</span>${i.count ? html`<span class="count">${i.count}</span>` : empty}${i.maturity !== 'working' ? MaturityBadge(i.maturity) : empty}</button>`)}</div></li>`;
  })}</ul>`;
}

                                                                                                                   
                                                                                                                                                                                                                                                                                                                                          
/** The right-side Deep Dive: Quick view → Deep dive → History & proof, one breadcrumb stack, never stacked drawers. */
export function DeepDive(p               )       {
  const cur = p.tabs.find((t) => t.key === p.active) ?? p.tabs[0];
  return html`<header><div class="pcrumbs">${p.crumbs.map((c) => html`<button type="button" ${act('panel.to', { index: c.index })}>${c.label}</button><span aria-hidden="true">›</span>`)}</div>
    <div class="ptitle"><div><p class="mono muted">${p.kicker}</p><h2 tabindex="-1">${p.title}</h2>${p.subtitle ? html`<p class="t2 small">${p.subtitle}</p>` : empty}</div><div class="toolbar">${p.canBack ? html`<button type="button" class="btn sm ghost" ${act('panel.back')} aria-label="Back">←</button>` : empty}<button type="button" class="btn sm ghost" ${act('panel.close')} aria-label="Close details">${Icon('close', 16)}</button></div></div>
    <div class="tabs" role="tablist">${p.tabs.map((t) => html`<button type="button" role="tab" aria-selected="${t.key === cur?.key}" ${act('panel.tab', { tab: t.key })}>${t.label}</button>`)}</div></header>
    <div class="pbody" role="tabpanel">${cur?.body ?? empty}</div>${p.actions ? html`<div class="pfoot">${p.actions}</div>` : empty}`;
}

export const Dialog = (title        , body      , actions      , opts                                                     = {})       =>
  html`<div class="${cx('dialog', opts.wide && 'wide', opts.cls)}" role="dialog" aria-modal="true" aria-label="${title}"><h2>${title}</h2>${body}<div class="toolbar dialog-actions">${actions}</div></div>`;

                                                                                                                                                                                                                      
/** The read-back every consequential action shows before it runs, whichever way it was asked for. */
export const ReadBack = (p               )       => Dialog(p.title,
  html`<dl class="facts">${p.lines.map(([k, v]) => html`<dt>${k}</dt><dd>${v}</dd>`)}</dl><p class="muted small">${p.note ?? 'Simulated in the demo state only. Nothing is sent to a supplier, bank, client or real store.'}${p.via === 'voice' ? ' Voice cannot confirm this: confirm on screen.' : ''}</p>`,
  html`<button type="button" class="btn primary" ${act('confirm.yes')}>${p.confirmLabel}</button><button type="button" class="btn ghost" ${act('confirm.no')}>Cancel</button>`);

                                                                                                                                                                                                                                  
export const AskAnswer = (p                )       => html`<div class="ask-head"><div class="interp"><span class="mono">${p.via === 'voice' ? 'I HEARD' : 'I UNDERSTOOD'}</span> “${p.heard}”<br><b>${p.understood}</b>${p.scope ? html` · <span class="muted">${p.scope}</span>` : empty}</div><button type="button" class="btn sm ghost" ${act('ask.hide')} aria-label="Close the answer">${Icon('close', 16)}</button></div>
  <div class="answer" role="status">${p.answer}</div>${p.actions ? html`<div class="toolbar">${p.actions}</div>` : empty}
  <p class="mono muted tiny">DETERMINISTIC DEMO ROUTER · NOT A LIVE AI MODEL · SAME COMMANDS AND DATA AS THE SCREENS${p.consequential ? ' · NOTHING HAPPENS UNTIL YOU CONFIRM' : ''}</p>`;
export const AskBar = ()       => html`<div id="ask-out" hidden aria-live="polite"></div><form role="search" aria-label="Ask ORVUM" ${act('ask.submit')}><button type="button" class="mic" aria-pressed="false" aria-label="Speak to ORVUM: hold to talk, or press to start and again to stop">${Icon('mic')}</button><input id="ask-in" placeholder="Ask ORVUM a question or a task" autocomplete="off" aria-label="Ask ORVUM"><button class="btn primary sm" type="submit">Ask</button></form><p id="mic-status" class="sr" aria-live="polite"></p>`;

                                                                                                                                    
export const FilterSummaryBar = (chips                       , note         )       =>
  html`<div class="filter-bar" role="region" aria-label="Active scope">${Icon('filter', 15)}<span class="muted small">Scope</span>${chips.map((c) => html`<span class="chip on">${c.label}: <b>${c.value}</b>${c.clearAction ? html`<button type="button" class="chip-x" ${act(c.clearAction, { dim: c.dim ?? '' })} aria-label="${`Remove ${c.label} filter`}">×</button>` : empty}</span>`)}${note ? html`<span class="muted small">${note}</span>` : empty}<button type="button" class="btn ghost sm" ${act('filter.open')}>Change</button></div>`;
