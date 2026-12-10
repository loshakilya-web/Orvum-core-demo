/**
 * Commerce and catalogue components: product cards with media, the photographic catalogue grid, the size/colour
 * variant matrix with availability states, image gallery and attachment, POS size picker, basket lines and receipt.
 */
import { act, cx, empty, html,           } from '../html.js';
import { Badge, Icon } from './primitives.js';

                                                                                                                                                                              
/** Image with fixed aspect ratio, lazy loading, alt text and a typographic placeholder when no media exists. */
export function ProductImage(m                 , label        , ratio = '4 / 5')       {
  if (!m) return html`<div class="media ph" style="${`aspect-ratio:${ratio}`}" role="img" aria-label="${`No image yet for ${label}`}"><span>${label.slice(0, 2).toUpperCase()}</span></div>`;
  return html`<div class="media" style="${`aspect-ratio:${ratio}`}"><img src="${m.src}" alt="${m.alt}" loading="lazy" decoding="async" ${m.width ? html`width="${m.width}" height="${m.height ?? m.width}"` : empty}>${m.synthetic ? html`<span class="media-tag">synthetic image</span>` : empty}</div>`;
}

                                   
                                                                                                                                                                                            
                                                                                                                                                                                                                
 
export function ProductCard(p                  )       {
  return html`<article class="${cx('pcard', p.selected && 'on')}"><button type="button" class="pcard-hit" ${p.action ? act(p.action, { style: p.styleId }) : empty} ${p.open ? html`data-open="${p.open}"` : empty} aria-label="${`${p.brand} ${p.name}, ${p.price}, ${p.availability.sellable} sellable`}"></button>
    ${ProductImage(p.media, `${p.brand} ${p.name}`)}<div class="pcard-body"><p class="mono muted">${p.brand}</p><h3>${p.name}</h3><p class="muted small">${p.meta}</p>
    <p class="price"><b>${p.price}</b>${p.fullPrice ? html` <s class="muted">${p.fullPrice}</s>` : empty}${p.markdown ? html` ${Badge(p.markdown, 'accent')}` : empty}</p>
    <p class="avail small"><span class="${cx(p.availability.sellable ? 'up' : 'down')}">${p.availability.sellable} sellable</span> · ${p.availability.onHand} on hand${p.availability.inbound ? html` · <span class="muted">${p.availability.inbound} inbound (not sellable)</span>` : empty}</p></div></article>`;
}
export const CatalogueGrid = (cards                 , label        )       => html`<div class="catalogue" role="list" aria-label="${label}">${cards.map((c) => html`<div role="listitem">${c}</div>`)}</div>`;

                                                                                                
                                                                                                                                                                                                                                                                            
                                                                                                                                                                                                                               
/** Colour × size matrix: sellable count per variant, with the reason when nothing can be sold. */
export function VariantMatrix(p                    )       {
  return html`<div class="tbl-wrap"><table class="tbl matrix"><caption class="sr">${p.caption}</caption><thead><tr><th scope="col">Colour</th>${p.sizes.map((s) => html`<th scope="col" class="n">${s}</th>`)}</tr></thead><tbody>${p.colours.map((c) => html`<tr><th scope="row">${c}</th>${p.sizes.map((s) => { const x = p.cell(c, s); if (!x.sku) return html`<td class="n muted" aria-label="${`${c} ${s}: no such variant`}">·</td>`; return html`<td class="${cx('n mx', 'mx-' + x.state)}"><button type="button" class="mx-b" ${x.open ? html`data-open="${x.open}"` : empty} ${p.action ? act(p.action, { sku: x.sku }) : empty} aria-label="${`${c} ${s}: ${x.sellable} sellable, ${x.onHand} on hand${x.held ? `, ${x.held} held` : ''}${x.quarantine ? `, ${x.quarantine} in quarantine` : ''}${x.inbound ? `, ${x.inbound} inbound` : ''}`}"><b>${x.sellable}</b><small>${x.onHand}${x.inbound ? `+${x.inbound}` : ''}</small></button></td>`; })}</tr>`)}</tbody></table></div><p class="muted small legend">Bold: sellable now. Small: on hand (+ inbound, not sellable until received). <span class="mx-key mx-held">held</span> <span class="mx-key mx-quarantine">quarantine</span> <span class="mx-key mx-none">none</span></p>`;
}

                                                                                                                                                                   
export const SizePicker = (p                 )       => html`<div class="sizes" role="group" aria-label="Sizes">${p.sizes.map((s) => html`<button type="button" class="size" ${act(p.action, { sku: s.sku })} ${s.sellable <= 0 ? html`disabled` : empty} aria-label="${`Size ${s.size}, ${s.sellable} sellable${s.sellable <= 0 ? ', not available here' : ', add to basket'}`}">${s.size}<small>${Math.max(0, s.sellable)}</small></button>`)}</div>`;

                                                                                                                                                                                                         
/** Product media gallery with thumbnail selection and (where permitted) image attachment from the device. */
export function ImageGallery(p              )       {
  const cur = p.media.find((m) => m.id === p.active) ?? p.media[0] ?? null;
  return html`<div class="gallery">${ProductImage(cur, p.label, '4 / 5')}<div class="thumbs" role="group" aria-label="${`${p.label}: images`}">${p.media.map((m) => html`<button type="button" class="${cx('thumb', m.id === cur?.id && 'on')}" ${act('gallery.pick', { gallery: p.id, media: m.id })} aria-label="${`Show ${m.alt}`}" aria-pressed="${m.id === cur?.id}"><img src="${m.src}" alt="" loading="lazy"></button>`)}
    ${p.canAttach ? html`<label class="thumb add" title="Attach an image from this device (kept in this browser only)">${Icon('plus')}<span class="sr">Attach an image</span><input type="file" accept="image/png,image/jpeg,image/webp" data-file="${p.attachAction ?? 'media.attach'}" data-gallery="${p.id}" hidden></label>` : empty}</div></div>`;
}

                                                                                                                                                                                                                                                                                             
export const BasketLines = (lines                       )       => html`${lines.map((l) => html`<div class="line"><div><b>${l.label}</b>${l.fromHold ? html` ${Badge('from hold', 'ok')}` : empty}<div class="muted small">${l.unit}${l.full ? html` <s>${l.full}</s>` : empty} × ${l.qty}</div>
  <div class="line-ctl"><label class="muted small" for="${'ld' + l.index}">Discount %</label><input id="${'ld' + l.index}" class="inp num" type="number" min="0" max="50" step="1" value="${l.discountPct}" data-bind="${`pos.discount.${l.index}`}" ${l.locked ? html`disabled` : empty}>${l.overLimit ? Badge(l.overLimit, 'warn') : empty}</div></div>
  <div class="ta-r"><b>${l.total}</b><br><button type="button" class="btn sm ghost" ${act('pos.remove', { index: l.index })} ${l.locked ? html`disabled` : empty} aria-label="${`Remove ${l.label}`}">Remove</button></div></div>`)}`;
