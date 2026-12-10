// [Project] / Mockup — the read layer. Every screen, the search (Ask or jump), Atlas, drill-downs, export and direct URLs
// read ONLY through `read()`; a field a role may not see is removed here, before rendering, never hidden by CSS.
// This is a design mockup of the rule, not real RBAC.
import * as D from './data.js';

export class AccessDenied extends Error {
  constructor(what) { super(`No access: ${what}`); this.name = 'AccessDenied'; this.what = what; }
}

// Exactly five roles in the switcher. Viewing finance, preparing, approving and administering access are separate rights.
export const ROLES = {
  owner:   { label: 'Owner', person: 'viktor', home: '/owner',   stores: ['hg', 'ot'],
    rights: { cost: true, margin: true, stockValue: true, bankBalance: true, crmNotes: false, approveDecisions: true, approvePayments: true, adminAccess: true,
      deepDives: ['sales', 'stock', 'otb', 'invoices', 'brands'], workbench: true } },
  buyer:   { label: 'Buyer', person: 'sofia', home: '/buying',   stores: ['hg', 'ot'],
    rights: { cost: true, margin: true, stockValue: true, bankBalance: false, crmNotes: false, approveDecisions: false, approvePayments: false, adminAccess: false,
      deepDives: ['sales', 'stock', 'otb', 'invoices', 'brands'], workbench: true, invoicesDisputesOnly: true } },
  store:   { label: 'Store manager', person: 'david', home: '/store', stores: ['hg'],
    rights: { cost: false, margin: false, stockValue: false, bankBalance: false, crmNotes: false, approveDecisions: false, approvePayments: false, adminAccess: false,
      deepDives: ['sales', 'stock', 'brands'], workbench: true, ownStoreOnly: true } },
  advisor: { label: 'Sales advisor', person: 'mark', home: '/myday', stores: ['hg'],
    rights: { cost: false, margin: false, stockValue: false, bankBalance: false, crmNotes: true, approveDecisions: false, approvePayments: false, adminAccess: false,
      deepDives: [], workbench: false, ownClientsOnly: true } },
  finance: { label: 'Finance', person: 'klara', home: '/finance', stores: ['hg', 'ot'],
    rights: { cost: true, margin: true, stockValue: true, bankBalance: true, crmNotes: false, approveDecisions: false, approvePayments: false, preparePayments: true, adminAccess: false,
      deepDives: ['sales', 'stock', 'otb', 'invoices'], workbench: true } },
};
// Not a sixth home: the warehouse profile enters Receiving Queue directly, with no Buying or Finance.
export const WAREHOUSE_ENTRY = { label: 'Warehouse (entry point)', person: 'david', home: '/receiving-queue', stores: ['hg'], rights: { ...ROLES.store.rights, deepDives: [], workbench: false } };

export const roleOf = (r) => { const x = r === 'warehouse' ? WAREHOUSE_ENTRY : ROLES[r]; if (!x) throw new AccessDenied('no role assigned'); return x; };
export const can = (role, right) => Boolean(roleOf(role).rights[right]);
export const storesFor = (role) => roleOf(role).stores;
export const personOf = (role) => D.PEOPLE.find((p) => p.id === roleOf(role).person);

// Styles whose landed cost is not in the source (ERP gap): never valued, never in margin.
const NO_COST = new Set(D.STOCK.filter((x) => x.noCost).map((x) => x.style));
const netOf = (inclVat) => Math.round((inclVat * 100) / (100 + D.VAT_RATE));
const styleOf = (id) => D.STYLES.find((s) => s.id === id);
const brandName = (id) => D.BRANDS.find((b) => b.id === id)?.name ?? id;
const strip = (obj, keys) => { const o = { ...obj }; for (const k of keys) delete o[k]; return o; };

