/* ORVUM Platform — one shared Deep Dive shell for every module (DESIGN-CORE P-16, P-17, P-19).
   Include orvum-platform.css and this file, then call ORVUMPlatform.open({...}). See README.md.
   Design mockup only: synthetic data, nothing is posted, approved or sent. */
(function () {
  'use strict';
  var SCRIPT = document.currentScript && document.currentScript.src;
  var BASE = SCRIPT ? SCRIPT.slice(0, SCRIPT.lastIndexOf('/') + 1) : '';
  var LOGO = window.__ORVP_LOGO || (BASE + 'logo/orvum-lockup-horizontal-dark.svg');
  var ISSUE = 'https://github.com/loshakilya-web/millya-one/issues/';
  var root, cfg, st, opener, pop, menu, keyBound = false;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function link(t) { return esc(t).replace(/#(\d{2,5})/g, '<a href="' + ISSUE + '$1" target="_blank" rel="noopener">#$1</a>'); }
  function notSet(v) { return v == null || v === '' || v === '—' || v === '-' ? 'Not set' : v; }
  function plural(n) { return n + (n === 1 ? ' item' : ' items'); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  // ---------- values ----------
  var FMT = {
    eur: function (v) { return (v < 0 ? '−' : '') + '€' + Math.round(Math.abs(v)).toLocaleString('en-GB'); },
    eur2: function (v) { return (v < 0 ? '−' : '') + '€' + Math.abs(Number(v)).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); },
    int: function (v) { return (Math.round(v) < 0 ? '−' : '') + Math.abs(Math.round(v)).toLocaleString('en-GB'); },
    pct: function (v) { return (v < 0 ? '−' : '') + Math.abs(v * 100).toFixed(1) + '%'; },
    signeur: function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + '€' + Math.round(Math.abs(v)).toLocaleString('en-GB'); },
    signeur2: function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + '€' + Math.abs(Number(v)).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); },
    signpct: function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v * 100).toFixed(1) + '%'; },
    text: function (v) { return esc(v); }
  };
  // v1.2 — phone (≤600 px, P-04): the table becomes cards. Name (+ sub) on the first line, then up to 3 values:
  // kpi columns first, then the first numeric columns. Same data-i → same select/drill as the desktop table.
  function phoneCards(n, rows, C) {
    var num = C.slice(1).filter(function (c) { return c.fmt !== 'text'; });
    var txt = C.slice(1).filter(function (c) { return c.fmt === 'text'; });
    // kpi columns first, then numeric, then text columns fill the remaining slots (e.g. State / Money / Commitment)
    var pick = num.filter(function (c) { return c.kpi; }).concat(num.filter(function (c) { return !c.kpi; }), txt).slice(0, 3);
    var pairs = function (r) { return '<span class="kv">' + pick.map(function (c) { return '<span class="p"><span class="l">' + esc(c.l) + '</span> <span class="v">' + cell(r, c) + '</span></span>'; }).join('') + '</span>'; };
    return '<div class="orvp-cards" role="list">' + rows.map(function (x, i) {
      return '<button type="button" class="orvp-card" role="listitem" data-i="' + i + '" aria-selected="' + (i === st.sel) + '"><span class="nm">' + esc(x.r.lab) + (x.r.kids && x.r.kids.length ? '<span class="go" aria-hidden="true">›</span>' : '') + (x.r.sub ? '<span class="sub">' + esc(x.r.sub) + '</span>' : '') + '</span>' + pairs(x.r) + '</button>';
    }).join('') + '<div class="orvp-card tot" role="listitem"><span class="nm">Total · ' + esc(n.lab) + '</span>' + pairs(n) + '</div></div>';
  }
  function cols() {
    var c = ds().columns.filter(function (x) { return !(st.role === 'manager' && x.sensitive); });
    return c;
  }
  function val(row, c) {
    if (c.ratio) { var n = val(row, { k: c.ratio[0] }), d = val(row, { k: c.ratio[1] }); return d ? n / d - (c.ratio[2] || 0) : null; }
    if (row[c.k] !== undefined) return row[c.k];
    if (row.kids && row.kids.length && c.sum !== false) { var a = agg(row, c); return a.unk ? null : (a.any ? a.s : null); }
    return null;
  }
  // known sum and number of unknown children (v1.1): a parent is never the silent sum of only the known children
  function agg(row, c) { var s = 0, any = false, unk = 0; (row.kids || []).forEach(function (k) { var v = val(k, c); if (typeof v === 'number' && !isNaN(v)) { s += v; any = true; } else unk += (k.kids && k.kids.length ? Math.max(1, agg(k, c).unk) : 1); }); return { s: s, any: any, unk: unk }; }
  function cell(row, c) {
    var v = val(row, c);
    if (v === null || v === undefined || (typeof v === 'number' && isNaN(v))) {
      if (!c.ratio && c.sum !== false && row[c.k] === undefined && row.kids && row.kids.length) { var a = agg(row, c); if (a.unk && a.any && c.partial === 'atleast') return '<span class="na pa">≥ ' + (FMT[c.fmt || 'int'] || FMT.int)(a.s) + '<span class="u"> (' + a.unk + ' unknown)</span></span>'; if (a.unk) return '<span class="na" title="' + a.unk + ' unknown below">' + esc(c.empty || '—') + '</span>'; }
      return '<span class="na">' + esc(c.empty || '—') + '</span>';
    }
    var f = FMT[c.fmt || 'int'] || FMT.int, t = f(v);
    if ((c.fmt === 'signpct' || c.fmt === 'signeur' || c.fmt === 'signeur2') && v < 0) return '<span class="neg">' + t + '</span>';
    return t;
  }
  function unitOf(c) { return c.unit || ({ eur: '€', eur2: '€', signeur: '€', signeur2: '€', pct: '%', signpct: '%', int: c.k === 'units' ? 'units' : 'count' }[c.fmt || 'int']); }

  // ---------- state ----------
  function ds() { return cfg.datasets.filter(function (d) { return d.key === st.ds; })[0] || cfg.datasets[0]; }
  function rootRow() { var d = ds(); if (d._root) return d._root; var r = { lab: d.rootLabel || (cfg.company && cfg.company !== '—' ? cfg.company : '') || d.label, kids: d.rows || [] };
    // v1.2 — datasets[].total = {colKey: value, …}: the root/total row's own values (declared totals, sum:false columns).
    // A declared value on a summable column is still checked by Σ against its rows.
    if (d.total) Object.keys(d.total).forEach(function (k) { if (k !== 'lab' && k !== 'kids') r[k] = d.total[k]; });
    return (d._root = r); }
  function unavailable() { var d = ds(); return d.status && d.status.state === 'unavailable'; }
  function eff(k) { var d = ds(); return d[k] != null && d[k] !== '' ? d[k] : st[k]; }   // per-dataset period / asOf override (v1.1)
  function rdy() { var a = (cfg.readiness || []).slice(), b = ds().readiness || []; b.forEach(function (x) { if (!a.some(function (y) { return y.element === x.element; })) a.push(x); }); return a; }
  function isEmpty() { var d = ds(); return unavailable() || !d.rows || !d.rows.length || cfg.emptyTenant === true; }
  function node() { var n = rootRow(); st.path.forEach(function (i) { n = n.kids[i]; }); return n; }
  function rowsNow() {
    var n = node(), q = st.q.trim().toLowerCase(), r = n.kids.map(function (k, i) { return { r: k, i: i }; });
    if (q) r = r.filter(function (x) { return (x.r.lab + ' ' + (x.r.sub || '')).toLowerCase().indexOf(q) >= 0; });
    if (st.sort) { var c = cols().filter(function (x) { return x.k === st.sort.k; })[0]; if (c) r.sort(function (a, b) { var va = val(a.r, c), vb = val(b.r, c); if (c.fmt === 'text') { va = String(va); vb = String(vb); return st.sort.d * va.localeCompare(vb); } return st.sort.d * ((va || 0) - (vb || 0)); }); }
    return r;
  }
  // Σ check: for every summable numeric column, children add up to the parent at every level
  var uncheck = [], unkN = {};
  function sigma() {
    var bad = []; uncheck = []; unkN = {};
    (function walk(n, p) {
      if (!n.kids || !n.kids.length) return;
      ds().columns.forEach(function (c) {
        if (c.ratio || c.sum === false || c.fmt === 'text') return;
        var a = agg(n, c);
        if (a.unk) { if (uncheck.indexOf(c.l) < 0) { uncheck.push(c.l); unkN[c.l] = a.unk; } else unkN[c.l] = Math.max(unkN[c.l], a.unk); return; }
        if (n[c.k] === undefined) return;
        if (Math.abs(a.s - n[c.k]) > 0.005) bad.push(p + ' · ' + c.l);
      });
      n.kids.forEach(function (k) { walk(k, p + ' › ' + k.lab); });
    })(rootRow(), rootRow().lab);
    return bad;
  }

  // ---------- render ----------
  function build() {
    root = el('div', 'orvp'); root.id = 'orvp-root';
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'ORVUM Platform');
    root.innerHTML =
      '<header class="orvp-top">' +
        '<span class="orvp-logo"><img src="' + LOGO + '" alt="ORVUM"></span>' +
        '<span class="orvp-tag" title="ORVUM Platform"><i class="orvp-orb" aria-hidden="true"></i><span class="w">ORVUM Platform</span></span>' +
        '<button type="button" class="orvp-rdy" data-a="rdy" aria-expanded="false"></button>' +
        '<span class="orvp-sp"></span>' +
        '<button type="button" class="orvp-pick" data-pick="company"><span>Company</span><b></b>▾</button>' +
        '<button type="button" class="orvp-pick" data-pick="season"><span>Season</span><b></b>▾</button>' +
        '<button type="button" class="orvp-pick" data-pick="period"><span>Period</span><b></b>▾</button>' +
        '<span class="orvp-seg" role="group" aria-label="View"><button type="button" data-v="t">Table</button><button type="button" data-v="c">Chart</button></span>' +
        '<input class="orvp-q" type="search" placeholder="Filter rows…" aria-label="Filter rows">' +
        '<button type="button" class="orvp-btn csv" data-a="csv" aria-label="Export CSV"><span class="l">Export CSV</span><span class="s">CSV</span></button>' +
        '<button type="button" class="orvp-btn orvp-x" data-a="close">Back to Core <kbd>Esc</kbd></button>' +
      '</header>' +
      '<nav class="orvp-rail" aria-label="Modules"></nav>' +
      '<main class="orvp-main"><div class="orvp-head"></div><div class="orvp-grid"></div><div class="orvp-foot"></div></main>' +
      '<aside class="orvp-insp" aria-label="Inspector"></aside>';
    document.body.appendChild(root);
    pop = el('div', 'orvp-pop'); pop.id = 'orvp-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Not built yet'); document.body.appendChild(pop);
    menu = el('div', 'orvp-pop orvp-menu'); menu.id = 'orvp-menu'; menu.setAttribute('role', 'menu'); document.body.appendChild(menu);

    root.addEventListener('click', onClick);
    root.querySelector('.orvp-q').addEventListener('input', function (e) { st.q = e.target.value; st.sel = -1; render(); });
    pop.addEventListener('click', function (e) { if (e.target.closest('[data-a="rdyx"]')) closePop(); });
    menu.addEventListener('click', function (e) {
      var b = e.target.closest('[data-o]'); if (!b) return;
      var k = menu.dataset.k, v = b.dataset.o; st[k] = v; closeMenu();
      if (cfg.onPick) { var r = cfg.onPick(k, v, api()); if (r && r.datasets) { cfg.datasets = r.datasets; st.path = []; st.sel = -1; } }
      render();
    });
    document.addEventListener('click', function (e) {
      if (pop.classList.contains('on') && !pop.contains(e.target) && !e.target.closest('.orvp-rdy')) closePop();
      if (menu.classList.contains('on') && !menu.contains(e.target) && !e.target.closest('.orvp-pick')) closeMenu();
    });
    if (!keyBound) { keyBound = true; window.addEventListener('keydown', onKey, true); }
  }

  function render() {
    var d = ds(), n = node(), C = cols(), EMPTY = isEmpty();
    // top bar
    var R = rdy();
    root.querySelector('.orvp-rdy').innerHTML = '<i class="dot" aria-hidden="true"></i><span class="l">Mockup · ' + plural(R.length) + ' not built yet</span><span class="s">' + R.length + '<span class="t"> not built</span></span><span aria-hidden="true">ⓘ</span>';
    root.querySelector('.orvp-rdy').setAttribute('aria-label', 'Mockup: ' + plural(R.length) + ' not built yet — show the list with their issues');
    root.querySelector('.orvp-rdy').hidden = !R.length;
    ['company', 'season', 'period'].forEach(function (k) { root.querySelector('[data-pick="' + k + '"] b').textContent = notSet(eff(k)); });
    root.querySelectorAll('[data-v]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === st.view)); });
    // rail
    var rail = '<div class="orvp-rh">Modules</div>' + (st.role === 'manager' && st.store ? '<div class="orvp-rs">' + esc(st.store) + ' only</div>' : '') +
      cfg.datasets.map(function (x) { var un = x.status && x.status.state === 'unavailable'; return '<button type="button" data-ds="' + esc(x.key) + '" aria-current="' + (x.key === st.ds) + '"' + (un ? ' class="un"' : '') + '><span>' + esc(x.label) + (un ? '<em>Not available yet' + (x.status.why ? ' · ' + esc(x.status.why) : '') + '</em>' : '') + '</span><small>' + esc(un ? '' : (x.count || '')) + '</small></button>'; }).join('');
    if (cfg.later && cfg.later.length) rail += '<div class="orvp-rh">Not drawn yet</div>' + cfg.later.map(function (x) { return '<button type="button" disabled><span>' + esc(x) + '</span><small>later</small></button>'; }).join('');
    root.querySelector('.orvp-rail').innerHTML = rail;
    // head: drill path + KPIs of the current node
    var crumbs = [rootRow()].concat((function () { var a = [], m = rootRow(); st.path.forEach(function (i) { m = m.kids[i]; a.push(m); }); return a; })());
    var lv = d.levels || [];
    var k4 = C.filter(function (c) { return c.kpi; }).slice(0, 4);
    root.querySelector('.orvp-head').innerHTML =
      '<div><nav class="orvp-crumbs" aria-label="Drill path">' + crumbs.map(function (c, i) { return (i ? '<span>›</span>' : '') + '<button type="button" data-crumb="' + i + '">' + esc(c.lab) + '</button>'; }).join('') + '</nav>' +
      '<h2 class="orvp-h1">' + esc(notSet(n.lab)) + '</h2><div class="orvp-sub">' + (EMPTY ? esc(unavailable() ? 'Not available yet' : (n.sub || 'No data yet')) : esc(n.sub || '') + (n.sub ? ' · ' : '') + n.kids.length + (n.kids.length === 1 ? ' row' : ' rows') + (lv[st.path.length + 1] ? ' · ' + esc(lv[st.path.length + 1]) : '') + ' · click a row to select it, again to open it' + (st.path.length ? ' · ← back' : '')) + '</div>' + (function () { var nt = d.note; if (nt && typeof nt === 'object') nt = Array.isArray(nt) ? nt[st.path.length] : nt[st.path.length]; return nt && !EMPTY ? '<div class="orvp-dnote">' + esc(nt) + '</div>' : ''; })() + '</div>' +
      (k4.length && !EMPTY ? '<div class="orvp-kpis">' + k4.map(function (c) { return '<div><span>' + esc(c.l) + '</span><b>' + cell(n, c) + '</b></div>'; }).join('') + '</div>' : '');
    // grid
    var rows = rowsNow(), g = root.querySelector('.orvp-grid');
    if (st.sel >= rows.length) st.sel = -1;
    if (EMPTY) { var E = unavailable() ? { title: 'Not available yet', why: (d.status.why ? 'Available ' + d.status.why + '. ' : '') + 'Until then nothing is shown here — not zeros.' } : (d.empty || cfg.empty || {}); g.innerHTML = '<div class="orvp-empty"><b>' + esc(E.title || 'No data yet') + '</b><p>' + esc(E.why || 'Nothing has been recorded for this selection yet. Missing data is shown as missing, never as zero.') + '</p>' + (E.action ? '<button type="button" class="orvp-btn" data-a="empty">' + esc(E.action.label) + '</button>' : '') + (E.link ? '<button type="button" class="orvp-lnk" data-a="emptylink">' + esc(E.link.label) + '</button>' : '') + '</div>'; }
    else if (!n.kids.length) g.innerHTML = '<div class="orvp-chart"><div class="orvp-note">This line has no rows below it. Its record is in the Inspector →</div></div>';
    else if (st.view === 'c') g.innerHTML = chart(n, rows);
    else g.innerHTML = '<table><thead><tr>' + C.map(function (c, j) { var s = st.sort && st.sort.k === c.k ? (st.sort.d > 0 ? ' ▲' : ' ▼') : ''; return '<th scope="col" data-sort="' + c.k + '" aria-sort="' + (s ? (st.sort.d > 0 ? 'ascending' : 'descending') : 'none') + '">' + esc(j === 0 ? (lv[st.path.length + 1] || c.l) : c.l) + s + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (x, i) { return '<tr data-i="' + i + '" tabindex="0" aria-selected="' + (i === st.sel) + '">' + C.map(function (c, j) { return j === 0 ? '<td class="tx"><span class="tw" title="' + esc(x.r.lab + (x.r.sub ? ' · ' + x.r.sub : '')) + '">' + esc(x.r.lab) + (x.r.kids && x.r.kids.length ? '<span class="go" aria-hidden="true">›</span>' : '') + (x.r.sub ? '<span class="sub">' + esc(x.r.sub) + '</span>' : '') + '</span></td>' : (c.fmt === 'text' ? '<td class="tx"><span class="tw" title="' + esc(val(x.r, c) == null ? '' : val(x.r, c)) + '">' + cell(x.r, c) + '</span></td>' : '<td>' + cell(x.r, c) + '</td>'); }).join('') + '</tr>'; }).join('') +
      '<tr class="tot"><td>Total · ' + esc(n.lab) + '</td>' + C.slice(1).map(function (c) { return '<td>' + cell(n, c) + '</td>'; }).join('') + '</tr></tbody></table>' + phoneCards(n, rows, C);
    // v1.2 — if a wide table still overflows, show a right-edge fade and "scroll →"
    requestAnimationFrame(function () { var tb = g.querySelector('table'); var o = !!(tb && tb.offsetParent && g.scrollWidth > g.clientWidth + 2); g.classList.toggle('ovf', o); g.classList.toggle('end', o && g.scrollLeft + g.clientWidth >= g.scrollWidth - 2); if (o && !g._sc) { g._sc = 1; g.addEventListener('scroll', function () { g.classList.toggle('end', g.scrollLeft + g.clientWidth >= g.scrollWidth - 2); }); } });
    // footer: Σ check, as-of
    var bad = EMPTY ? [] : sigma();
    root.querySelector('.orvp-foot').innerHTML = '<span>Rows add up: ' + (EMPTY ? '<span class="m">nothing to check yet</span>' : bad.length ? '<span class="bad">mismatch · ' + esc(bad[0]) + '</span>' : '<span class="ok">Σ children = parent at every level ✓</span>' + (uncheck.length ? ' <span class="warnx">· not checkable: ' + uncheck.map(function (l) { return esc(l) + ' (' + unkN[l] + ' unknown)'; }).join(', ') + '</span>' : '')) + '</span>' +
      '<span class="m">Ratios recomputed from sums, never averaged</span><span class="m">As of ' + esc(notSet(eff('asOf'))) + ' · synthetic data · read-only</span>';
    inspector(rows);
  }

  function chart(n, rows) {
    var C = cols().filter(function (c) { return c.fmt !== 'text'; }), k = st.chartKey && C.some(function (c) { return c.k === st.chartKey; }) ? st.chartKey : (C[0] && C[0].k), c = C.filter(function (x) { return x.k === k; })[0];
    if (!c) return '<div class="orvp-chart"><div class="orvp-note">No measure to chart.</div></div>';
    var list = rows.slice().sort(function (a, b) { return (val(b.r, c) || 0) - (val(a.r, c) || 0); });
    var mx = Math.max.apply(0, list.map(function (x) { return Math.abs(val(x.r, c) || 0); })) || 1, anyNeg = list.some(function (x) { return (val(x.r, c) || 0) < 0; });
    return '<div class="orvp-chart"><div><div class="orvp-ct">' + esc(c.l) + ' · ' + esc(unitOf(c)) + ' · ' + esc([eff('season'), eff('period')].filter(Boolean).join(' · ')) + '</div>' +
      '<div class="orvp-cb">Basis: ' + esc(ds().basis || 'source records') + (st.role === 'manager' && st.store && String(ds().basis || '').indexOf(st.store) < 0 ? ' · ' + esc(st.store) + ' only' : '') + ' · as of ' + esc(notSet(eff('asOf'))) + ' · synthetic</div></div>' +
      '<div class="orvp-lg"><span><i class="orvp-sw"></i>Actual, largest first</span>' + (anyNeg ? '<span><i class="orvp-sw n"></i>Below zero</span>' : '') + '<span class="hint">Click a bar to select it, again to open the next level</span></div>' +
      '<div class="orvp-meas" role="group" aria-label="Measure">' + C.map(function (x) { return '<button type="button" data-ck="' + x.k + '" aria-pressed="' + (x.k === k) + '">' + esc(x.l) + '</button>'; }).join('') + '</div>' +
      '<div class="orvp-bars">' + list.map(function (x) { var v = val(x.r, c) || 0, i = rows.indexOf(x); return '<button type="button" class="orvp-bar" data-i="' + i + '" aria-pressed="' + (i === st.sel) + '"><span class="nm">' + esc(x.r.lab) + '</span><span class="tr"><i class="' + (v < 0 ? 'n' : '') + '" style="width:' + (Math.abs(v) / mx * 100).toFixed(1) + '%"></i></span><span class="vl">' + cell(x.r, c) + '</span></button>'; }).join('') + '</div></div>';
  }

  function inspector(rows) {
    if (isEmpty()) { root.querySelector('.orvp-insp').innerHTML = '<div><div class="orvp-ik">Selection</div><div class="orvp-it">No data yet</div></div><div class="orvp-note">Sources, calculation and history appear here once the first records arrive.</div>'; return; }
    var C = cols(), x = st.sel >= 0 ? rows[st.sel] : null, r = x ? x.r : node(), I = r.inspector || ds().inspector || cfg.inspector || {};
    var tab = st.tab || 'sources', body = '';
    if (tab === 'sources') body = (I.sources || []).map(function (s) { return '<div class="orvp-src"><b>' + esc(s.name) + '</b><small>' + esc(s.detail || '') + '</small><em class="' + (s.state === 'stale' || s.state === 'unknown' ? 'warn' : '') + '">' + esc(s.state || '') + '</em></div>'; }).join('') || '<div class="orvp-note">No source listed.</div>';
    if (tab === 'calc') body = Array.isArray(I.calculation) ? '<dl class="orvp-calc">' + I.calculation.map(function (l) { var nw = String(l.label == null ? '' : l.label).trim().split(/\s+/).length <= 6; return '<dt class="' + (l.emph ? 'e' : '') + (nw ? ' nw' : '') + '">' + esc(l.label) + '</dt><dd' + (l.emph ? ' class="e"' : '') + '>' + esc(l.value == null ? '' : l.value) + '</dd>'; }).join('') + '</dl>' : '<div class="orvp-note orvp-calct">' + esc(I.calculation || 'Each total is the sum of its rows. Ratios are recomputed from sums, never averaged.') + '</div>';
    if (tab === 'hist') body = (I.history || []).map(function (h) { return '<div class="orvp-src"><b>' + esc(h.what) + '</b><small>' + esc(h.when || '') + (h.who ? ' · ' + esc(h.who) : '') + '</small><em></em></div>'; }).join('') || '<div class="orvp-note">No history yet.</div>';
    root.querySelector('.orvp-insp').innerHTML = '<div><div class="orvp-ik">' + esc(x ? ((ds().levels || [])[st.path.length + 1] || 'Row') : 'Selection') + '</div><div class="orvp-it">' + esc(r.lab) + '</div>' + (r.sub ? '<div class="orvp-note">' + esc(r.sub) + '</div>' : '') + '</div>' +
      '<dl class="orvp-kv">' + C.slice(1).map(function (c) { return '<dt>' + esc(c.l) + '</dt><dd>' + cell(r, c) + '</dd>'; }).join('') + '</dl>' +
      '<div class="orvp-tabs" role="tablist"><button type="button" role="tab" data-tab="sources" aria-selected="' + (tab === 'sources') + '">Sources</button><button type="button" role="tab" data-tab="calc" aria-selected="' + (tab === 'calc') + '">Calculation</button><button type="button" role="tab" data-tab="hist" aria-selected="' + (tab === 'hist') + '">History</button></div>' +
      body + '<div class="orvp-note">Missing data shows as missing, not zero.' + (st.role === 'manager' ? '<br>No cost or margin for this role.' : '') + '</div>';
  }

  // ---------- interaction ----------
  function select(i) { var rows = rowsNow(); if (i === st.sel && rows[i] && rows[i].r.kids && rows[i].r.kids.length) { st.path.push(rows[i].i); st.sel = -1; st.q = ''; root.querySelector('.orvp-q').value = ''; } else st.sel = i; render(); }
  function onClick(e) {
    var t = e.target, b;
    if ((b = t.closest('[data-a="close"]'))) return close();
    if ((b = t.closest('[data-a="rdy"]'))) return pop.classList.contains('on') ? closePop() : openPop(b);
    if ((b = t.closest('[data-a="csv"]'))) return csv();
    if ((b = t.closest('[data-a="empty"]'))) { var E1 = ds().empty || cfg.empty || {}; if (E1.action && E1.action.onClick) E1.action.onClick(api()); return; }
    if ((b = t.closest('[data-a="emptylink"]'))) { var E2 = ds().empty || cfg.empty || {}; if (E2.link && E2.link.onClick) E2.link.onClick(api()); return; }
    if ((b = t.closest('[data-pick]'))) return openMenu(b);
    if ((b = t.closest('[data-v]'))) { st.view = b.dataset.v; st.sel = -1; return render(); }
    if ((b = t.closest('[data-ds]'))) { st.ds = b.dataset.ds; st.path = []; st.sel = -1; st.sort = null; return render(); }
    if ((b = t.closest('[data-crumb]'))) { st.path = st.path.slice(0, +b.dataset.crumb); st.sel = -1; return render(); }
    if ((b = t.closest('[data-sort]'))) { var k = b.dataset.sort; st.sort = st.sort && st.sort.k === k ? { k: k, d: -st.sort.d } : { k: k, d: -1 }; return render(); }
    if ((b = t.closest('[data-ck]'))) { st.chartKey = b.dataset.ck; return render(); }
    if ((b = t.closest('[data-tab]'))) { st.tab = b.dataset.tab; return render(); }
    if ((b = t.closest('[data-i]'))) return select(+b.dataset.i);
  }
  function onKey(e) {
    if (!root || !root.classList.contains('on')) return;
    if (e.key === 'Escape') {
      e.stopImmediatePropagation(); e.preventDefault();
      if (pop.classList.contains('on')) return closePop();
      if (menu.classList.contains('on')) return closeMenu();
      return close();
    }
    var tr = document.activeElement && document.activeElement.closest && document.activeElement.closest('tr[data-i]');
    if (e.key === 'Enter' && tr) { e.preventDefault(); select(+tr.dataset.i); }
    if (e.key === 'Backspace' && st.path.length && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); st.path.pop(); st.sel = -1; render(); }
  }
  function openPop(b) {
    var R = rdy();
    pop.innerHTML = '<div class="rh"><div><b>Mockup · ' + plural(R.length) + ' not built yet</b><small>Each element and its development ticket (C-06). Esc closes.</small></div><button type="button" class="orvp-x" data-a="rdyx" aria-label="Close">✕</button></div><ul>' +
      R.map(function (x) { return '<li><span>' + esc(x.element) + '</span><span>' + link(x.issue) + '</span></li>'; }).join('') + '</ul>';
    var r = b.getBoundingClientRect(); pop.style.top = (r.bottom + 8) + 'px'; pop.style.left = Math.max(12, Math.min(r.left, innerWidth - 632)) + 'px'; pop.style.width = 'min(620px, calc(100vw - 24px))';
    pop.classList.add('on'); b.setAttribute('aria-expanded', 'true'); pop.querySelector('.orvp-x').focus();
  }
  function closePop() { pop.classList.remove('on'); var b = root.querySelector('.orvp-rdy'); b.setAttribute('aria-expanded', 'false'); b.focus(); }
  function openMenu(b) {
    var k = b.dataset.pick, o = (cfg.pickers && cfg.pickers[k]) || [st[k]];
    menu.dataset.k = k; menu.innerHTML = o.map(function (v) { return '<button type="button" role="menuitemradio" data-o="' + esc(v) + '" aria-checked="' + (v === st[k]) + '">' + esc(v) + '</button>'; }).join('');
    var r = b.getBoundingClientRect(); menu.style.top = (r.bottom + 6) + 'px'; menu.style.left = Math.min(r.left, innerWidth - 220) + 'px'; menu.classList.add('on'); var f = menu.querySelector('button'); if (f) f.focus();
  }
  function closeMenu() { menu.classList.remove('on'); }
  function csv() {
    var C = cols(), rows = rowsNow(), q = function (s) { s = String(s == null ? '' : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    var txt = [C.map(function (c) { return q(c.l); }).join(',')].concat(rows.map(function (x) { return C.map(function (c, j) { if (j === 0) return q(x.r.lab); var v = val(x.r, c); return v == null ? '' : v; }).join(','); })).join('\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/csv' })); a.download = (cfg.module || 'orvum') + '-' + st.ds + '.csv'; document.body.appendChild(a); a.click(); a.remove();
  }
  function refuse(msg) {
    var r = el('div', 'orvp-refuse', esc(msg)); r.id = 'orvp-refuse'; var old = document.getElementById('orvp-refuse'); if (old) old.remove(); r.setAttribute('role', 'status'); document.body.appendChild(r); setTimeout(function () { r.remove(); }, 3600);
  }

  function findPath(n, id) {
    var out = null;
    (function walk(m, p) { if (out || !m.kids) return; m.kids.forEach(function (k, i) { if (out) return; if (k.id === id || k.lab === id) out = p.concat(i); else walk(k, p.concat(i)); }); })(n, []);
    return out;
  }

  // ---------- public API ----------
  function api() { return { state: st, render: render, close: close }; }
  function open(c) {
    if (!c || !c.datasets || !c.datasets.length) throw new Error('ORVUMPlatform.open: datasets required');
    if (c.role === 'advisor' || c.role === 'seller') { refuse(c.refuseText || 'Deep Dive is available to the store manager and the owner.'); return false; }
    cfg = c; opener = document.activeElement;
    st = { ds: c.dataset || c.datasets[0].key, path: (c.path || []).slice(), sel: -1, view: c.view || 't', q: '', sort: null, chartKey: null, tab: ({ history: 'hist', hist: 'hist', calc: 'calc', calculation: 'calc' })[c.inspectorTab] || 'sources',
      role: c.role || 'owner', store: c.store, company: c.company, season: c.season, period: c.period, asOf: c.asOf };
    // preselected row: path array to the row, or a row id/label; open its parent level with the row selected
    var target = null;
    if (Array.isArray(c.select)) target = c.select.slice();
    else if (c.select != null) target = findPath(rootRow(), c.select);
    if (!target && st.path.length) { var p0 = rootRow(), ok = true; st.path.forEach(function (i) { if (ok && p0.kids && p0.kids[i]) p0 = p0.kids[i]; else ok = false; }); if (ok && (!p0.kids || !p0.kids.length)) target = st.path.slice(); }
    if (target && target.length) { st.path = target.slice(0, -1); st.sel = target[target.length - 1]; }
    if (!root) build();
    root.querySelector('.orvp-q').value = '';
    render();
    requestAnimationFrame(function () { root.classList.add('on'); root.querySelector('[data-a="close"]').focus(); if (c.openReadiness && rdy().length) openPop(root.querySelector('.orvp-rdy')); });
    document.documentElement.style.overflow = 'hidden';
    return true;
  }
  function close() {
    if (!root || !root.classList.contains('on')) return;
    closePop(); closeMenu(); root.classList.remove('on'); document.documentElement.style.overflow = '';
    if (cfg && cfg.onClose) cfg.onClose(api());
    if (opener && opener.focus) try { opener.focus(); } catch (_) {}
  }
  window.ORVUMPlatform = { open: open, close: close, isOpen: function () { return !!(root && root.classList.contains('on')); }, version: '1.1 · DESIGN-CORE v3.8' };
})();
