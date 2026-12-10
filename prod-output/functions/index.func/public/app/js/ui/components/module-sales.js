/**
 * Reusable sales components (pure functions of typed props → Html). Owned by the sales module. No data access and no
 * business rules here: prices, sellable counts, limits and totals arrive already computed and formatted. Every
 * business string is escaped by `html`. Behaviour is attached by delegated `data-act` / `data-bind` attributes.
 */
import { act, cx, empty, html,           } from '../html.js';
import { Badge, Icon, Note } from './primitives.js';

                                                                                                                                       
/** Consent per channel. Channel availability is not consent: a missing consent reads "no", never "unknown = yes". */
export const ConsentBadges = (c                     )       => c
  ? html`<span class="consent" role="group" aria-label="Contact consent">${(['email', 'sms', 'phone']         ).map((k) => html`<span class="${cx('badge', c[k] && 'ok')}" title="${`${k}: ${c[k] ? 'consent given' : 'no consent recorded'}`}">${k === 'sms' ? 'SMS' : k} ${c[k] ? 'yes' : 'no'}</span>`)}${c.profiling === undefined ? empty : html`<span class="${cx('badge', c.profiling && 'ok')}">profiling ${c.profiling ? 'yes' : 'no'}</span>`}</span>`
  : html`<span class="muted small">not visible</span>`;

                                                                                                                                                                                                                                                                    
/** Search or scan results at the counter: one button per style with its price now and sellable units here. As `grid`,
 *  the same buttons are the till's quick keys (what sells here, shown while the basket is empty). */
export const PosProductList = (items                            , emptyText        , layout                  = 'list')       => items.length
  ? html`<div class="${cx('pos-hits', layout === 'grid' && 'pos-keys')}" role="list">${items.map((p) => html`<div role="listitem"><button type="button" class="prod" ${act('pos.style', { style: p.style })} aria-pressed="${p.selected}"><span><b>${p.brand} ${p.name}</b><br><span class="muted small">${p.meta}</span></span><span class="ta-r"><b>${p.price}</b>${p.full ? html`<br><s class="muted small">${p.full}</s>` : empty}${p.markdown ? html` ${Badge(p.markdown, 'accent')}` : empty}<br><span class="${cx('small', p.sellable ? 'up' : 'down')}">${p.sellable} sellable here</span></span></button></div>`)}</div>`
  : Note('empty', emptyText, '');

                                                                                                                                                                   
                                                                                                                                                                                                                                                                                                                                                                                                                                     
/** Exact colour and size choice. A size with nothing sellable says why (and where to look); it is disabled, or with `emptyAction` a tap offers to note the demand. */
export function PosSizePane(p                  )       {
  const out = p.sizes.filter((s) => s.sellable <= 0);
  return html`<div class="card pos-sizes"><div class="pos-style-head">${p.media ?? empty}<div><h3>${p.title}</h3><p><b>${p.price}</b>${p.full ? html` <s class="muted">${p.full}</s>` : empty}</p></div></div>
    ${p.colours.length > 1 ? html`<div class="seg mt" role="group" aria-label="Colour">${p.colours.map((c) => html`<button type="button" aria-pressed="${c.selected}" ${act('pos.colour', { colour: c.name })}>${c.name}</button>`)}</div>` : html`<p class="muted small mt">${p.colours[0]?.name ?? ''}</p>`}
    <p class="mono muted mt">SIZE · SELLABLE HERE (on hand − held − quarantine)</p>
    <div class="sizes" role="group" aria-label="Sizes">${p.sizes.map((s) => html`<button type="button" class="${cx('size', s.highlight && 'scan', s.sellable <= 0 && p.emptyAction && 'out')}" ${s.sellable <= 0 && p.emptyAction ? act(p.emptyAction, { sku: s.sku }) : act('pos.add', { sku: s.sku })} ${s.sellable <= 0 && !p.emptyAction ? html`disabled` : empty} aria-label="${`Size ${s.size}, ${s.sellable} sellable${s.sellable <= 0 ? `, not available: ${s.why ?? ''}${p.emptyAction ? '; tap to note that the client wants it' : ''}` : ', add to basket'}`}">${s.size}<small>${Math.max(0, s.sellable)}</small></button>`)}</div>
    ${out.length ? html`<p class="t2 small mt">Not available here: ${out.map((s) => html`<button type="button" class="chip" data-open="${'sku:' + s.sku}">${s.size} · ${s.why ?? 'why'}</button> `)}</p>` : empty}</div>`;
}

                                  
                                                                                                                                                                                                                                                                                
                                                                                        
                                                                                                                                                                  
 
/** Basket lines with every item action on the line itself: quantity, a discount in % or €, a price change, void. The
 *  % input binds to `pos.disc.<line id>`, the € input to `pos.discEur.<line id>`. */
