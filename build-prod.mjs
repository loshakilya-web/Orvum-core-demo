// Production build for www.orvum.com (project orvum-core-demo). Owner approval: 8 Nov 2026, 17:36.
//
// 1. The current production Build Output (dpl_FFrzKgKnmhcQqq7K3z44CyG9TMc1) is copied unchanged from prod-output/:
//    the demo lambda, demo.orvum.com, the PIN gate, /privacy, robots, sitemap and verification files stay as they are.
// 2. The production first screen becomes /hero.html. Every change to it is listed below and is applied by exact match;
//    the build fails if a match is not found exactly once or if a production source has changed.
//    Its changed scripts go to the new folder /site/v5/, so the files used by demo.orvum.com are not touched.
// 3. static/index.html becomes the new public page. Its <head> keeps the production SEO head (title, description,
//    canonical, robots index/follow, Open Graph, Twitter, icons, manifest, JSON-LD).
// 4. config.json gets two routes: /hero.html may be framed by the same origin only and is not indexed on its own;
//    "/" serves the new static page (it was answered by the demo function's copy of the old page).
// 5. Phones and tablets: /site/v5/hero-scroll.js — only the page scrolls, the hero follows it (8 Nov, 21:43).
// 6. Founder section without company names (9 Nov).
// 7. Front-end review of 8 Nov: readable Contact button on slow devices; the demo card's buttons say they are a preview.
// 8. Request form (owner, 9 Nov): Contact section form -> function /api/lead (stores the request, emails the team);
//    the hero's Contact buttons lead to it. New /terms page; /privacy updated for the form.
//    Only when variant.json says {"form": true}. With {"form": false} (owner, 9 Nov 10:39, option A) the page has
//    items 1-7 only: no form, no /api/lead, no /terms, /privacy unchanged from production.
// 9. Legal pages without the form (owner, 9 Nov 11:07): {"form": false, "legal": true} publishes /terms and the new
//    /privacy (operator LOSHAK & CO LTD, GDPR information) in the version without the form; the form comes with Resend.
// 10. The hero globe pauses while the hero is off screen (hero-scroll.js, all sizes; 9 Nov, lag report).
// 11. Content brief (owner, 9 Nov 22:46): hero headline, value line and buttons ("Explore a retail decision" leads to Section 01);
//     Section 01 shows three decisions in tabs (showroom OTB, ready-goods release, in-season stock) with an "Only the visible
//     surface" note; Section 03 groups the chain by role; Section 04 names the ready-goods decision; new Founder text; the demo
//     gate says why the demo is private and how to ask for a code. Blocks come from public/patches/ and replace exact matches.
// 12. SEO (owner, 10 Nov 00:51): the production site is a public SEO asset — index, follow, no noindex on public pages.
//     Only test versions and private sections are closed: preview builds send X-Robots-Tag noindex on every response;
//     demo.orvum.com, /app/, /api/ and the old /site/ copies stay closed as before. The sitemap lists /, /privacy and /terms.
// 13. Final edits (owner, 10 Nov 00:58): one-line hero value on laptops too; 01A 12.5% and OTB wording; 01B net cash after VAT and
//     settlement; Trust permissions per FND-AUTH-001; "In the designed workflow" before every after-approval note.
// 14. Re-check (10 Nov): old addresses /solutions/*, /trust, /company redirect to their sections; labels and their text are
//     separated by a space in the page source, so search snippets and screen readers do not glue the words together.
// 15. Brand tone (owner, 10 Nov 17:52; decision #930): brands are partners — section 01A speaks of a joint season plan, not quotas
//     and negotiation; figures and the recommendation are unchanged (texts in public/patches/, one hero line here).
// 16. Section 01 easier to read (owner, 10 Nov 23:04): each tab shows the situation / the usual way / with ORVUM as three
//     short lines, the recommendation as a short headline plus one row per action, and each evidence line led by its figure.
//     Figures and recommendations unchanged.
// 17. Section 01 shorter (owner, 12 Nov 01:27): one-line setting, short recommendation, four evidence figures; the details,
//     alternatives, consequences and the 4-step flow open on request. Figures and recommendations unchanged.
// 18. Laptop fit (owner, 22 Nov 22:56, MacBook Pro): on desktop windows up to 1919 px wide or 1000 px high the hero modules,
//     their text and the header are smaller, AI Agents sits higher so it no longer covers the globe, and the long value
//     paragraph stays for large displays only; on laptop windows (1100-1919 px wide, up to 1050 px high) the page below the
//     hero is shown at 86% so each section fits the screen. Phones, tablets and large monitors are unchanged.
// The build fails if any other file differs from production.
import { cpSync, readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';

const OUT = '.vercel/output';
const VARIANT = JSON.parse(readFileSync('variant.json', 'utf8'));
const FORM = VARIANT.form === true, LEGAL = FORM || VARIANT.legal === true;
console.log('variant: form', FORM, 'legal', LEGAL);
// production or a test version? Never guess: an unknown environment could ship noindex to production or index a test version
const ENV = process.env.VERCEL_ENV;
if (!['production', 'preview', 'development'].includes(ENV)) throw new Error(`VERCEL_ENV is "${ENV}": cannot tell production from a test version`);
console.log('VERCEL_ENV', ENV);
const sha1 = (b) => createHash('sha1').update(b).digest('hex');
function source(path, expected) {
  const b = readFileSync(path);
  if (sha1(b) !== expected) throw new Error(`production source changed: ${path} ${sha1(b)}`);
  return b.toString('utf8');
}
function once(text, from, to, label) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`${label}: expected exactly one match, found ${n}`);
  return text.replace(from, to);
}
function count(text, from, to, n, label) {
  const k = text.split(from).length - 1;
  if (k !== n) throw new Error(`${label}: expected ${n} matches, found ${k}`);
  return text.split(from).join(to);
}