// Route → which roles may open it (direct URLs are judged here too).
const ROUTES = [
  ['/owner', ['owner']], ['/decisions', ['owner', 'buyer', 'finance', 'store']], ['/tasks', ['owner', 'buyer', 'store', 'finance', 'advisor']],
  ['/connect', ['owner', 'buyer', 'store', 'finance']], ['/settings', ['owner']],
  ['/buying', ['buyer', 'owner']], ['/otb', ['buyer', 'owner', 'finance']], ['/season', ['buyer', 'owner', 'store']], ['/markdown', ['buyer', 'owner']],
  ['/season-margin', ['owner', 'buyer', 'finance']], ['/brand-network', ['buyer', 'owner']],
  ['/store', ['store', 'owner']], ['/receiving-queue', ['store', 'owner', 'warehouse']], ['/receiving', ['store', 'owner', 'buyer', 'warehouse']],
  ['/stores', ['owner', 'store']], ['/till', ['store', 'owner', 'finance', 'advisor']], ['/sell', ['advisor', 'store']], ['/team', ['store', 'owner', 'advisor']],
  ['/myday', ['advisor']], ['/matches', ['advisor']], ['/clients', ['advisor', 'store']], ['/ask-sales', ['advisor']],
  ['/finance', ['finance', 'owner']], ['/bank', ['finance', 'owner']], ['/close', ['finance', 'owner']], ['/release', ['buyer', 'finance', 'owner']],
  ['/dd/', ['owner', 'buyer', 'store', 'finance']],
];
export function routeAllowed(role, path) {
  const hit = ROUTES.filter(([p]) => path === p || path.startsWith(p.endsWith('/') ? p : `${p}/`) || path.startsWith(`${p}?`)).sort((a, b) => b[0].length - a[0].length)[0];
  if (!hit) return false;
  if (!hit[1].includes(role)) return false;
  if (path.startsWith('/dd/')) { const dd = path.split('/')[2]; if (!roleOf(role).rights.deepDives.includes(dd)) return false; }
  return true;
}

