/**
 * Reusable product components (pure functions of typed props → Html). Owned by the product module. No data access here
 * and no business rules: every number, state and reason arrives already decided by a read port.
 *  - CatalogueTile: photographic catalogue card with availability and the reason it is not sellable
 *  - ProductGallery: product media with colour thumbnails and (where permitted) photo attachment
 *  - MatrixPlan: the colour × size plan of a new style, with each proposed SKU code and barcode
 *  - StockReasons, ReadinessList, EvidenceList: the "why" behind availability, readiness and price
 *  - Ean13: an EAN-13 barcode drawn as SVG (GS1 encoding), for label previews
 */
import { act, cx, empty, html, trusted,           } from '../html.js';
import { Badge, Icon, Note } from './primitives.js';
import { ProductImage,               } from './commerce.js';

                                                                                               
const STATE_LABEL                                      = { sellable: 'sellable', held: 'held', quarantine: 'quarantine', in_transit: 'in transit', none: 'stock-out', unknown: 'not recorded' };
const STATE_TONE                                                                          = { sellable: 'ok', held: 'warn', quarantine: 'bad', in_transit: 'info', none: 'neutral', unknown: 'neutral' };
export const StockBadge = (s           )       => Badge(STATE_LABEL[s], STATE_TONE[s]);

                                     
                                                                                                                                                                                                                   
                                                                                                                                                           
                                                                                                                                                                              
 
/** One style in the photographic catalogue: image first, then what can be sold now and why the rest cannot. */
export function CatalogueTile(p                    )       {
  const why = p.sellable > 0 ? '' : p.held ? 'held for clients or transfers' : p.quarantine ? 'in quarantine' : p.incoming ? 'expected, not received' : p.onHand ? 'not sellable' : 'stock-out';
  return html`<article class="pcard pm-tile" data-style="${p.styleId}"><button type="button" class="pcard-hit" data-open="${p.open}" aria-label="${`${p.brand} ${p.name}, ${p.price}, ${p.sellable} sellable${why ? `, ${why}` : ''}. Open the product.`}"></button>
    ${ProductImage(p.media, `${p.brand} ${p.name}`)}<div class="pcard-body"><p class="muted small">${p.brand} · <span class="mono">${p.code}</span></p><h3>${p.name}</h3><p class="muted small">${p.meta}</p>
    <p class="price"><b>${p.price}</b>${p.fullPrice ? html` <s class="muted">${p.fullPrice}</s>` : empty}${p.markdown ? html` ${Badge(p.markdown, 'accent')}` : empty}</p>
    <p class="avail small"><span class="${cx(p.sellable ? 'up' : 'down')}">${p.sellable} sellable</span> · ${p.onHand} on hand${p.incoming ? html` · <span class="muted">${p.incoming} incoming</span>` : empty}${why ? html`<br><span class="muted">${why}</span>` : empty}</p>
    ${p.hit ? html`<p class="small pm-hit">${Icon('search', 14)} ${p.hit}</p>` : empty}${p.badges?.length ? html`<p class="pm-badges">${p.badges.map((b) => Badge(b.label, b.tone))}</p>` : empty}</div></article>`;
}

                                                                                                           
                                                                                                                                                                                                                                                                                 