rmSync(OUT, { recursive: true, force: true });
cpSync('prod-output', OUT, { recursive: true });

// ── hero.html (from the production page) ──
const PROD_INDEX = source(`${OUT}/static/index.html`, '29fbf15886524cf3e8fc58be6f40591a19a65dcb');
let html = PROD_INDEX;
const MODULES = [
  ['Plan · Act with your approval · Monitor', 'Explain · Recommend · Act with approval'],      // AI Agents
  ['OTB · Assortment · Intake', 'Demand · Buying capital · Better decisions'],                 // Buying
  ['Stock · Availability · Allocation', 'Stock truth · Availability · Capital recovery'],      // Inventory
  ['Sales · Staff · Performance', 'Sales · Returns · Connected operations'],                    // Stores & POS
  ['Teams · Commissions · Training', 'Team intelligence · Tasks · Permissions'],               // People
  ['Strategy · Markdown · Margin', 'Margin · Markdown timing · Recovery'],                     // Pricing
  ['Clients · Engagement · Clienteling', 'Customer insight · Clienteling · Loyalty'],          // CRM
  ['P&amp;L · Cashflow · Profitability', 'Commitments · Cash flow · True profit'],             // Finance
  ['Demand · Sell-through · Forecast', 'Performance drivers · Risks · Forecasts'],             // Analytics
  ['Demand · Assortment · Replenishment', 'Demand · Deliveries · Replenishment'],              // Planning
  ['Sell-through · Replenishment · Joint plans', 'Shared insights · Joint planning · Control'], // Brand partners (Planned)
];
for (const [from, to] of MODULES) html = once(html, `<p class="sub">${from}</p>`, `<p class="sub">${to}</p>`, from);

html = once(html,
  '    <p class="purpose rv" data-at="3.85">Designed to connect sales, buying, customers and finance — helping retailers and their brand partners make better decisions and grow profitably.</p>\n',
  '    <p class="purpose rv" data-at="3.85">Know where profit is made and how cash moves fastest — before capital is committed.</p>\n' +
  '    <p class="purpose purpose-more rv" data-at="3.95">Connect buying budgets (OTB), ready-goods releases, inventory, client demand and cash obligations in one operating truth. See what is truly profitable for your business — from the season plan with each brand to which supplier invoices to release first — and approve decisions with the evidence behind every line.</p>\n',
  'purpose line');
// hero headline (owner brief, 9 Nov): the system is the headline, the Intelligence Core line moves above it
html = once(html, '<p class="kicker rv" data-at="3.1">The AI-native Retail Operating System</p>', '<p class="kicker rv" data-at="3.1">The Intelligence Core for Retail</p>', 'hero kicker');
html = once(html, '<h1 class="claim"><span class="rv" data-at="3.35">The Intelligence Core</span> <span class="rv" data-at="3.55">for Retail.</span></h1>',
  '<h1 class="claim"><span class="rv" data-at="3.35">The AI-native Retail</span> <span class="rv" data-at="3.55">Operating System.</span></h1>', 'hero claim');
// hero buttons: 1 Explore a retail decision (scrolls the page to Section 01, no code needed), 2 Enter private demo, 3 Contact ORVUM
const EXPLORE = '<a class="btn primary" href="/#decision" data-go="decision">Explore a retail decision ↓</a>';
html = once(html, '<nav class="cta cta-d rv" data-at="3.6" aria-label="Next steps"><button type="button" class="btn demo" data-demo>',
  `<nav class="cta cta-d rv" data-at="3.6" aria-label="Next steps">${EXPLORE}<button type="button" class="btn demo" data-demo>`, 'desktop buttons start');
html = once(html, 'Enter demo</button><a class="btn" href="/platform" data-go="platform">Explore the platform</a><a class="btn primary" href="/contact" data-go="contact">Contact ORVUM</a></nav>',
  'Enter private demo</button><a class="btn" href="/contact" data-go="contact">Contact ORVUM</a></nav>', 'desktop buttons');
html = once(html, '<div class="cta cta-m rv" data-at="4.0"><button type="button" class="btn demo" data-demo>',
  `<div class="cta cta-m rv" data-at="4.0">${EXPLORE}<button type="button" class="btn demo" data-demo>`, 'mobile buttons start');