export const BasketLineList = (lines                            )       => html`${lines.map((l) => { const eurMode = l.mode === 'eur'; return html`<div class="line" data-line="${l.id}"><div><b>${l.label}</b>${l.fromHold ? html` ${Badge('from hold', 'ok')}` : empty}${l.changed ? html` ${Badge(l.changed, 'warn')}` : empty}
  <div class="muted small">${l.unit}${l.full ? html` <s>${l.full}</s>` : empty} × ${l.qty}${l.off ? html` · ${l.off}` : empty}${l.by ? html` · ${l.by}` : empty}</div>${l.problem ? html`<div class="small down" role="alert">${l.problem}</div>` : empty}
  <div class="line-ctl">${l.fromHold ? empty : html`<span class="qty-ctl" role="group" aria-label="${`Quantity of ${l.label}`}"><button type="button" class="btn sm ghost" ${act('pos.qty', { line: l.id, delta: -1 })} ${l.locked || l.qty <= 1 ? html`disabled` : empty} aria-label="One less">−</button><span class="num">${l.qty}</span><button type="button" class="btn sm ghost" ${act('pos.qty', { line: l.id, delta: 1 })} ${l.locked ? html`disabled` : empty} aria-label="One more">+</button></span>`}
  <label class="muted small" for="${'ld-' + l.id}">Discount</label>${eurMode
    ? html`<input id="${'ld-' + l.id}" class="inp num" type="number" min="0" step="0.01" value="${l.discEur ?? ''}" data-bind="${'pos.discEur.' + l.id}" ${l.locked ? html`disabled` : empty} aria-label="${`Discount in euros on ${l.label}`}">`
    : html`<input id="${'ld-' + l.id}" class="inp num" type="number" min="0" max="50" step="1" value="${l.disc}" data-bind="${'pos.disc.' + l.id}" ${l.locked ? html`disabled` : empty} aria-label="${`Discount in percent on ${l.label}`}">`}
  <span class="seg seg-xs" role="group" aria-label="Discount unit"><button type="button" aria-pressed="${!eurMode}" ${act('pos.dmode', { line: l.id, value: 'pct' })} ${l.locked ? html`disabled` : empty}>%</button><button type="button" aria-pressed="${eurMode}" ${act('pos.dmode', { line: l.id, value: 'eur' })} ${l.locked ? html`disabled` : empty}>€</button></span>${l.overLimit ? Badge(l.overLimit, 'warn') : empty}</div>${l.editor ?? empty}</div>
  <div class="ta-r"><b>${l.total}</b><div class="line-acts"><button type="button" class="btn sm ghost" ${act('pos.priceEdit', { line: l.id })} ${l.locked || l.fromHold ? html`disabled` : empty} aria-label="${`Change the price of ${l.label}`}">Price</button><button type="button" class="btn sm ghost" ${act('pos.remove', { line: l.id })} ${l.locked ? html`disabled` : empty} aria-label="${`Void ${l.label}`}">Void</button></div></div></div>`; })}`;

                                                                                                                                                                                                                                                                                                                                                                            