/** Product media: the chosen image large, thumbnails by colour, and photo attachment (PNG/JPEG/WebP) where permitted. */
export function ProductGallery(p                     )       {
  const cur = p.media.find((m) => m.id === p.active) ?? p.media.find((m) => !m.synthetic) ?? p.media[0] ?? null;
  return html`<div class="gallery pm-gallery">${ProductImage(cur, p.label)}${cur ? html`<p class="muted small">${cur.caption}</p>` : html`<p class="muted small">No image yet. A photo is optional for selling, but it helps the team find the right item.</p>`}
    <div class="thumbs" role="group" aria-label="${`${p.label}: images`}">${p.media.map((m) => html`<button type="button" class="${cx('thumb', m.id === cur?.id && 'on')}" ${act('pm.media.pick', { gallery: p.id, media: m.id })} aria-label="${`Show ${m.alt}`}" aria-pressed="${m.id === cur?.id}"><img src="${m.src}" alt="" loading="lazy"></button>`)}</div>
    ${p.attach ? html`<div class="pm-attach" data-drop="${p.attach.target}">${p.attach.colours.length ? html`<label class="muted small" for="${p.id + '-c'}">Photo for colour</label> <select class="inp pm-attach-colour" id="${p.id + '-c'}" data-bind="${'pm.attach.colour.' + p.attach.style}">${p.attach.colours.map((c) => html`<option value="${c}">${c}</option>`)}<option value="">All colours</option></select>` : empty}
      <label class="btn sm">${Icon('image', 16)} Attach a photo<input type="file" accept="image/png,image/jpeg,image/webp" data-file="${p.attach.target}" data-style="${p.attach.style}" class="sr"></label><span class="muted small">PNG, JPEG or WebP up to 10 MB. Kept in this demo session only.</span></div>` : empty}</div>`;
}

                                                                                                                                                                                              
                                                                                                                                                                                                                                                      
/** The SKUs a new style will create: one per colour × size cell, each with its own SKU code and barcode. */
export function MatrixPlan(p                 )       {
  if (!p.colours.length || !p.sizes.length) return Note('empty', 'Choose at least one colour and one size to see the SKUs that will be created.', '');
  return html`<div class="tbl-wrap"><table class="tbl matrix pm-plan"><caption class="sr">SKUs that will be created</caption><thead><tr><th scope="col">Colour</th>${p.sizes.map((s) => html`<th scope="col">${s}</th>`)}</tr></thead><tbody>${p.colours.map((c) => html`<tr><th scope="row"><span class="pm-swatch" style="${`background:${/^#[0-9a-fA-F]{6}$/.test(c.hex) ? c.hex : '#8e8e8e'}`}" aria-hidden="true"></span> ${c.name} <span class="mono muted">${c.code}</span></th>${p.sizes.map((z) => { const x = p.cells.find((y) => y.colourCode === c.code && y.size === z); if (!x) return html`<td class="muted">·</td>`; const inner = html`<span class="mono small">${x.skipped ? 'off' : x.skuCode}</span><br><span class="mono muted tiny">${x.skipped ? '' : x.barcode || 'barcode on create'}</span>`; return html`<td class="${cx(x.skipped && 'pm-off')}">${p.toggleAction ? html`<button type="button" class="pm-cell" ${act(p.toggleAction, { cell: `${c.code}|${z}` })} aria-pressed="${!x.skipped}" aria-label="${`${c.name} ${z}: ${x.skipped ? 'switched off, will not be created' : `will be created as ${x.skuCode}`}`}">${inner}</button>` : inner}</td>`; })}</tr>`)}</tbody></table></div>`;
}

                                                                                                                                                                                                                                                                                               
/** Availability per location with its reason: physical stock-out, hold, quarantine, in transit, expected, or not recorded. */
export function StockReasons(rows                      , caption        )       {
  if (!rows.length) return Note('empty', 'No stock records.', '');
  return html`<div class="tbl-wrap"><table class="tbl"><caption class="sr">${caption}</caption><thead><tr><th scope="col">Location</th><th scope="col" class="n">Sellable</th><th scope="col" class="n">On hand</th><th scope="col" class="n">Held</th><th scope="col" class="n">Quarantine</th><th scope="col" class="n">In transit</th><th scope="col" class="n">Expected</th><th scope="col">Why</th></tr></thead><tbody>${rows.map((r) => html`<tr ${r.open ? html`class="click" data-open="${r.open}" tabindex="0"` : empty}><td>${r.where}</td><td class="n"><b>${r.sellable}</b></td><td class="n">${r.onHand}</td><td class="n">${r.held || ''}</td><td class="n">${r.quarantine || ''}</td><td class="n">${r.inTransit || ''}</td><td class="n">${r.inbound || ''}</td><td>${StockBadge(r.state)} <span class="muted small">${r.reason}</span></td></tr>`)}</tbody></table></div>`;
}

                                                                                                                                                                                              
/** Data readiness per capability (FND-PRODUCT-001): not one global complete flag. */
export const ReadinessList = (items                          )       => html`<ul class="pm-ready">${items.map((i) => html`<li>${Badge(i.outcome === 'ready' ? 'ready' : i.outcome === 'limited' ? 'limited' : 'blocked', i.outcome === 'ready' ? 'ok' : i.outcome === 'limited' ? 'warn' : 'bad')} <b>${i.label}</b>${i.reasons.length ? html`<span class="muted small"> — ${i.reasons.map((r) => r.detail || r.field).join('; ')}</span>` : empty}</li>`)}</ul>`;

                                                                                                                                                                                    
/** Price or cost evidence, newest first: history is kept, never overwritten. */
export const EvidenceList = (rows                        , emptyText        )       => rows.length ? html`<div class="tbl-wrap dense"><table class="tbl"><caption class="sr">Evidence</caption><thead><tr><th scope="col" class="n">Amount</th><th scope="col">Basis</th><th scope="col">Effective from</th><th scope="col">Source</th><th scope="col">Company</th></tr></thead><tbody>${rows.map((r) => html`<tr><td class="n"><b>${r.amount}</b> ${r.current ? Badge('current', 'ok') : Badge('superseded')}</td><td>${r.basis}</td><td>${r.from}</td><td class="small">${r.source}</td><td class="small muted">${r.entity}</td></tr>`)}</tbody></table></div>` : Note('insufficient', emptyText, 'Not recorded');