html = once(html, 'Enter demo</button><a class="btn primary" href="/contact" data-go="contact">Contact ORVUM</a><a class="btn" href="/platform" data-go="platform">Explore the platform</a></div>',
  'Enter private demo</button><a class="btn" href="/contact" data-go="contact">Contact ORVUM</a></div>', 'mobile buttons');
// demo gate: why the demo is private, and how to ask for a code
html = once(html, 'This is a demo gate, not production security.</p>\n  </div>\n</div>\n<div id="contact"',
  'This is a demo gate, not production security.</p>\n' +
  '    <div class="gate-why"><p class="gate-wk">Why is the demo private?</p><p>The public site shows three core decisions. The private demo shows the working prototype, while deeper modules and our next-stage product roadmap are shared strictly in person, under NDA.</p>' +
  '<p class="gate-wk">Retail owner, buyer or strategic partner?</p><p>Request a private walkthrough and an access code: <a href="https://www.linkedin.com/company/orvum/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a> · <a href="mailto:truth@orvum.com?subject=ORVUM%20demo%20access" target="_top">truth@orvum.com</a></p></div>\n' +
  '  </div>\n</div>\n<div id="contact"', 'gate why');

const STYLE = `<style id="orvum-preview-overrides">
  .cta-d { gap: 8px; }
  .cta-d .btn { min-height: 34px; padding: 0 13px; font-size: 12.5px; border-radius: 7px; }
  .cta-d .btn svg { width: 14px; height: 14px; }
  @media (max-width: 1099px) { .bottom { margin-top: max(19svh, calc(31svh - 100px)) !important; } }
  .m-role { margin: 2px 0 0; font-size: 17px; line-height: 1.45; color: var(--text); }
  .m-k { margin: 4px 0 0; font-family: var(--mono); font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: var(--muted); }
  .m-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
  .m-list li { position: relative; padding-left: 18px; font-size: 15px; line-height: 1.45; color: var(--text-2); }
  .m-list li::before { content: ""; position: absolute; left: 2px; top: .6em; width: 6px; height: 6px; border-radius: 50%; background: var(--signal); }
  /* hosted on phones/tablets: the page scrolls, not the hero; no overscroll-behavior here, it stops the scroll reaching the page (Chrome) */
  html.orvum-hosted, html.orvum-hosted body { overflow: hidden !important; }
  .gl-lite .cta .btn.primary { background-color: var(--signal); }
  /* owner brief, 9 Nov: the longer value text is for large screens only; phones and laptops (owner, 10 Nov: room for the sphere)
     keep the one-line value */
  .purpose-more { margin-top: 10px; max-width: 58em; font-size: clamp(13px, 1vw, 15.5px); color: #cfc7bc; }
  @media (max-width: 1440px), (max-height: 900px) { .purpose-more { display: none; } }
  .gate-why { margin: 14px 0 0; padding-top: 10px; border-top: 1px solid rgba(255, 255, 255, .12); }
  .gate-why p { margin: 0 0 6px; font-size: 12.5px; line-height: 1.5; color: #cfc7bc; }
  .gate-why .gate-wk { margin: 8px 0 2px; font-family: var(--mono); font-size: 10.5px; letter-spacing: .1em; text-transform: uppercase; color: #f0eae2; }
  .gate-why a { color: #ffb48a; }
  /* the gate card is taller with the request text: on short screens it scrolls instead of being cut off */
  #gate .gate-card { max-height: calc(100svh - 24px); overflow-y: auto; }
</style>
</head>`;
html = once(html, '</head>', STYLE, '</head>');
// laptop fit (owner, 22 Nov): smaller modules and type on laptop-size desktop windows; AI Agents above the globe
html = once(html, 'data-k="agents" data-x="50" data-y="24"', 'data-k="agents" data-x="50" data-y="20.5"', 'agents place');
html = once(html, '</head>', `<style id="orvum-laptop-fit">
  @media (min-width: 1100px) and (max-width: 1919px), (min-width: 1100px) and (max-height: 1000px) {
    .lockup { height: clamp(26px, 2.6vw, 38px); }
    .top { gap: 10px; top: calc(20px + env(safe-area-inset-top, 0px)); }
    .kicker { font-size: clamp(11px, .85vw, 13px); }
    .signature { font-size: clamp(11px, .8vw, 12.5px); }
    .card { width: clamp(236px, 17vw, 290px); padding: 10px 12px; grid-template-columns: 22px minmax(0, 1fr) auto; gap: 1px 10px; border-radius: 13px; }
    .card.pair { width: clamp(228px, 16.4vw, 280px); }
    .card .ic { width: 21px; height: 21px; }
    .card h3 { font-size: 14px; }
    .card .sub { font-size: 10.5px; line-height: 1.35; margin-top: 2px; }
    .card .viz { width: 62px; height: 26px; }
    .card .planned { transform: scale(.85); transform-origin: left center; }
    .claim { font-size: clamp(24px, 2.3vw, 36px); }
    .purpose { font-size: clamp(13px, .95vw, 15px); }
    .maturity { font-size: 11px; }
    .purpose-more { display: none; }
    /* owner, 22 Nov 23:23: every module keeps its description and mini chart on every screen size */
    .card .sub, .card .viz { display: block; }
    .focusing .card .sub, .focusing .card .viz { display: none; }
  }
  @media (min-width: 1100px) and (max-height: 799px) {
    .card { padding: 7px 11px; } .card .sub { font-size: 10px; line-height: 1.3; } .card .viz { width: 54px; height: 22px; }
  }
</style>
</head>`, 'hero laptop fit');