/** The one read door. kind: collection; params: filters. Throws AccessDenied for a collection the role may not read at all. */
export function read(role, kind, params = {}) {
  const R = roleOf(role); const r = R.rights; const stores = R.stores;
  const inStore = (s) => stores.includes(s);
  const wantStore = params.store; if (wantStore && !inStore(wantStore)) throw new AccessDenied(`store ${wantStore}`);
  switch (kind) {
    case 'stores': return D.STORES.filter((s) => inStore(s.id));
    case 'brands': return D.BRANDS;
    case 'styles': return D.STYLES.map((s) => (r.cost ? { ...s } : strip(s, ['cost'])));
    case 'stock': {
      if (role === 'advisor' && params.purpose !== 'availability') throw new AccessDenied('stock');
      return D.STOCK.filter((x) => inStore(x.store) && (!wantStore || x.store === wantStore)).map((x) => {
        const st = styleOf(x.style); const row = { ...x, brand: st.brand, category: st.category, gender: st.gender, name: st.name };
        if (r.stockValue) { row.valueCostNet = x.noCost ? null : x.onHand * st.cost; row.valueRetailInclVat = x.onHand * st.retail; }
        if (role === 'advisor') return { sku: x.sku, style: x.style, size: x.size, store: x.store, available: x.available, name: st.name };
        return row;
      });
    }
    case 'sales': {
      if (role === 'advisor') throw new AccessDenied('store sales');
      return D.SALES.filter((x) => inStore(x.store) && (!wantStore || x.store === wantStore)).map((x) => {
        const st = styleOf(x.style);
        const net = netOf(x.grossInclVat - x.discountInclVat - x.returnsInclVat);
        const row = { ...x, brand: st.brand, category: st.category, gender: st.gender, name: st.name,
          grossNet: netOf(x.grossInclVat), discountNet: netOf(x.discountInclVat), returnsNet: netOf(x.returnsInclVat), net,
          vat: (x.grossInclVat - x.discountInclVat - x.returnsInclVat) - net };
        if (r.cost) { const returnedUnits = Math.round(x.returnsInclVat / st.retail); row.cogs = NO_COST.has(st.id) ? null : (x.units - returnedUnits) * st.cost; row.gp = row.cogs == null ? null : net - row.cogs; row.gm = row.cogs == null || net === 0 ? null : Math.round((row.gp / net) * 1000) / 10; }
        return row;
      });
    }
    case 'receiptLines': {
      if (role === 'advisor') throw new AccessDenied('store receipts');
      return D.RECEIPT_LINES.filter((x) => inStore(x.store)).map((x) => {
        const row = { ...x, netList: netOf(x.listInclVat), netDiscount: netOf(x.discountInclVat) };
        if (r.cost && !NO_COST.has(x.style)) row.cost = styleOf(x.style).cost;
        return row;
      });
    }
    case 'shifts': return D.SHIFTS.filter((x) => inStore(x.store) && (role !== 'advisor' || x.cashier === R.person));
    case 'shipments': {
      if (role === 'advisor') throw new AccessDenied('shipments');
      return D.SHIPMENTS.filter((x) => inStore(x.store));
    }
    case 'otb': if (!['owner', 'buyer', 'finance'].includes(role)) throw new AccessDenied('OTB'); return structuredClone(D.OTB);
    case 'orders': if (!['owner', 'buyer', 'finance'].includes(role)) throw new AccessDenied('orders'); return structuredClone(D.ORDERS);
    case 'releases': {
      if (!['owner', 'buyer', 'finance'].includes(role)) throw new AccessDenied('delivery release');
      return D.RELEASES.map((x) => ({ ...x })); // no bank balance lives on a release; the balance is a separate collection
    }
    case 'bankBalance': if (!r.bankBalance) throw new AccessDenied('company bank balances'); return structuredClone(D.BANK.accounts);
    case 'bankLines': if (!r.bankBalance) throw new AccessDenied('bank lines'); return structuredClone(D.BANK.lines);
    case 'paymentPack': if (!['owner', 'finance'].includes(role)) throw new AccessDenied('payment pack'); return structuredClone(D.PAYMENT_PACK);
    case 'close': if (!['owner', 'finance'].includes(role)) throw new AccessDenied('period close'); return structuredClone(D.CLOSE);
    case 'invoices': {
      if (r.invoicesDisputesOnly) return D.INVOICES.filter((i) => i.status === 'disputed').map((i) => strip(i, ['due', 'vat', 'net']));
      if (!['owner', 'finance'].includes(role)) throw new AccessDenied('supplier invoices');
      return structuredClone(D.INVOICES);
    }
    case 'clients': {
      if (role === 'advisor') return D.CLIENTS.filter((c) => c.advisor === R.person).map((c) => ({ ...c }));
      if (role === 'store') return D.CLIENTS.filter((c) => inStore(c.store)).map((c) => strip(c, ['notes']));
      throw new AccessDenied('clients and conversations');
    }
    case 'client': {
      const c = read(role, 'clients').find((x) => x.id === params.id);
      if (!c) throw new AccessDenied('client outside your portfolio');
      return { ...c, messages: r.crmNotes || role === 'advisor' ? D.MESSAGES.filter((m) => m.client === c.id) : [] };
    }
    case 'matches': {
      // Delivery Match: the advisor's own clients × units physically accepted and available in the own store. Never in
      // transit, expected, receiving or reserved (T-02). Text reasons only, no probabilities. One client and one unit → one advisor.
      if (role !== 'advisor') throw new AccessDenied('Delivery Match (sales advisor window only)');
      const mine = read(role, 'clients');
      const units = D.STOCK.filter((x) => inStore(x.store) && x.available > 0);
      const out = []; const taken = new Set();
      for (const u of units) {
        const st = styleOf(u.style);
        for (const c of mine) {
          const fits = c.sizes[st.category] === u.size; const likes = c.prefers.includes(st.brand);
          const asked = c.openRequest && c.openRequest.toLowerCase().includes('coat') && st.category === 'Outerwear';
          if (!fits || !(likes || asked)) continue;
          if (c.promises.some((p) => p.text.includes(st.id) && p.text.includes('Holding'))) continue;
          const key = `${u.sku}:${c.id}`; if (taken.has(key)) continue; taken.add(key);
          const reasons = [`Size ${u.size} matches the client's size profile`];
          if (asked) reasons.unshift(`Open request: “${c.openRequest}”`);
          if (likes) reasons.push(`Prefers ${brandName(st.brand)}`);
          if (c.purchases.some((p) => D.STYLES.find((s) => s.id === p.style)?.brand === st.brand)) reasons.push('Has bought this brand before');
          const channel = Object.entries(c.channels).find(([, v]) => v)?.[0] ?? null;
          out.push({ sku: u.sku, style: u.style, name: st.name, size: u.size, store: u.store, img: st.img, client: c.id, clientName: c.name,
            reasons, lastContact: c.lastContact, channel, consent: channel !== null, rank: (asked ? 2 : 0) + (likes ? 1 : 0) });
        }
      }
      return out.sort((a, b) => b.rank - a.rank);
    }
    case 'decisions': return D.DECISIONS.filter((d) => role !== 'advisor' && (!r.ownStoreOnly || (d.stores.length > 0 && d.stores.every(inStore))));
    case 'tasks': return D.TASKS.filter((t) => ['owner', 'buyer', 'finance'].includes(role) || (role === 'store' && inStore(t.store)) || t.owner === R.person);
    case 'sources': return D.SOURCES.map((s) => (role === 'owner' ? { ...s } : { id: s.id, name: s.name, freshness: s.freshness, recon: s.recon, connected: s.connected }));
    case 'team': {
      if (role === 'advisor') return { mine: D.TEAM.myPerformance[R.person] ?? null, feed: D.TEAM.feed, academy: D.TEAM.academy.filter((a) => a.assigned.includes(R.person)), recognition: D.TEAM.recognition.filter((x) => x.to === R.person) };
      if (!['store', 'owner'].includes(role)) throw new AccessDenied('team');
      return structuredClone({ ...D.TEAM, myPerformance: undefined });
    }
    case 'audit': if (!r.adminAccess) throw new AccessDenied('access log'); return structuredClone(D.AUDIT);
    case 'approvalRules': if (!r.adminAccess) throw new AccessDenied('approval rules'); return structuredClone(D.APPROVAL_RULES);
    case 'brandNetwork': if (!['owner', 'buyer'].includes(role)) throw new AccessDenied('Brand Network'); return structuredClone(D.BRAND_NETWORK);
    default: throw new AccessDenied(kind);
  }
}