/** The tender keys: large targets, the most likely one first; a disabled key is shown with its reason, never hidden. */
export const TenderPad = (keys                           )       => html`<div class="tender-pad" role="group" aria-label="Payment">${keys.map((k) => html`<button type="button" class="${cx('btn', 'tender-key', k.primary && 'primary')}" ${k.cmd ? html`data-act="cmd" data-cmd="${k.cmd.name}" data-args="${k.cmd.args}" ${k.cmd.idem ? html`data-idem="${k.cmd.idem}"` : empty}` : k.action ? act(k.action, k.data ?? {}) : empty} ${k.disabled ? html`disabled aria-disabled="true"` : empty} ${k.why ? html`title="${k.why}"` : empty}><span>${k.label}</span>${k.sub ? html`<small>${k.sub}</small>` : empty}</button>`)}</div>`;
/** Totals as the canon till shows them: net excluding VAT, VAT included, then the total. */
export const TotalLines = (rows                                        , total                           )       => html`<dl class="total-lines">${rows.map(([k, v]) => html`<dt>${k}</dt><dd>${v}</dd>`)}</dl><div class="total"><span>${total[0]}</span><span>${total[1]}</span></div>`;

                                                                                                                                        
export const TenderList = (rows                           )       => (rows.length ? html`<ul class="tenders" aria-label="Tenders">${rows.map((t) => html`<li><span>${t.label}</span><span><b>${t.amount}</b>${t.removable ? html` <button type="button" class="btn sm ghost" ${act('pos.untender', { index: t.index })} aria-label="${`Remove tender ${t.label}`}">${Icon('close', 14)}</button>` : empty}</span></li>`)}</ul>` : empty);

                                                                                                                                                            
/** The receipt as the client would see it (never sent from the demo). */
export const ReceiptPaper = (p                                                                                                                                                                                             )       =>
  html`<div class="card receipt-paper" aria-label="${`Receipt ${p.id}`}"><p class="mono muted">RECEIPT · ${p.id}</p><p class="muted small">${p.meta}</p><ul class="rc-lines">${p.lines.map((l) => html`<li><span>${l.qty} × ${l.label}${l.disc ? html` <span class="muted">(−${l.disc}%)</span>` : empty}${l.returned ? html` ${Badge(`${l.returned} returned`, 'warn')}` : empty}</span><b>${l.total}</b></li>`)}</ul><div class="total"><span>Total</span><span>${p.total}</span></div><p class="muted small">${p.tenders} · incl. VAT ${p.vat}</p>${p.footer ?? empty}</div>`;

                                                                                                                                                                                                          
/** One client request in Delivery Match: where the size is now, what is coming, and the next step for this role. */
export const MatchCard = (p                )       => html`<article class="card match-card"><div class="match-head"><div><b>${p.title}</b><div class="muted small">${p.meta}</div></div>${Badge(p.status, p.tone)}</div>${p.facts}${p.actions ? html`<div class="toolbar mt">${p.actions}</div>` : empty}</article>`;

                                                                                                                                                                         
/** Network availability: sellable now per location; on hand, held, quarantine, in transit and inbound in the detail. */
export const AvailabilityTable = (caption        , locations                   , rows                                 )       => rows.length
  ? html`<div class="tbl-wrap"><table class="tbl avail-tbl"><caption class="sr">${caption}</caption><thead><tr><th scope="col">Colour · size</th>${locations.map((l) => html`<th scope="col" class="n">${l}</th>`)}</tr></thead><tbody>${rows.map((r) => html`<tr class="click" data-open="${'sku:' + r.sku}" tabindex="0"><th scope="row">${r.label}</th>${r.cells.map((c) => html`<td class="${cx('n', !c.sellable && 'zero')}" title="${c.detail}"><b>${c.sellable}</b>${c.detail ? html`<br><small class="muted">${c.detail}</small>` : empty}</td>`)}</tr>`)}</tbody></table></div><p class="muted small legend">Bold: sellable now. Below: on hand (h held, q quarantine), → in transit, + inbound on order. Expected stock is never counted as sellable.</p>`
  : Note('empty', 'Choose a product to see its sizes across the network.', '');

                                                                                                                                    
/** The advisor's subdivisions (Sales Advisor OS): one tile per working area. */
export const SubdivisionGrid = (items                             )       => html`<nav class="sa-tiles" aria-label="Sales Advisor OS">${items.map((i) => html`<button type="button" class="card click sa-tile" data-go="${i.route}"><b>${i.label}</b>${i.badge ? html` ${Badge(i.badge, 'accent')}` : empty}<span class="muted small">${i.hint}</span></button>`)}</nav>`;