// hosted inside the public page: indexed only as part of it; Privacy opens at the top level (it may not be framed)
html = once(html,
  '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">',
  '<meta name="robots" content="noindex, indexifembedded">', 'hero robots');
html = once(html, '<a href="/privacy" data-go="privacy">', '<a href="/privacy" data-go="privacy" target="_top">', 'privacy link');
// changed scripts are loaded from /site/v5/ (demo.orvum.com keeps /site/js/ and /shared/)
html = once(html, '<script src="/site/js/decisions.js">', '<script src="/site/v5/decisions.js?v=3">', 'decisions.js');
html = once(html, '<script src="/shared/globe.js?v=e5402498f5">', '<script src="/site/v5/globe.js?v=3">', 'globe.js');
html = once(html, '<script src="/site/js/app.js">', '<script src="/site/v5/app.js?v=3">', 'app.js');

// ── app.js: replace only the module-panel renderer ──
let app = source(`${OUT}/static/site/js/app.js`, '56e411b6a76388cc60f5f5d87b8c6ff8a79e8def');
const a = '  function panelHTML(k, v) {', b = '  function renderPanel()';
const i = app.indexOf(a), j = app.indexOf(b);
if (i < 0 || j < i || app.indexOf(a, i + 1) >= 0 || app.indexOf(b, j + 1) >= 0) throw new Error('panelHTML block not found exactly once');
const PANEL = `  function panelHTML(k) {
    const d = D[k];
    const head = \`<div class="d-head"><span>\${esc(d.tag)}</span><span>Designed capability · in development</span></div>\` + (d.planned ? \`<p class="d-planned">\${esc(d.planned)}</p>\` : '');
    const close = '<button type="button" class="d-x" data-act="close" aria-label="Close">×</button>';
    return head + close + \`<p class="m-role">\${esc(d.role)}</p><p class="m-k">How ORVUM’s intelligence helps</p><ul class="m-list">\${d.intel.map((x) => \`<li>\${esc(x)}</li>\`).join('')}</ul>\`;
  }
`;
app = app.slice(0, i) + PANEL + app.slice(j);

// ── globe.js: phones and tablets only (the narrow camera); desktop camera unchanged ──
let globe = source(`${OUT}/static/shared/globe.js`, '10117f2cd692af60b39d1d3cc8f7270331610c06');
globe = once(globe, 'if (narrow) { camera.position.set(0, 2.3, 30); camera.lookAt(0, -0.9, 0); }', 'if (narrow) { camera.position.set(0, 2.3, 44); camera.lookAt(0, -3.56, 0); }', 'narrow camera');
globe = once(globe, '(narrow ? 2.1 :', '(narrow ? 1.8 :', 'narrow dot size');

// ── the public page: production SEO head + the new page ──
const h0 = PROD_INDEX.indexOf('<meta charset="utf-8">\n'), h1 = PROD_INDEX.indexOf('<link rel="stylesheet" href="/shared/fonts.css">');
if (h0 < 0 || h1 < h0) throw new Error('production head not found');
let seoHead = once(PROD_INDEX.slice(h0, h1), '<meta name="color-scheme" content="dark">\n', '', 'color-scheme'); // the page has light sections
if (!seoHead.includes('<link rel="canonical" href="https://www.orvum.com/">') || !seoHead.includes('content="index, follow') || !seoHead.includes('application/ld+json')) throw new Error('production SEO head incomplete');
let page = readFileSync('public/index.html', 'utf8');
const p0 = page.indexOf('<meta charset="utf-8">\n'), p1 = page.indexOf('<link rel="stylesheet" href="/shared/fonts.css">');
if (p0 < 0 || p1 < p0 || page.indexOf('<meta charset="utf-8">', p0 + 1) >= 0) throw new Error('page head not found');
page = page.slice(0, p0) + seoHead + page.slice(p1);
page = count(page, '/assets/orvum-public', '/site/v5/orvum-public', 3, 'page assets');
page = count(page, '?v=2', '?v=3', 3, 'page asset versions');
// phones and tablets: only the page scrolls; the hero follows it (iOS trapped the finger inside the hero frame)
page = once(page, '<script src="/site/v5/orvum-public.js?v=3" defer></script>', '<script src="/site/v5/orvum-public.js?v=3" defer></script>\n<script src="/site/v5/hero-scroll.js?v=5" defer></script>', 'hero scroll script');
// content brief (owner, 9 Nov 22:46): each block between two exact markers is replaced by its file in public/patches/
function block(text, from, to, file, label) {
  const i = text.indexOf(from), j = text.indexOf(to);
  if (i < 0 || j <= i || text.indexOf(from, i + 1) >= 0 || text.indexOf(to, j + 1) >= 0) throw new Error(`${label}: markers not found exactly once`);
  return text.slice(0, i) + readFileSync(`public/patches/${file}`, 'utf8') + text.slice(j);
}
// the page's own (visually hidden) heading says what the title and the hero say
page = once(page, '<h1 class="vh">ORVUM — The Intelligence Core for Retail</h1>', '<h1 class="vh">ORVUM — The AI-native Retail Operating System</h1>', 'page heading');
// Section 01: three decisions in tabs; the knitwear card (tab C) keeps the preview buttons of the 8 Nov review
page = block(page, '<!-- 01 · ONE DECISION -->', '<!-- 02 · PROBLEM -->', 'decision.html', 'section 01');
// Founder: new text, no company names
page = block(page, '    <div class="founder-t">', '  </div>\n</section>\n\n<!-- 08 · TRUST -->', 'founder.html', 'founder');
// Section 03: the chain grouped by role, with the "starts where capital is committed" line
page = block(page, '    <div class="chain" role="group" aria-label="How ORVUM connects the retail chain">', '    <p class="status"><span class="dot"', 'platform-chain.html', 'platform chain');
// Section 08 (Trust): permissions as defined in FND-AUTH-001 (owner, 10 Nov)
page = once(page, "<article><h3>Role-based permissions</h3><p>Each person sees and does only what their role allows, by company and store. Each retailer's data is kept separate.</p></article>",
  "<article><h3>Per-person, scope-based permissions</h3><p>Access and approval rights are granted per person and scoped precisely by company, store, and operational boundary. Each retailer's data is kept strictly separate.</p></article>", 'trust permissions');
