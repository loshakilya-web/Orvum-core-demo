// [Проект] / Mockup — the read layer. Every screen, the search (Ask or jump), Atlas, drill-downs, export and direct URLs
// read ONLY through `read()`; a field a role may not see is removed here, before rendering, never hidden by CSS.
// This is a design mockup of the rule, not real RBAC.
import * as D from './data.js';

export class AccessDenied extends Error {
  constructor(what) { super(`Нет прав: ${what}`); this.name = 'AccessDenied'; this.what = what; }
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
export const WAREHOUSE_ENTRY = { label: 'Склад (точка входа)', person: 'david', home: '/receiving-queue', stores: ['hg'], rights: { ...ROLES.store.rights, deepDives: [], workbench: false } };

export const roleOf = (r) => { const x = r === 'warehouse' ? WAREHOUSE_ENTRY : ROLES[r]; if (!x) throw new AccessDenied('роль не назначена'); return x; };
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
  const wantStore = params.store; if (wantStore && !inStore(wantStore)) throw new AccessDenied(`магазин ${wantStore}`);
  switch (kind) {
    case 'stores': return D.STORES.filter((s) => inStore(s.id));
    case 'brands': return D.BRANDS;
    case 'styles': return D.STYLES.map((s) => (r.cost ? { ...s } : strip(s, ['cost'])));
    case 'stock': {
      if (role === 'advisor' && params.purpose !== 'availability') throw new AccessDenied('остатки');
      return D.STOCK.filter((x) => inStore(x.store) && (!wantStore || x.store === wantStore)).map((x) => {
        const st = styleOf(x.style); const row = { ...x, brand: st.brand, category: st.category, gender: st.gender, name: st.name };
        if (r.stockValue) { row.valueCostNet = x.noCost ? null : x.onHand * st.cost; row.valueRetailInclVat = x.onHand * st.retail; }
        if (role === 'advisor') return { sku: x.sku, style: x.style, size: x.size, store: x.store, available: x.available, name: st.name };
        return row;
      });
    }
    case 'sales': {
      if (role === 'advisor') throw new AccessDenied('продажи магазина');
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
      if (role === 'advisor') throw new AccessDenied('чеки магазина');
      return D.RECEIPT_LINES.filter((x) => inStore(x.store)).map((x) => {
        const row = { ...x, netList: netOf(x.listInclVat), netDiscount: netOf(x.discountInclVat) };
        if (r.cost && !NO_COST.has(x.style)) row.cost = styleOf(x.style).cost;
        return row;
      });
    }
    case 'shifts': return D.SHIFTS.filter((x) => inStore(x.store) && (role !== 'advisor' || x.cashier === R.person));
    case 'shipments': {
      if (role === 'advisor') throw new AccessDenied('поставки');
      return D.SHIPMENTS.filter((x) => inStore(x.store));
    }
    case 'otb': if (!['owner', 'buyer', 'finance'].includes(role)) throw new AccessDenied('OTB'); return structuredClone(D.OTB);
    case 'orders': if (!['owner', 'buyer', 'finance'].includes(role)) throw new AccessDenied('заказы'); return structuredClone(D.ORDERS);
    case 'releases': {
      if (!['owner', 'buyer', 'finance'].includes(role)) throw new AccessDenied('релиз поставок');
      return D.RELEASES.map((x) => ({ ...x })); // no bank balance lives on a release; the balance is a separate collection
    }
    case 'bankBalance': if (!r.bankBalance) throw new AccessDenied('остатки на счетах компании'); return structuredClone(D.BANK.accounts);
    case 'bankLines': if (!r.bankBalance) throw new AccessDenied('строки банка'); return structuredClone(D.BANK.lines);
    case 'paymentPack': if (!['owner', 'finance'].includes(role)) throw new AccessDenied('платёжный пакет'); return structuredClone(D.PAYMENT_PACK);
    case 'close': if (!['owner', 'finance'].includes(role)) throw new AccessDenied('закрытие периода'); return structuredClone(D.CLOSE);
    case 'invoices': {
      if (r.invoicesDisputesOnly) return D.INVOICES.filter((i) => i.status === 'disputed').map((i) => strip(i, ['due', 'vat', 'net']));
      if (!['owner', 'finance'].includes(role)) throw new AccessDenied('счета поставщиков');
      return structuredClone(D.INVOICES);
    }
    case 'clients': {
      if (role === 'advisor') return D.CLIENTS.filter((c) => c.advisor === R.person).map((c) => ({ ...c }));
      if (role === 'store') return D.CLIENTS.filter((c) => inStore(c.store)).map((c) => strip(c, ['notes']));
      throw new AccessDenied('клиенты и переписка');
    }
    case 'client': {
      const c = read(role, 'clients').find((x) => x.id === params.id);
      if (!c) throw new AccessDenied('клиент вне вашего портфеля');
      return { ...c, messages: r.crmNotes || role === 'advisor' ? D.MESSAGES.filter((m) => m.client === c.id) : [] };
    }
    case 'matches': {
      // Delivery Match: the advisor's own clients × units physically accepted and available in the own store. Never in
      // transit, expected, receiving or reserved (T-02). Text reasons only, no probabilities. One client and one unit → one advisor.
      if (role !== 'advisor') throw new AccessDenied('Delivery Match (только окно продавца)');
      const mine = read(role, 'clients');
      const units = D.STOCK.filter((x) => inStore(x.store) && x.available > 0);
      const out = []; const taken = new Set();
      for (const u of units) {
        const st = styleOf(u.style);
        for (const c of mine) {
          const fits = c.sizes[st.category] === u.size; const likes = c.prefers.includes(st.brand);
          const asked = c.openRequest && c.openRequest.toLowerCase().includes('пальто') && st.category === 'Верхняя одежда';
          if (!fits || !(likes || asked)) continue;
          if (c.promises.some((p) => p.text.includes(st.id) && p.text.includes('Отложено'))) continue;
          const key = `${u.sku}:${c.id}`; if (taken.has(key)) continue; taken.add(key);
          const reasons = [`Размер ${u.size} совпадает с сеткой клиента`];
          if (asked) reasons.unshift(`Открытый запрос: «${c.openRequest}»`);
          if (likes) reasons.push(`Предпочитает ${brandName(st.brand)}`);
          if (c.purchases.some((p) => D.STYLES.find((s) => s.id === p.style)?.brand === st.brand)) reasons.push('Уже покупала этот бренд');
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
      if (!['store', 'owner'].includes(role)) throw new AccessDenied('команда');
      return structuredClone({ ...D.TEAM, myPerformance: undefined });
    }
    case 'audit': if (!r.adminAccess) throw new AccessDenied('журнал доступа'); return structuredClone(D.AUDIT);
    case 'approvalRules': if (!r.adminAccess) throw new AccessDenied('правила согласования'); return structuredClone(D.APPROVAL_RULES);
    case 'brandNetwork': if (!['owner', 'buyer'].includes(role)) throw new AccessDenied('Brand Network'); return structuredClone(D.BRAND_NETWORK);
    default: throw new AccessDenied(kind);
  }
}

/** Ask or jump: searches only what read() returns for this role. */
export function search(role, q) {
  const s = q.trim().toLowerCase(); if (!s) return [];
  const out = [];
  const tryRead = (k, p) => { try { return read(role, k, p); } catch { return []; } };
  if (/баланс|остат.*счет|остат.*счёт|деньги на сч|bank/.test(s)) {
    try { const acc = read(role, 'bankBalance'); out.push({ kind: 'Банк', label: `${acc[0].name}`, route: '/bank' }); }
    catch { out.push({ kind: 'Нет прав', label: 'Остатки на счетах компании недоступны для вашей роли', route: null, denied: true }); }
  }
  for (const st of tryRead('styles')) if ((st.id + st.name).toLowerCase().includes(s)) out.push({ kind: 'Товар', label: `${st.name} · ${st.id}`, route: role === 'advisor' ? `/ask-sales?q=${encodeURIComponent(st.id)}` : `/dd/stock?style=${st.id}` });
  for (const c of tryRead('clients')) if (c.name.toLowerCase().includes(s)) out.push({ kind: 'Клиент', label: c.name, route: `/clients/${c.id}` });
  for (const o of tryRead('orders')) if (o.id.toLowerCase().includes(s)) out.push({ kind: 'Заказ', label: o.id, route: `/dd/otb?order=${o.id}` });
  for (const i of tryRead('invoices')) if (i.id.toLowerCase().includes(s)) out.push({ kind: 'Счёт', label: i.id, route: `/dd/invoices?invoice=${i.id}` });
  for (const b of D.BRANDS) if (b.name.toLowerCase().includes(s) && roleOf(role).rights.deepDives.includes('brands')) out.push({ kind: 'Бренд', label: b.name, route: `/dd/brands?brand=${b.id}` });
  return out.slice(0, 12);
}

/** Ask ORVUM: always six blocks; built from read() only; a refused read is a refusal, never an estimate. */
export function atlas(role, question) {
  const q = question.toLowerCase();
  if (/баланс|остат.*сч|деньги на сч/.test(q)) {
    try { const acc = read(role, 'bankBalance')[0]; return answer(`Остаток на «${acc.name}» на ${acc.asOf}`, 'Выписка банка', ['—'], ['/bank'], 'Finance / Owner', 'Следующая выписка'); }
    catch (e) { return { denied: true, text: `${e.message}. Atlas не показывает и не оценивает эти данные.` }; }
  }
  if (/марж/.test(q)) {
    try {
      const rows = read(role, 'sales', role === 'store' ? {} : { store: 'ot' }).filter((x) => x.brand === 'cb' || x.style === 'SV-14');
      if (!can(role, 'margin')) return { denied: true, text: 'Нет прав: маржа и себестоимость недоступны для вашей роли.' };
      const disc = rows.reduce((a, x) => a + x.discountNet, 0);
      return answer(`Валовая маржа Old Town ниже плана; ручные скидки ${(disc / 100).toFixed(0)} € без НДС за сезон`,
        'Серия ручных скидок без утверждения (SV-14, чеки #4090–#4092) и возвраты лоферов CB-Loafer',
        ['Перенос остатка в Harbor Gallery (допущение: темп HG сохранится)', 'Ограничить ручные скидки правилом (допущение: продажи по полной цене не упадут)'],
        ['/dd/sales?store=ot&style=SV-14', '/dd/stock?store=ot'], 'Owner', 'Маржа OT за 14 дней, 2026-11-28');
    } catch (e) { return { denied: true, text: `${e.message}.` }; }
  }
  return { insufficient: true, text: 'Недостаточно подтверждённых данных для ответа. Atlas не достраивает цифры.' };
}
function answer(fact, why, options, evidence, decides, check) { return { blocks: { fact, why, options, evidence, decides, check } }; }

export const fmt = {
  eur: (c) => (c == null ? '—' : `€${(c / 100).toLocaleString('ru-RU', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`),
  pct: (p) => (p == null ? '—' : `${p.toLocaleString('ru-RU')}%`),
  brand: brandName, store: (id) => D.STORES.find((s) => s.id === id)?.name ?? id, person: (id) => D.PEOPLE.find((p) => p.id === id)?.name ?? id,
  netOf,
};
