/** Reusable purchasing components (pure functions of typed props → Html). Owned by the purchasing module. No data access here. */
import { act, cx, empty, html,           } from '../html.js';
import { Badge } from './primitives.js';

                                                                                                                                        
/** The governed PO lifecycle as chips: Draft → Review → Approved → Sent (simulated) → Confirmed → Received → Closed. */
export const PoLifecycle = (steps                          , label = 'Order lifecycle')       =>
  html`<ol class="po-life" aria-label="${label}">${steps.map((s) => html`<li class="${'pl-' + s.state}" ${s.state === 'current' ? html`aria-current="step"` : empty}><span class="pl-dot" aria-hidden="true"></span>${s.label}${s.state === 'blocked' ? html`<span class="sr"> (not reached)</span>` : empty}</li>`)}</ol>`;

/** Confidence of an extracted value: high (≥ 90%), check (70–89%), low (< 70%), or not stated. Nothing is auto-accepted. */
export function ConfidenceBadge(confidence        , hasValue = true)       {
  if (!hasValue || confidence <= 0) return Badge('not stated', 'bad');
  const pct = `${Math.round(confidence * 100)}%`;
  return confidence >= 0.9 ? Badge(`high ${pct}`, 'ok') : confidence >= 0.7 ? Badge(`check ${pct}`, 'warn') : Badge(`low ${pct}`, 'bad');
}

                                                                                                                                                                  
                                                                                                                                                                                                         
/**
 * A page of a text PDF redrawn from its text layer (positions in PDF points, origin bottom-left), so the reviewer sees
 * the original layout with the source of the selected field highlighted. It is a faithful redraw of what was read,
 * not an image of the file: a value that the reader could not see is not on this page either.
 */
export function DocPage(p              )       {
  const H = p.height || 842, W = p.width || 595;
  return html`<figure class="docpage"><svg viewBox="${`0 0 ${W} ${H}`}" role="img" aria-label="${p.label}" preserveAspectRatio="xMidYMin meet">
    <rect x="0" y="0" width="${W}" height="${H}" class="dp-paper"/>
    ${p.runs.filter((r) => r.ref === p.highlight).map((r) => html`<rect class="dp-hl" x="${(r.x - 2).toFixed(1)}" y="${(H - r.y - r.size * 0.95).toFixed(1)}" width="${(Math.max(r.width, r.text.length * r.size * 0.5) + 4).toFixed(1)}" height="${(r.size * 1.3).toFixed(1)}" rx="2"/>`)}
    ${p.runs.map((r) => html`<text x="${r.x.toFixed(1)}" y="${(H - r.y).toFixed(1)}" font-size="${r.size.toFixed(1)}" class="${cx('dp-t', r.ref === p.highlight && 'on')}">${r.text}</text>`)}
  </svg><figcaption class="mono muted small">PAGE ${p.page} · REDRAWN FROM THE PDF TEXT LAYER · ${p.runs.length} TEXT RUNS</figcaption></figure>`;
}

/** A small "source" link that highlights where a value came from on the document (interaction state only). */
export const SourceLink = (stateKey        , ref               , where        )       =>
  ref ? html`<button type="button" class="src-link" ${act('ui', { key: stateKey, value: ref })} title="${`Show on the document: ${where}`}">${where}</button>` : html`<span class="muted small">${where}</span>`;

                                                                                                                                                                                                     
/** ordered = received + cancelled + open, exactly (FND-PO-001 rule 5); rejected and confirmed are shown beside it. */
export const PoLedger = (p             )       =>
  html`<dl class="po-ledger"><div><dt>Ordered</dt><dd>${p.ordered}</dd></div><div><dt>Confirmed</dt><dd>${p.confirmed === null ? '—' : p.confirmed}</dd></div><div><dt>Received</dt><dd>${p.received}</dd></div><div><dt>Rejected</dt><dd>${p.rejected}</dd></div><div><dt>Cancelled</dt><dd>${p.cancelled}</dd></div><div class="open"><dt>Open</dt><dd>${p.open}</dd></div></dl>
  <p class="mono muted small">ORDERED ${p.ordered} = RECEIVED ${p.received} + CANCELLED ${p.cancelled} + OPEN ${p.open}${p.ordered === p.received + p.cancelled + p.open ? '' : ' · LEDGER BREAK'}</p>`;

/** A labelled number input that keeps its value in per-session interaction state (no business effect). */
export const BoundNumber = (p                                                                                                                                                                                                            )       =>
  html`<input class="${cx('inp', 'num', p.wide && 'wide')}" type="number" id="${p.id}" inputmode="decimal" aria-label="${p.label}" data-bind="${p.bind}" value="${p.value ?? ''}" ${p.min !== undefined ? html`min="${p.min}"` : empty} step="${p.step ?? '1'}" ${p.disabled ? html`disabled` : empty}>`;