// labels and their text: a space in the source, so search snippets and screen readers do not glue the words (re-check, 10 Nov)
page = count(page, '</span><span class="d">', '</span> <span class="d">', 6, 'chain labels');
page = count(page, '</span><span class="dtab-n">', '</span> <span class="dtab-n">', 3, 'tab labels');
page = count(page, '</span><span class="dcard-own">', '</span> <span class="dcard-own">', 3, 'card headers');
{ const k = (page.match(/<\/b>(?=[^\s<])/g) || []).length; if (k !== 12) throw new Error(`evidence labels: expected 12, found ${k}`); page = page.replace(/<\/b>(?=[^\s<])/g, '</b> '); }
// laptop fit (owner, 22 Nov): laptop windows show the page below the hero at 86%, in the same column as the menu
page = once(page, '</head>', `<style id="orvum-laptop-fit">
  @media (min-width: 1100px) and (max-width: 1919px) and (max-height: 1050px) {
    main, .pfoot { zoom: .86; }
    main .wrap, .pfoot .wrap { max-width: calc(1240px / .86); padding: 0 calc(28px / .86); }
    .sec { padding: clamp(56px, 8vh, 88px) 0; }
  }
</style>
</head>`, 'page laptop fit');
// Section 04: what is shared in person
page = once(page, '    <noscript><p class="note">Turn on JavaScript to explore each function.</p></noscript>\n',
  '    <noscript><p class="note">Turn on JavaScript to explore each function.</p></noscript>\n    <p class="note ex-more">Beyond these core modules, deeper modules and our next-stage product roadmap are shared in person, under NDA.</p>\n', 'explore note');
page = once(page, '<link rel="stylesheet" href="/site/v5/orvum-public-2.css?v=3">', `<link rel="stylesheet" href="/site/v5/orvum-public-2.css?v=3">\n<link rel="stylesheet" href="/site/v5/orvum-public-3.css?v=${FORM ? 10 : 7}">`, 'review css');
page = once(page, '<script src="/site/v5/hero-scroll.js?v=5" defer></script>', `<script src="/site/v5/hero-scroll.js?v=5" defer></script>\n<script src="/site/v5/orvum-public-3.js?v=${FORM ? 8 : 7}" defer></script>`, 'review js');
// request form in the Contact section; email and LinkedIn stay as the other ways to reach us
if (FORM) page = once(page, `    <p class="contact-go">
      <a class="pbtn primary" href="https://www.linkedin.com/company/orvum/" target="_blank" rel="noopener noreferrer">Message ORVUM on LinkedIn ↗</a>
      <a class="pbtn" href="mailto:truth@orvum.com">truth@orvum.com</a>
    </p>`, `    <form class="lead-form" id="lead-form" novalidate aria-label="Send ORVUM a request">
      <div class="lf-row">
        <label>Name<input name="name" autocomplete="name" required maxlength="120"></label>
        <label>Work email<input name="email" type="email" autocomplete="email" required maxlength="200"></label>
      </div>
      <div class="lf-row">
        <label>Company <span class="opt">(optional)</span><input name="company" autocomplete="organization" maxlength="160"></label>
        <label>Your role <span class="opt">(optional)</span><input name="role" autocomplete="organization-title" maxlength="120"></label>
      </div>
      <label>What would you like to discuss?<textarea name="message" rows="5" required maxlength="3000"></textarea></label>
      <label class="lf-hp" aria-hidden="true">Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label>
      <div class="lf-foot">
        <button type="submit" class="pbtn primary">Send request</button>
        <p class="lf-note">We use these details only to reply. See <a href="/privacy">Privacy</a>.</p>
      </div>
      <p class="lf-status" role="status" aria-live="polite"></p>
    </form>
    <p class="contact-alt">Or write to us directly:</p>
    <p class="contact-go">
      <a class="pbtn" href="mailto:truth@orvum.com">truth@orvum.com</a>
      <a class="pbtn" href="https://www.linkedin.com/company/orvum/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
    </p>`, 'contact form');
