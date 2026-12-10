/**
 * Safe HTML for every ORVUM Experience component.
 *
 * Components are pure functions `(props) => Html`. They run the same in the browser, on the server and in unit tests,
 * with no framework. Interpolated values are escaped unless they are already `Html`, so untrusted business text
 * (product names, client notes, imported file cells) can never become markup.
 */

const HTML                = Symbol('orvum.html');

/** A string of markup that has already been escaped or built from escaped parts. */
                       
                        
                         
 

export const isHtml = (v         )            => typeof v === 'object' && v !== null && (v                        )[HTML] === true;

/** Marks trusted, static markup (component templates, icons). Never pass user or business data to it. */
export const trusted = (markup        )       => ({ [HTML]: true, value: markup });

export const escapeHtml = (s        )         =>
  s.replace(/[&<>"'`]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' })[c] ?? c);

                                                                                  

const render = (v      )         => {
  if (v === null || v === undefined || v === false) return '';
  if (Array.isArray(v)) return (v                   ).map(render).join('');
  if (isHtml(v)) return v.value;
  if (typeof v === 'string') return escapeHtml(v);
  if (typeof v === 'number' || typeof v === 'boolean') return escapeHtml(String(v));
  return '';
};

/** Tagged template: `html\`<b>${name}</b>\`` escapes `name`; nested `Html` and arrays of `Html` are inserted as-is. */
export function html(strings                      , ...values                 )       {
  let out = strings[0] ?? '';
  for (let i = 0; i < values.length; i++) out += render(values[i]) + (strings[i + 1] ?? '');
  return trusted(out);
}

export const join = (parts                 , sep = '')       => trusted(parts.map(render).filter((x) => x !== '').join(escapeHtml(sep)));
export const when = (cond         , then            , otherwise             )       => (cond ? then() : otherwise ? otherwise() : trusted(''));
export const toString = (h      )         => h.value;
export const empty       = trusted('');

/** Data attributes for delegated actions: `<button ${act('pos.add', { sku })}>`. Values are escaped. */
export function act(name        , data                                                                         = {})       {
  const attrs = Object.entries(data)
    .filter(([, v]) => v !== null && v !== undefined && v !== false)
    .map(([k, v]) => ` data-${k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}="${escapeHtml(String(v))}"`)
    .join('');
  return trusted(`data-act="${escapeHtml(name)}"${attrs}`);
}

/** Class list from conditional parts. */
export const cx = (...parts                                                )         => parts.filter(Boolean).join(' ');
