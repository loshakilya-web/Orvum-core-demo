/**
 * Document and import components: file drop, the split-screen document review (original on the left, structured
 * candidate on the right), field-mapping review, validation issues and dry-run results. Extraction output is always
 * presented as candidate evidence that a person verifies, never as canonical truth.
 */
import { act, cx, empty, html,           } from '../html.js';
import { Badge, Icon } from './primitives.js';

                                                                                                                                                                                    
export const FileDrop = (p               )       => html`<label class="filedrop" for="${p.id}" data-drop="${p.action}">${Icon('upload', 26)}<b>${p.label}</b><span class="muted small">${p.hint}</span><input id="${p.id}" type="file" accept="${p.accept}" ${p.multiple ? html`multiple` : empty} data-file="${p.action}"></label>`;

                                                                                                                       
const EV_TONE                                                                         = { extracted: 'info', matched: 'ok', inferred: 'warn', missing: 'bad', conflict: 'bad', corrected: 'ok', not_implemented: 'neutral' };
export const EvidenceBadge = (e          )       => Badge(e.replace('_', ' '), EV_TONE[e]);

                                                                                                                              
                                                                                                                                                                                                                      
                                      
                                                                                                                                                                                                                                                                                              
 
/** Split screen: the original document's text with line references on the left, the candidate record on the right. */
export function DocumentReview(p                     )       {
  return html`<div class="docreview"><section class="doc-src" aria-label="Original document"><header><p class="mono muted">ORIGINAL DOCUMENT · SOURCE EVIDENCE</p><h3>${p.docTitle}</h3><p class="muted small">${p.docMeta}</p></header><ol class="doc-lines">${p.lines.map((l) => html`<li id="${'src-' + l.n}" class="${cx(l.highlight && 'hl')}" value="${l.n}"><span class="pg">p${l.page}</span><code>${l.text}</code></li>`)}</ol></section>
    <section class="doc-cand" aria-label="Candidate record"><header><p class="mono accent">CANDIDATE · VERIFY BEFORE IT BECOMES A RECORD</p></header>
      <div class="cand-fields">${p.fields.map((f) => html`<div class="cf"><label for="${'cf-' + f.key}">${f.label} ${EvidenceBadge(f.evidence)}</label>${f.editable ? html`<input class="inp" id="${'cf-' + f.key}" value="${f.value}" data-bind="${'doc.field.' + f.key}">` : html`<output id="${'cf-' + f.key}">${f.value || '—'}</output>`}${f.sourceRef ? html`<a class="src-link" href="${'#src-' + f.sourceRef}">source line ${f.sourceRef}</a>` : empty}${f.note ? html`<span class="muted small">${f.note}</span>` : empty}</div>`)}</div>
      ${p.linesTable}
      ${p.issues.length ? html`<ul class="issues" aria-label="Validation">${p.issues.map((i) => html`<li class="${'iss-' + i.level}">${i.level === 'block' ? Badge('blocks', 'bad') : i.level === 'warn' ? Badge('check', 'warn') : Badge('info', 'info')} ${i.text}</li>`)}</ul>` : empty}
      <div class="toolbar">${p.actions}</div></section></div>`;
}

                                                                                                                                                                                                           
                                                                                                                                                                                                           
/** Source column → ORVUM field mapping with an editable target per column and the evidence for each suggestion. */
export function MappingTable(p                   )       {
  return html`<div class="tbl-wrap"><table class="tbl"><caption class="sr">Field mapping</caption><thead><tr><th scope="col">Source column</th><th scope="col">Sample</th><th scope="col">ORVUM field</th><th scope="col">Suggestion</th></tr></thead><tbody>${p.rows.map((r, i) => html`<tr class="${cx(!r.target && 'unmapped')}"><td><code>${r.source}</code></td><td class="muted small">${r.sample}</td><td><select class="inp" aria-label="${`ORVUM field for ${r.source}`}" data-bind="${`${p.id}.map.${i}`}"><option value="">Do not import</option>${p.targets.map((t) => html`<option value="${t.key}" ${t.key === r.target ? html`selected` : empty}>${t.label}${t.required ? ' *' : ''}</option>`)}</select></td><td>${r.confidence === 'none' ? Badge('no suggestion', 'warn') : Badge(r.confidence, r.confidence === 'exact' ? 'ok' : 'info')}</td></tr>`)}</tbody></table></div>`;
}

                                                                                                                                                                                                                                                                                                                                          
export const DryRunSummary = (p             )       => html`<div class="kpis dry" role="group" aria-label="Dry run result">${([['Will create', p.create, 'ok'], ['Will update', p.update, 'info'], ['Unchanged', p.unchanged, 'neutral'], ['Rejected', p.rejected, 'bad'], ['Unresolved', p.unresolved, 'warn']]         ).map(([l, v, t]) => html`<div class="${cx('kpi static', 'tone-' + t)}"><span class="n">${l}</span><span class="v">${v}</span></div>`)}</div>
  <div class="tbl-wrap"><table class="tbl"><caption class="sr">Dry run by data family</caption><thead><tr><th scope="col">Data family</th><th class="n" scope="col">Create</th><th class="n" scope="col">Update</th><th class="n" scope="col">Rejected</th><th class="n" scope="col">Unresolved</th></tr></thead><tbody>${p.byFamily.map((f) => html`<tr><td>${f.family}</td><td class="n">${f.create}</td><td class="n">${f.update}</td><td class="n">${f.rejected}</td><td class="n">${f.unresolved}</td></tr>`)}</tbody></table></div>`;
export const IssueList = (issues                                                                                                                                                                                                                   )       =>
  issues.length ? html`<ul class="issues">${issues.map((i) => html`<li class="${'iss-' + i.level}">${i.level === 'block' ? Badge('rejects row', 'bad') : i.level === 'warn' ? Badge('check', 'warn') : Badge('info', 'info')} ${i.row !== undefined ? html`<span class="mono">row ${i.row}</span> ` : empty}${i.field ? html`<code>${i.field}</code> ` : empty}${i.text}${i.fixAction ? html` <button type="button" class="btn sm ghost" ${act(i.fixAction, i.fixData ?? {})}>Fix</button>` : empty}</li>`)}</ul>` : html`<p class="muted">No issues.</p>`;