if (LEGAL) page = once(page, '<p class="pfoot-links"><a href="/privacy">Privacy</a>', '<p class="pfoot-links"><a href="/privacy">Privacy</a><a href="/terms">Terms</a>', 'footer terms link');
if (/first boutique|millya/i.test(page) || /first boutique|millya/i.test(html)) throw new Error('company names must not appear on the public page');
if (/noindex/.test(page)) throw new Error('page must be indexable');

mkdirSync(`${OUT}/static/site/v5`, { recursive: true });
writeFileSync(`${OUT}/static/hero.html`, html);
writeFileSync(`${OUT}/static/site/v5/app.js`, app);
writeFileSync(`${OUT}/static/site/v5/decisions.js`, readFileSync('src/modules.js'));
writeFileSync(`${OUT}/static/site/v5/globe.js`, globe);
for (const f of ['orvum-public.css', 'orvum-public-2.css', 'hero-scroll.js']) cpSync(`public/assets/${f}`, `${OUT}/static/site/v5/${f}`);
// orvum-public-3: the review fixes, then the form section; without the form only the part before the form section is used
for (const [f, mark] of [['orvum-public-3.css', '/* Contact: request form'], ['orvum-public-3.js', '/* ORVUM public page — the request form']]) {
  const t = readFileSync(`public/assets/${f}`, 'utf8');
  if (t.split(mark).length !== 2) throw new Error(`${f}: form section not found exactly once`);
  writeFileSync(`${OUT}/static/site/v5/${f}`, FORM ? t : t.slice(0, t.indexOf(mark)).trimEnd() + '\n');
}
// the demo sends visitors back with ?locked / ?expired / ?signed-out: pass it to the hero, whose gate shows the message
const pub = once(source('public/assets/orvum-public.js', '0e900442a484936db7d9b4adc82ebcbc99f29bfb'),
  "  if (frame) {\n    frame.addEventListener('load', function () {",
  "  if (frame) {\n    if (/[?&](?:locked|expired|signed-out)\\b/.test(location.search)) frame.src = '/hero.html' + location.search;\n    frame.addEventListener('load', function () {",
  'parent hero hosting');
const pub2 = once(pub, "decision: 'What is committed, to which supplier, and when the cash will be needed.',",
  "decision: 'Which ready-goods shipments to pay and release first, based on store demand and how fast they turn back into cash — so fast-selling deliveries fund the next supplier release.',",
  'purchase orders decision');
writeFileSync(`${OUT}/static/site/v5/orvum-public.js`, pub2);
writeFileSync(`${OUT}/static/index.html`, page);

// ── legal pages: the production Privacy page is the template (header, logo, styles) ──
const PRIV = source(`${OUT}/static/site/privacy.html`, 'ed8ece788b062e1694902b713801244398bf93df');
const k0 = PRIV.indexOf('<p class="k">PRIVACY</p>'), k1 = PRIV.indexOf('</main>');
if (k0 < 0 || k1 < k0) throw new Error('privacy template not found');
function legal(path, description, title, body) {
  let h = PRIV.slice(0, k0) + body.trim() + '\n' + PRIV.slice(k1);
  h = once(h, '<link rel="canonical" href="https://www.orvum.com/privacy">', `<link rel="canonical" href="https://www.orvum.com${path}">`, `${path} canonical`);
  h = once(h, '<meta name="description" content="How the ORVUM website and its private demo handle personal data: one necessary sign-in cookie, no analytics, enquiries on LinkedIn.">', `<meta name="description" content="${description}">`, `${path} description`);
  h = once(h, '<title>Privacy · ORVUM</title>', `<title>${title}</title>`, `${path} title`);
  return h;
}
if (LEGAL) writeFileSync(`${OUT}/static/site/privacy.html`, FORM
  ? legal('/privacy', 'How the ORVUM website, its request form and its private demo handle personal data: one necessary sign-in cookie, no analytics.', 'Privacy · ORVUM', readFileSync('public/legal/privacy-body.html', 'utf8'))
  : legal('/privacy', 'How the ORVUM website and its private demo handle personal data: one necessary sign-in cookie, no analytics.', 'Privacy · ORVUM', readFileSync('public/legal/privacy-body-noform.html', 'utf8')));