// ── EAN-13 (GS1 General Specifications, table of left/right element patterns) ──────────────────────────────
const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
const R = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100'];
const PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
/** The 95 modules of an EAN-13 symbol, or null when the value is not 13 digits. */
export function ean13Modules(v        )                {
  if (!/^\d{13}$/.test(v)) return null; const d = [...v].map((c) => c.charCodeAt(0) - 48); const par = PARITY[d[0] ?? 0] ?? 'LLLLLL';
  let m = '101'; for (let i = 1; i <= 6; i++) m += (par[i - 1] === 'L' ? L : G)[d[i] ?? 0] ?? ''; m += '01010'; for (let i = 7; i <= 12; i++) m += R[d[i] ?? 0] ?? ''; return m + '101';
}
export function Ean13(value        , label        )       {
  const m = ean13Modules(value); if (!m) return html`<span class="mono small">${value}</span> <span class="muted small">(not an EAN-13; printed as text)</span>`;
  const bars = [...m].map((b, i) => (b === '1' ? `<rect x="${i + 8}" y="0" width="1" height="${i < 3 || (i >= 45 && i < 50) || i >= 92 ? 56 : 50}"/>` : '')).join('');
  return html`<svg class="pm-ean" viewBox="0 0 111 64" role="img" aria-label="${`Barcode ${value} for ${label}`}"><rect x="0" y="0" width="111" height="64" fill="#fff"/><g fill="#000">${trusted(bars)}</g><text x="55.5" y="62" text-anchor="middle" font-size="7" font-family="monospace" fill="#000">${value}</text></svg>`;
}
                                                                                                                                                                     
export const LabelCard = (p                )       => html`<div class="pm-label" role="group" aria-label="${`Label preview: ${p.label}`}"><p class="small"><b>${p.label}</b></p><p class="mono tiny muted">${p.skuCode}</p>${p.barcode ? Ean13(p.barcode, p.label) : Note('warn', 'No active barcode: this label cannot be printed.')}<p class="pm-label-price"><b>${p.price}</b></p>${p.note ? html`<p class="tiny muted">${p.note}</p>` : empty}</div>`;