/** Ask or jump: searches only what read() returns for this role. */
export function search(role, q) {
  const s = q.trim().toLowerCase(); if (!s) return [];
  const out = [];
  const tryRead = (k, p) => { try { return read(role, k, p); } catch { return []; } };
  if (/balance|bank|cash on|баланс|остат.*сч/.test(s)) {
    try { const acc = read(role, 'bankBalance'); out.push({ kind: 'Bank', label: `${acc[0].name}`, route: '/bank' }); }
    catch { out.push({ kind: 'No access', label: 'Company bank balances are not available to your role', route: null, denied: true }); }
  }
  for (const st of tryRead('styles')) if ((st.id + st.name).toLowerCase().includes(s)) out.push({ kind: 'Product', label: `${st.name} · ${st.id}`, route: role === 'advisor' ? `/ask-sales?q=${encodeURIComponent(st.id)}` : `/dd/stock?style=${st.id}` });
  for (const c of tryRead('clients')) if (c.name.toLowerCase().includes(s)) out.push({ kind: 'Client', label: c.name, route: `/clients/${c.id}` });
  for (const o of tryRead('orders')) if (o.id.toLowerCase().includes(s)) out.push({ kind: 'Order', label: o.id, route: `/dd/otb?order=${o.id}` });
  for (const i of tryRead('invoices')) if (i.id.toLowerCase().includes(s)) out.push({ kind: 'Invoice', label: i.id, route: `/dd/invoices?invoice=${i.id}` });
  for (const b of D.BRANDS) if (b.name.toLowerCase().includes(s) && roleOf(role).rights.deepDives.includes('brands')) out.push({ kind: 'Brand', label: b.name, route: `/dd/brands?brand=${b.id}` });
  return out.slice(0, 12);
}

/** Ask ORVUM: always six blocks; built from read() only; a refused read is a refusal, never an estimate. */
export function atlas(role, question) {
  const q = question.toLowerCase();
  if (/balance|bank|cash on|баланс|остат.*сч/.test(q)) {
    try { const acc = read(role, 'bankBalance')[0]; return answer(`Balance on “${acc.name}” as of ${acc.asOf}`, 'Bank statement', ['—'], ['/bank'], 'Finance / Owner', 'Next statement'); }
    catch (e) { return { denied: true, text: `${e.message}. Atlas does not show or estimate this data.` }; }
  }
  if (/margin|марж/.test(q)) {
    try {
      const rows = read(role, 'sales', role === 'store' ? {} : { store: 'ot' }).filter((x) => x.brand === 'cb' || x.style === 'SV-14');
      if (!can(role, 'margin')) return { denied: true, text: 'No access: margin and cost are not available to your role.' };
      const disc = rows.reduce((a, x) => a + x.discountNet, 0);
      return answer(`Old Town gross margin is below plan; manual discounts €${(disc / 100).toFixed(0)} excl. VAT this season`,
        'A series of unapproved manual discounts (SV-14, receipts #4090–#4092) and CB-Loafer returns',
        ['Transfer stock to Harbor Gallery (assumption: Harbor Gallery keeps its pace)', 'Limit manual discounts by a rule (assumption: full-price sales do not drop)'],
        ['/dd/sales?store=ot&style=SV-14', '/dd/stock?store=ot'], 'Owner', 'Old Town margin over 14 days, 2026-11-28');
    } catch (e) { return { denied: true, text: `${e.message}.` }; }
  }
  return { insufficient: true, text: 'Not enough confirmed data to answer. Atlas does not fill in numbers.' };
}
function answer(fact, why, options, evidence, decides, check) { return { blocks: { fact, why, options, evidence, decides, check } }; }

export const fmt = {
  eur: (c) => (c == null ? '—' : `€${(c / 100).toLocaleString('en-GB', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`),
  pct: (p) => (p == null ? '—' : `${p.toLocaleString('en-GB')}%`),
  brand: brandName, store: (id) => D.STORES.find((s) => s.id === id)?.name ?? id, person: (id) => D.PEOPLE.find((p) => p.id === id)?.name ?? id,
  netOf,
};