if (LEGAL) writeFileSync(`${OUT}/static/site/terms.html`, legal('/terms', 'Terms of use for the ORVUM website and its private demo.', 'Terms of use · ORVUM', readFileSync('public/legal/terms-body.html', 'utf8')));
// sitemap: every public page with the date its content last changed
source(`${OUT}/static/sitemap.xml`, '34156d174d041ae8eb21f6068eeaa87a0b30ae01');
writeFileSync(`${OUT}/static/sitemap.xml`, '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  '<url><loc>https://www.orvum.com/</loc><lastmod>2026-11-10</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>\n' +
  `<url><loc>https://www.orvum.com/privacy</loc><lastmod>${LEGAL ? '2026-11-09' : '2026-11-06'}</lastmod><changefreq>yearly</changefreq><priority>0.3</priority></url>\n` +
  (LEGAL ? '<url><loc>https://www.orvum.com/terms</loc><lastmod>2026-11-09</lastmod><changefreq>yearly</changefreq><priority>0.3</priority></url>\n' : '') +
  '</urlset>\n');

// ── the request form's function: /api/lead (same runtime as the demo function) ──
const baseVc = JSON.parse(readFileSync(`${OUT}/functions/index.func/.vc-config.json`, 'utf8'));
const leadVc = { runtime: baseVc.runtime, handler: 'index.mjs', launcherType: baseVc.launcherType || 'Nodejs', shouldAddHelpers: false, maxDuration: 10 };
if (FORM) {
  mkdirSync(`${OUT}/functions/api/lead.func`, { recursive: true });
  writeFileSync(`${OUT}/functions/api/lead.func/index.mjs`, readFileSync('public/api/lead.mjs'));
  writeFileSync(`${OUT}/functions/api/lead.func/.vc-config.json`, JSON.stringify(leadVc));
  console.log('demo function config', JSON.stringify(baseVc), '-> lead function config', JSON.stringify(leadVc));
}

// ── routing: one added route, before the filesystem ──
const cfgPath = `${OUT}/config.json`;
const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
const fsAt = cfg.routes.findIndex((r) => r.handle === 'filesystem');
if (fsAt < 0 || cfg.routes.filter((r) => r.handle === 'filesystem').length !== 1) throw new Error('filesystem handle not found once');
const indexRoute = cfg.routes.find((r) => r.src === '^/(?:index\\.html|privacy/?|robots\\.txt|sitemap\\.xml|favicon\\.ico|site\\.webmanifest|site/brand/[\\w.-]+)?$');
if (!indexRoute || !/frame-ancestors 'none'/.test(indexRoute.headers['Content-Security-Policy'])) throw new Error('index route not found');
const heroHeaders = { ...indexRoute.headers,
  'Content-Security-Policy': indexRoute.headers['Content-Security-Policy'].replace("frame-ancestors 'none'", "frame-ancestors 'self'"),
  'X-Frame-Options': 'SAMEORIGIN', 'X-Robots-Tag': 'noindex, indexifembedded' };
// "/" was answered by the demo function with its copy of the old page: serve the new static page instead
// (demo.orvum.com "/" is routed to the gate earlier and is not affected)
cfg.routes.splice(fsAt, 0, { src: '^/hero\\.html$', headers: heroHeaders, continue: true }, { src: '^/$', dest: '/index.html' },
  // Terms: same headers as Privacy (indexable, not framable), served from /site/terms.html
  ...(LEGAL ? [{ src: '^/terms/?$', headers: { ...indexRoute.headers }, continue: true }, { src: '^/terms/?$', dest: '/site/terms.html' }] : []));
// old addresses of the previous site that search engines still list: send them permanently to the matching section (10 Nov)
cfg.routes.splice(cfg.routes.findIndex((r) => r.handle === 'filesystem'), 0,
  { src: '^/solutions(?:/(?:retailers|brands))?/?$', status: 308, headers: { Location: '/#platform' } },
  { src: '^/trust/?$', status: 308, headers: { Location: '/#trust' } },
  { src: '^/company/?$', status: 308, headers: { Location: '/#founder' } });
// test versions are never indexed, whatever a page says (the header outranks the page's robots meta)
if (ENV !== 'production') cfg.routes.splice(cfg.routes.findIndex((r) => r.handle === 'filesystem'), 0, { src: '^/(.*)$', headers: { 'X-Robots-Tag': 'noindex, nofollow' }, continue: true });
// production: the public page, Privacy and Terms stay index, follow
if (ENV === 'production' && (indexRoute.headers['X-Robots-Tag'] !== 'index, follow' || cfg.routes.some((r) => r.src === '^/(.*)$' && r.headers && /noindex/.test(r.headers['X-Robots-Tag'] || ''))))
  throw new Error('production must not send noindex for public pages');
writeFileSync(cfgPath, JSON.stringify(cfg));

