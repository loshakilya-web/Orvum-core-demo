/**
 * Presentation formatting only. Numbers arrive already computed by a data port; nothing here derives a business value.
 * The locale and time zone are explicit so the same value renders identically in every browser and in tests.
 */
                                                                                                                
export const DEFAULT_FORMAT                = { locale: 'en-GB', timeZone: 'Europe/Paris', currency: 'EUR' };

export function formatter(o                = DEFAULT_FORMAT) {
  const n0 = new Intl.NumberFormat(o.locale, { maximumFractionDigits: 0 });
  const n1 = new Intl.NumberFormat(o.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const n2 = new Intl.NumberFormat(o.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sym = o.currency === 'EUR' ? '€' : o.currency === 'GBP' ? '£' : o.currency === 'USD' ? '$' : o.currency + ' ';
  const bad = (v                           )                        => v === null || v === undefined || !Number.isFinite(v);
  const sign = (v        ) => (v < 0 ? '−' : '');
  return {
    money(v                           , decimals = 0)         { if (bad(v)) return '—'; return `${sign(v)}${sym}${(decimals ? n2 : n0).format(Math.abs(v))}`; },
    moneyShort(v                           )         {
      if (bad(v)) return '—'; const a = Math.abs(v);
      const s = a >= 1e6 ? n2.format(a / 1e6) + 'M' : a >= 1e4 ? n0.format(a / 1e3) + 'k' : a >= 1e3 ? n1.format(a / 1e3) + 'k' : n0.format(a);
      return `${sign(v)}${sym}${s}`;
    },
    num(v                           )         { return bad(v) ? '—' : `${v < 0 ? '−' : ''}${n0.format(Math.abs(v))}`; },
    pct(v                           , decimals = 1)         { if (bad(v)) return '—'; const t = (decimals ? n1 : n0).format(Math.abs(v * 100)); return `${/[1-9]/.test(t) ? sign(v) : ''}${t}%`; },
    /** percentage points, for differences between two ratios */
    pp(v                           )         { return bad(v) ? '—' : `${v >= 0 ? '+' : '−'}${n1.format(Math.abs(v * 100))} pp`; },
    change(v                           )         { return bad(v) ? '—' : `${v >= 0 ? '+' : '−'}${n1.format(Math.abs(v * 100))}%`; },
    date(ms        )         { return new Date(ms).toLocaleDateString(o.locale, { day: '2-digit', month: 'short', year: 'numeric', timeZone: o.timeZone }); },
    time(ms        )         { return new Date(ms).toLocaleString(o.locale, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: o.timeZone }); },
    clock(ms        )         { return new Date(ms).toLocaleTimeString(o.locale, { hour: '2-digit', minute: '2-digit', timeZone: o.timeZone }); },
  };
}
                                                     
export const fmt = formatter();