// ── the only differences from production must be the ones above ──
function walk(d, acc = []) { for (const f of readdirSync(d)) { const p = `${d}/${f}`; statSync(p).isDirectory() ? walk(p, acc) : acc.push(p); } return acc; }
// ── 18. Private demo shows the canon (owner, 20 Nov 2026: «Стеклянную я сделал каноническую»; option «Канон b2 сейчас») ──
// After the access code, demo.orvum.com opens the approved Cinema canon (b2 with the H v3 shell, K-06) with each module's
// latest dark Cinema mockup (sources in public/canon/SOURCES.txt). Same session cookie: served by the demo function under
// /app/canon/ only to signed-in visitors. The old working prototype stays at /app/ unchanged.
// public/canon/ is the canon made CSP-safe: inline scripts moved to files, fonts self-hosted; content otherwise unchanged.
cpSync('public/canon', `${OUT}/functions/index.func/public/app/canon`, { recursive: true });
const CANON_ADDED = walk('public/canon').map((p) => `functions/index.func/public/app/canon/${p.slice('public/canon/'.length)}`);
for (const ej of [`${OUT}/static/site/js/entry.js`, `${OUT}/functions/index.func/public/site/js/entry.js`])
  writeFileSync(ej, count(readFileSync(ej, 'utf8'), "'/app/#/core'", "'/app/canon/index.html'", 2, ej));
// module windows are same-origin frames inside the canon: only /app/canon/ may be framed, and only by itself
const fnPath = `${OUT}/functions/index.func/index.mjs`;
writeFileSync(fnPath, once(readFileSync(fnPath, 'utf8'),
  'for (const [k, v] of Object.entries(INDEXABLE_PATH.test(req.url.split("?")[0] ?? "") ? publicHeaders : headers)) reply.header(k, v);',
  'for (const [k, v] of Object.entries(INDEXABLE_PATH.test(req.url.split("?")[0] ?? "") ? publicHeaders : headers)) reply.header(k, v);\n    if (req.url.startsWith("/app/canon/")) { reply.header("Content-Security-Policy", CSP.replace("frame-ancestors \'none\'", "frame-ancestors \'self\'")); reply.header("X-Frame-Options", "SAMEORIGIN"); }',
  'demo function headers'));
// installed canon app (owner 29.11, PWA): a signed-out page navigation under /app/canon/ goes to the access-code screen
// (302 /?locked=1, as /app/ already does) instead of the raw JSON; API, JSON and asset requests keep 401 {"error":"SIGN_IN"}.
// No ?next=: the access-code page has no next parameter, and after the code it opens /app/canon/index.html anyway.
writeFileSync(fnPath, once(readFileSync(fnPath, 'utf8'),
  'app.get("/app/*", async (req, reply) => {\n    if (!await signedIn(req, reply, false)) return reply;',
  'app.get("/app/*", async (req, reply) => {\n    if (!await signedIn(req, reply, req.url.startsWith("/app/canon/") && (req.headers["sec-fetch-mode"] === "navigate" || /text\\/html/.test(String(req.headers.accept ?? ""))))) return reply;',
  'canon sign-in redirect'));

const rel = (root) => walk(root).map((p) => p.slice(root.length + 1)).sort();
const before = new Set(rel('prod-output')), after = rel(OUT);
const changed = [], added = [];
for (const f of after) {
  if (!before.has(f)) added.push(f);
  else if (sha1(readFileSync(`prod-output/${f}`)) !== sha1(readFileSync(`${OUT}/${f}`))) changed.push(f);
}
const removed = [...before].filter((f) => !after.includes(f));
const EXPECT_CHANGED = ['config.json', 'static/index.html', 'static/sitemap.xml', 'static/site/js/entry.js', 'functions/index.func/public/site/js/entry.js', 'functions/index.func/index.mjs', ...(LEGAL ? ['static/site/privacy.html'] : [])].sort();
const EXPECT_ADDED = [...(FORM ? ['functions/api/lead.func/.vc-config.json', 'functions/api/lead.func/index.mjs'] : []), ...(LEGAL ? ['static/site/terms.html'] : []), 'static/hero.html', 'static/site/v5/app.js', 'static/site/v5/decisions.js', 'static/site/v5/globe.js', 'static/site/v5/hero-scroll.js',
  'static/site/v5/orvum-public-2.css', 'static/site/v5/orvum-public-3.css', 'static/site/v5/orvum-public-3.js', 'static/site/v5/orvum-public.css', 'static/site/v5/orvum-public.js', ...CANON_ADDED].sort();
if (removed.length || JSON.stringify(changed.sort()) !== JSON.stringify(EXPECT_CHANGED) || JSON.stringify(added.sort()) !== JSON.stringify(EXPECT_ADDED))
  throw new Error(`unexpected differences: changed=${changed} added=${added} removed=${removed}`);
console.log(`unchanged from production: ${before.size - changed.length} files`);
for (const f of [...changed, ...added]) console.log(`${changed.includes(f) ? 'changed' : 'added  '} ${f} ${sha1(readFileSync(`${OUT}/${f}`))}`);
console.log('routes:', cfg.routes.length, 'hero route at', fsAt, 'robots on public pages:', ENV === 'production' ? indexRoute.headers['X-Robots-Tag'] : 'noindex, nofollow (test version)');
for (const f of ['public/patches/decision.html', 'public/patches/founder.html', 'public/patches/platform-chain.html', 'public/assets/orvum-public-3.css', 'public/assets/orvum-public-3.js']) console.log('source', f, sha1(readFileSync(f)));
console.log('build script sha1', sha1(readFileSync('build-prod.mjs')));
