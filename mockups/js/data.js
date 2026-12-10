// [Project] / Mockup — fictional data only (Maison Solaris). Never real companies, brands, people or figures.
// Money is integer euro cents. Every amount states its base: `net` (excl. VAT) and `vat` are separate fields, never summed
// into one figure without a label. "No source", "no operations" and "no access" are distinct states, never 0.

export const AS_OF = { season: 'FW26', week: 'W46', snapshot: '2026-11-14T18:00:00+02:00', period: '2026-11' };
export const VAT_RATE = 19; // percent, fictional jurisdiction

export const COMPANY = { id: 'ms', name: 'Maison Solaris' };
export const STORES = [
  { id: 'hg', name: 'Harbor Gallery', company: 'ms' },
  { id: 'ot', name: 'Old Town', company: 'ms' },
];
export const BRANDS = [
  { id: 'av', name: 'Atelier Verve', markdownFloorPct: 30, markdownFrom: '2026-12-26' },
  { id: 'cb', name: 'Casa Bellini', markdownFloorPct: 40, markdownFrom: '2027-01-08' },
];
export const PEOPLE = [
  { id: 'viktor', name: 'Victor', role: 'owner' },
  { id: 'sofia', name: 'Sofia', role: 'buyer' },
  { id: 'david', name: 'David', role: 'store', store: 'hg' },
  { id: 'mark', name: 'Mark', role: 'advisor', store: 'hg' },
  { id: 'klara', name: 'Klara', role: 'finance' },
  { id: 'lena', name: 'Lena', role: 'advisor', store: 'ot' },
];

// Styles and SKUs. cost = landed unit cost (excl. VAT); retail = original retail incl. VAT.
export const STYLES = [
  { id: 'AV-08', brand: 'av', name: 'Coat AV-08', category: 'Outerwear', gender: 'Women', cost: 41000, retail: 129000, img: 'coat' },
  { id: 'AV-21', brand: 'av', name: 'Jacket AV-21', category: 'Outerwear', gender: 'Women', cost: 26000, retail: 79000, img: 'jacket' },
  { id: 'AV-33', brand: 'av', name: 'Trousers AV-33', category: 'Trousers', gender: 'Women', cost: 11000, retail: 34000, img: 'trousers' },
  { id: 'SV-14', brand: 'av', name: 'Sweater SV-14', category: 'Knitwear', gender: 'Men', cost: 9000, retail: 29000, img: 'knit' },
  { id: 'CB-Loafer', brand: 'cb', name: 'Loafer CB-Loafer', category: 'Shoes', gender: 'Women', cost: 16000, retail: 49000, img: 'loafer' },
  { id: 'CB-Tote', brand: 'cb', name: 'Tote CB-Tote', category: 'Accessories', gender: 'Women', cost: 19000, retail: 59000, img: 'bag' },
  { id: 'CB-Belt', brand: 'cb', name: 'Belt CB-Belt', category: 'Accessories', gender: 'Men', cost: 5000, retail: 16000, img: 'belt' },
];

// Stock per SKU and store, in units, by state. `available` = physically received, accepted and free to sell.
// in_transit / reserved / receiving are never added to available (T-02, Deep Dive Stock).
export const STOCK = [
  { sku: 'AV-08-36', style: 'AV-08', size: '36', store: 'hg', onHand: 1, available: 1, reserved: 0, inTransit: 0, receiving: 0 },
  { sku: 'AV-08-38', style: 'AV-08', size: '38', store: 'hg', onHand: 4, available: 3, reserved: 1, inTransit: 0, receiving: 0, reservedSince: '2026-11-02', reservedFor: 'c-007' }, // +3 accepted from SH-AV-311
  { sku: 'AV-08-40', style: 'AV-08', size: '40', store: 'hg', onHand: 0, available: 0, reserved: 0, inTransit: 0, receiving: 2 }, // counted 2 of 3; act DA-0418 open, not yet available
  { sku: 'AV-08-38', style: 'AV-08', size: '38', store: 'ot', onHand: 3, available: 3, reserved: 0, inTransit: 0, receiving: 0 },
  { sku: 'AV-08-42', style: 'AV-08', size: '42', store: 'ot', onHand: 4, available: 4, reserved: 0, inTransit: 0, receiving: 0 },
  { sku: 'AV-21-38', style: 'AV-21', size: '38', store: 'hg', onHand: 0, available: 0, reserved: 0, inTransit: 0, receiving: 3 },
  { sku: 'AV-21-40', style: 'AV-21', size: '40', store: 'ot', onHand: 5, available: 5, reserved: 0, inTransit: 0, receiving: 0 },
  { sku: 'AV-33-38', style: 'AV-33', size: '38', store: 'hg', onHand: 4, available: 4, reserved: 0, inTransit: 0, receiving: 0 },
  { sku: 'SV-14-M', style: 'SV-14', size: 'M', store: 'ot', onHand: 6, available: 6, reserved: 0, inTransit: 0, receiving: 0 },
  { sku: 'CB-Loafer-38', style: 'CB-Loafer', size: '38', store: 'ot', onHand: 7, available: 7, reserved: 0, inTransit: 0, receiving: 0 },
  { sku: 'CB-Loafer-38', style: 'CB-Loafer', size: '38', store: 'hg', onHand: 0, available: 0, reserved: 0, inTransit: 0, receiving: 0 },
  { sku: 'CB-Tote-U', style: 'CB-Tote', size: 'U', store: 'hg', onHand: 2, available: 2, reserved: 0, inTransit: 0, receiving: 0 },
  { sku: 'CB-Belt-90', style: 'CB-Belt', size: '90', store: 'ot', onHand: 9, available: 9, reserved: 0, inTransit: 0, receiving: 0, noCost: true },
];

// Sales by style and store, season to date (W46). Separate fields: full-price value, discounts, returns, net (excl. VAT), VAT.
export const SALES = [
  { style: 'AV-08', store: 'hg', units: 9, grossInclVat: 1161000, discountInclVat: 0, returnsInclVat: 0, planNet: 900000 },
  { style: 'AV-08', store: 'ot', units: 2, grossInclVat: 258000, discountInclVat: 25800, returnsInclVat: 0, planNet: 650000 },
  { style: 'AV-21', store: 'hg', units: 5, grossInclVat: 395000, discountInclVat: 0, returnsInclVat: 79000, planNet: 330000 },
  { style: 'AV-21', store: 'ot', units: 3, grossInclVat: 237000, discountInclVat: 23700, returnsInclVat: 0, planNet: 260000 },
  { style: 'AV-33', store: 'hg', units: 8, grossInclVat: 272000, discountInclVat: 0, returnsInclVat: 0, planNet: 200000 },
  { style: 'SV-14', store: 'ot', units: 11, grossInclVat: 319000, discountInclVat: 63800, returnsInclVat: 29000, planNet: 260000 },
  { style: 'CB-Loafer', store: 'hg', units: 12, grossInclVat: 588000, discountInclVat: 0, returnsInclVat: 0, planNet: 420000 },
  { style: 'CB-Loafer', store: 'ot', units: 3, grossInclVat: 147000, discountInclVat: 14700, returnsInclVat: 49000, planNet: 330000 },
  { style: 'CB-Tote', store: 'hg', units: 4, grossInclVat: 236000, discountInclVat: 0, returnsInclVat: 0, planNet: 230000 },
  { style: 'CB-Belt', store: 'ot', units: 6, grossInclVat: 96000, discountInclVat: 9600, returnsInclVat: 0, planNet: 80000 },
];

// Receipt lines for Deep Dive Sales & Margin (Old Town knitwear SV-14: a series of manual discounts without approval).
export const RECEIPT_LINES = [
  { receipt: '#4088', line: 1, store: 'ot', style: 'SV-14', at: '2026-11-08T12:10', advisor: 'lena', listInclVat: 29000, discountInclVat: 0, reason: null, tender: 'card', kind: 'sale' },
  { receipt: '#4090', line: 1, store: 'ot', style: 'SV-14', at: '2026-11-09T16:40', advisor: 'lena', listInclVat: 29000, discountInclVat: 8700, reason: 'manual', approved: false, tender: 'card', kind: 'sale' },
  { receipt: '#4091', line: 1, store: 'ot', style: 'SV-14', at: '2026-11-09T17:05', advisor: 'lena', listInclVat: 29000, discountInclVat: 8700, reason: 'manual', approved: false, tender: 'cash', kind: 'sale' },
  { receipt: '#4092', line: 1, store: 'ot', style: 'SV-14', at: '2026-11-10T11:20', advisor: 'lena', listInclVat: 29000, discountInclVat: 11600, reason: 'manual', approved: false, tender: 'card', kind: 'sale' },
  { receipt: '#4092', line: 2, store: 'ot', style: 'CB-Belt', at: '2026-11-10T11:20', advisor: 'lena', listInclVat: 16000, discountInclVat: 1600, reason: 'bundle', approved: true, tender: 'card', kind: 'sale' },
  { receipt: '#4097', line: 1, store: 'ot', style: 'SV-14', at: '2026-11-11T15:00', advisor: 'lena', listInclVat: 29000, discountInclVat: 0, reason: 'size', tender: 'card', kind: 'return' },
];

// Shifts (Sales & Till, EOD). Terminal vs till vs receipts, separate.
export const SHIFTS = [
  { id: 'hg-2026-11-14', store: 'hg', date: '2026-11-14', state: 'open', cashier: 'mark',
    tillCash: 41000, terminalCard: 287000, receiptsCash: 12000, receiptsCard: 316000, returnsCard: 0, returnsCash: 29000,
    variance: { kind: 'tender_mismatch', amount: 29000, cause: 'Return #4103 refunded in cash; the original sale #4061 was paid by card' } },
  { id: 'hg-2026-11-13', store: 'hg', date: '2026-11-13', state: 'closed_reconciled', cashier: 'mark',
    tillCash: 20000, terminalCard: 410000, receiptsCash: 20000, receiptsCard: 410000, returnsCard: 0, returnsCash: 0, variance: null },
  { id: 'ot-2026-11-14', store: 'ot', date: '2026-11-14', state: 'no_source', cashier: 'lena', variance: null },
];

// Inbound: the five-step ribbon (expected → shipped → physically received → discrepancies → available).
export const SHIPMENTS = [
  { id: 'SH-AV-311', brand: 'av', order: 'AV-114', store: 'hg', stage: 'received', arrivedAt: '2026-11-14T08:40', due: '2026-11-14', owner: 'david',
    priority: 'Scarce sizes of the key capsule: Coat AV-08 38 and 40 sell faster than they arrive', boxes: 2,
    lines: [{ sku: 'AV-08-38', expected: 3, counted: 3 }, { sku: 'AV-08-40', expected: 3, counted: 2 }], discrepancyAct: 'DA-0418' },
  { id: 'SH-CB-207', brand: 'cb', order: 'CB-219', store: 'hg', stage: 'received', arrivedAt: '2026-11-14T09:15', due: '2026-11-15', owner: 'david',
    priority: 'Accessories with floor stock left; not blocking sales', boxes: 1, lines: [{ sku: 'CB-Tote-U', expected: 4, counted: 4 }] },
  { id: 'SH-AV-318', brand: 'av', order: 'AV-121', store: 'ot', stage: 'in_transit', due: '2026-11-18', owner: null, boxes: 3, lines: [] },
  { id: 'SH-CB-212', brand: 'cb', order: 'CB-224', store: 'ot', stage: 'expected', due: '2026-11-25', owner: null, boxes: 0, lines: [] },
];

// OTB, FW26, by brand. Strength of commitment kept separate: ordered / confirmed / received / cancelled / proposed (draft).
export const OTB = {
  season: 'FW26', approvedLimit: 18000000, reserve: 900000, currency: 'EUR', approvedBy: 'viktor',
  brands: [
    { brand: 'av', limit: 9500000, ordered: 9100000, confirmed: 8800000, received: 6100000, cancelled: 300000, proposed: 0 },
    { brand: 'cb', limit: 7600000, ordered: 8170000, confirmed: 8170000, received: 5900000, cancelled: 0, proposed: 0 },
  ],
};
export const ORDERS = [
  { id: 'AV-114', brand: 'av', status: 'confirmed', lines: [
    { no: '01', style: 'AV-08', sizes: '36–42', units: 24, cost: 41000, retail: 129000 },
    { no: '02', style: 'AV-21', sizes: '36–42', units: 18, cost: 26000, retail: 79000 },
    { no: '03', style: 'AV-33', sizes: '34–42', units: 30, cost: 11000, retail: 34000, secondary: true } ] },
  { id: 'CB-219', brand: 'cb', status: 'confirmed', lines: [
    { no: '01', style: 'CB-Loafer', sizes: '36–41', units: 36, cost: 16000, retail: 49000 },
    { no: '02', style: 'CB-Belt', sizes: '85–100', units: 40, cost: 5000, retail: 16000 },
    { no: '03', style: 'CB-Tote', sizes: 'U', units: 12, cost: 19000, retail: 59000 },
    { no: '04', style: 'CB-Tote', sizes: 'U', units: 30, cost: 19000, retail: 59000, duplicate: true, note: 'Duplicates line 03 (same style); above the brand limit' } ] },
];

// Delivery Release (Buying × Finance). Buyer sees status and reason only, never bank balances.
export const RELEASES = [
  { id: 'REL-AV-121', brand: 'av', order: 'AV-121', commitment: 1840000, due: '2026-11-17', effect: 'Empty core sizes 38–40 in Old Town', status: 'waiting_finance', hold: null, buyerPriority: 1 },
  { id: 'REL-CB-224', brand: 'cb', order: 'CB-224', commitment: 2260000, due: '2026-11-20', effect: 'Loafer 38 replenishment for Harbor Gallery', status: 'held', hold: '30% prepayment per contract; supplier terms not confirmed', buyerPriority: 2 },
];

// Finance: invoices, bank lines, payment pack, close & VAT.
export const INVOICES = [
  { id: 'INV-884', supplier: 'av', order: 'AV-114', net: 1107000, vat: 0, due: '2026-11-28', status: 'disputed', owner: 'klara',
    lines: [{ no: '01', style: 'AV-08', billed: 24, unitNet: 41000, received: 24 }, { no: '02', style: 'AV-08 size 40', billed: 3, unitNet: 41000, received: 2, act: 'DA-0418' }],
    diff: 41000, reason: 'A unit was billed that was not accepted at receiving (act DA-0418)' },
  { id: 'INV-889', supplier: 'cb', order: 'CB-219', net: 1980000, vat: 0, due: '2026-12-05', status: 'matched', owner: 'klara', lines: [], diff: 0, noLines: true },
  { id: 'INV-901', supplier: 'cb', order: null, net: 120000, vat: 22800, due: '2026-11-30', status: 'unlinked', owner: 'klara', lines: [], diff: null, reason: 'No link to receiving established' },
];
export const BANK = {
  // Bank balances: Finance and Owner only (T-04).
  accounts: [{ id: 'acc-op', name: 'Operating account', balance: 31250000, asOf: '2026-11-14T07:00' }],
  lines: [
    { id: 'BL-5521', date: '2026-11-12', amount: -1980000, text: 'CASA BELLINI SRL INV889', match: 'INV-889', state: 'candidate' },
    { id: 'BL-5524', date: '2026-11-13', amount: 412000, text: 'CARD SETTLEMENT HG 12/11', match: 'hg-2026-11-12', state: 'matched' },
    { id: 'BL-5530', date: '2026-11-14', amount: -95000, text: 'UNKNOWN TRANSFER', match: null, state: 'unmatched' },
  ],
};
export const PAYMENT_PACK = [
  { id: 'PP-11-2', items: ['INV-889'], amount: 1980000, state: 'draft', preparedBy: 'klara', approver: 'viktor', bankConfirmed: false },
];
export const CLOSE = {
  period: '2026-11', vatPreliminary: 1824000, vatFiled: null,
  checklist: [
    { item: 'All POS shifts closed and reconciled', state: 'blocked', source: 'Sales & Till', owner: 'david', note: 'Harbor Gallery shift 14 Nov still open; Old Town 14 Nov has no source' },
    { item: 'Bank statement to period end', state: 'open', source: 'Bank', owner: 'klara' },
    { item: 'Invoices matched to receiving', state: 'open', source: 'Supplier Invoices', owner: 'klara', note: 'INV-884 disputed, INV-901 unlinked' },
    { item: 'Preliminary VAT calculated', state: 'done', source: 'Close & VAT', owner: 'klara' },
  ],
};

// Clients (Sales advisor's own portfolio only, T-01).
export const CLIENTS = [
  { id: 'c-001', name: 'Anna Kovaleva', advisor: 'mark', store: 'hg', sizes: { 'Outerwear': '38', Shoes: '38' }, prefers: ['av'], channels: { whatsapp: true, email: true, sms: false },
    lastContact: '2026-10-29', openRequest: 'A warm coat for December, size 38', notes: 'Prefers short messages', promises: [] ,
    purchases: [{ at: '2026-03-12', style: 'AV-21', size: '38' }] },
  { id: 'c-002', name: 'Irina Belova', advisor: 'mark', store: 'hg', sizes: { Shoes: '38' }, prefers: ['cb'], channels: { whatsapp: false, email: true, sms: false },
    lastContact: '2026-11-12', openRequest: null, notes: null,
    promises: [{ text: 'Sleeve alteration on Jacket AV-21 by 13 Nov', due: '2026-11-13', state: 'overdue' }], purchases: [{ at: '2026-11-02', style: 'AV-21', size: '38' }] },
  { id: 'c-007', name: 'Maria Orlova', advisor: 'mark', store: 'hg', sizes: { 'Outerwear': '38' }, prefers: ['av'], channels: { whatsapp: true, email: false, sms: false },
    lastContact: '2026-11-02', openRequest: null, notes: null, promises: [{ text: 'Holding AV-08 38 until 16 Nov', due: '2026-11-16', state: 'open' }], purchases: [] },
  { id: 'c-101', name: 'Olga Serova', advisor: 'lena', store: 'ot', sizes: { 'Outerwear': '40' }, prefers: ['av'], channels: { whatsapp: true, email: true, sms: false },
    lastContact: '2026-11-01', openRequest: 'Coat, size 40', notes: 'A colleague\'s private note', promises: [], purchases: [] },
];
export const MESSAGES = [
  { client: 'c-001', at: '2026-10-29T13:00', by: 'mark', channel: 'whatsapp', text: 'Anna, we expect the AV-08 coat in November — I will write as soon as it is received.' },
];

// Decisions (Decision Room). Four statuses kept apart: idea → draft → approval → verified.
export const DECISIONS = [
  { id: 'D-31', stores: ['ot', 'hg'], status: 'approval', title: 'Transfer Coat AV-08 (38, 42) from Old Town to Harbor Gallery', module: 'Season Progress', owner: 'sofia', approver: 'viktor',
    impact: 'Keeps 5 units at full price; ~€2,790 gross profit excl. VAT (forecast)', due: '2026-11-16', checkMetric: 'AV-08 sales in Harbor Gallery over 14 days', checkDate: '2026-11-30',
    evidence: [{ dd: 'brands', path: ['av', 'Women', 'Outerwear', 'AV-08', 'ot'] }, { dd: 'stock', path: ['ot', 'Outerwear', 'AV-08'] }], snapshot: '2026-11-14T18:00' },
  { id: 'D-29', stores: [], status: 'draft', title: 'Cut line 04 of order CB-219 (Tote CB-Tote ×30)', module: 'Buying / OTB', owner: 'sofia', approver: 'viktor',
    impact: 'Brings Casa Bellini back within its OTB limit: −€5,700 commitments', due: '2026-11-18', checkMetric: 'Casa Bellini OTB remaining ≥ 0', checkDate: '2026-11-20',
    evidence: [{ dd: 'otb', path: ['FW26', 'cb', 'CB-219', '04'] }], snapshot: '2026-11-14T18:00' },
  { id: 'D-33', stores: ['ot'], status: 'idea', title: 'Casa Bellini margin drop in Old Town', module: 'Owner Intelligence', owner: 'atlas', approver: null,
    impact: 'Needs review: manual discounts and loafer returns', due: null, evidence: [{ dd: 'sales', path: ['ms', 'ot'] }], snapshot: '2026-11-14T18:00' },
  { id: 'D-35', stores: ['hg'], status: 'idea', title: 'Harbor Gallery till variance 14 Nov: return #4103 refunded in cash against a card sale', module: 'Sales & Till', owner: 'atlas', approver: null,
    impact: 'Correct the refund method before the shift closes', due: '2026-11-14', evidence: [{ dd: 'sales', path: ['ms', 'hg'] }], snapshot: '2026-11-14T18:00' },
  { id: 'D-21', stores: ['ot'], status: 'verified', title: 'Transfer Jacket AV-21 40 to Old Town (October)', module: 'Season Progress', owner: 'sofia', approver: 'viktor',
    impact: 'Forecast: 3 units in 14 days · Actual: 3 units', due: '2026-10-20', checkMetric: 'AV-21 40 sales in Old Town', checkDate: '2026-11-03', forecast: 3, actual: 3, evidence: [], snapshot: '2026-10-18T18:00' },
];
export const TASKS = [
  { id: 'T-58', title: 'Send AV-08 (38×3, 42×2) from Old Town to Harbor Gallery', owner: 'lena', store: 'ot', due: '2026-11-17', status: 'blocked',
    blocker: 'Courier has not confirmed a slot', source: 'D-31', criterion: 'Confirmed transfer document', mustVerify: true },
  { id: 'T-59', title: 'Close discrepancy act DA-0418 (AV-08 40, −1)', owner: 'david', store: 'hg', due: '2026-11-15', status: 'in_progress', source: 'SH-AV-311', criterion: 'Closed receiving act', mustVerify: true },
  { id: 'T-60', title: 'Complete Academy module “Atelier Verve fit”', owner: 'mark', store: 'hg', due: '2026-11-21', status: 'new', source: 'Team & Academy', criterion: 'Module completed', mustVerify: false },
];
export const SOURCES = [
  { id: 'pos', name: 'POS (tills)', connected: false, freshness: '2026-11-14T18:00', coverage: 'Harbor Gallery: complete; Old Town: gap on 14 Nov', recon: 'gap', gaps: 1,
    affects: ['Sales & Till', 'Close & VAT', 'Store Home: Old Town revenue', 'Deep Dive: Sales & Margin'] },
  { id: 'erp', name: 'ERP (product and purchasing)', connected: false, freshness: '2026-11-13T23:00', coverage: 'All SKUs except CB-Belt', recon: 'ok', gaps: 1, affects: ['CB-Belt gross margin'] },
  { id: 'scan', name: 'Warehouse / scanner', connected: false, freshness: '2026-11-14T17:55', coverage: 'Both stores', recon: 'ok', gaps: 0, affects: [] },
  { id: 'bank', name: 'Bank', connected: false, freshness: '2026-11-14T07:00', coverage: 'Operating account', recon: 'partial', gaps: 1, affects: ['Bank Lines'] },
  { id: 'crm', name: 'CRM / consents', connected: false, freshness: '2026-11-14T18:00', coverage: 'Clients of both stores', recon: 'ok', gaps: 0, affects: [] },
];
export const TEAM = {
  rota: [
    { day: 'Sat 15 Nov', store: 'hg', slots: [{ person: 'mark', skills: ['ru', 'en', 'av-fit'] }, { person: 'david', skills: ['ru', 'en'] }], gap: null },
    { day: 'Sat 22 Nov', store: 'hg', slots: [{ person: 'mark', skills: ['ru', 'en'] }], gap: 'No one who knows the Atelier Verve fit on the capsule arrival day' },
  ],
  academy: [{ id: 'AC-7', title: 'Atelier Verve fit: coats and jackets', minutes: 12, assigned: ['mark'], state: 'assigned' }],
  recognition: [{ to: 'mark', by: 'david', for: 'Flawless receiving of SH-AV-311 and mentoring a new colleague', at: '2026-11-14' }],
  feed: [{ at: '2026-11-14T09:00', text: 'Atelier Verve delivery arrived: AV-08 38/40 — display after receiving', by: 'david' }],
  myPerformance: { mark: { promisesKept: 7, promisesOpen: 2, followUps: 11, fittings: 5, skills: ['av-fit'], salesNetInShift: 1084000 } },
};
export const AUDIT = [
  { at: '2026-11-10T10:02', by: 'viktor', what: 'Store manager role (Harbor Gallery) assigned to David' },
  { at: '2026-11-12T16:40', by: 'viktor', what: 'Rule: markdown > 20% approved by Owner only' },
];
export const APPROVAL_RULES = [
  { area: 'OTB: limit change and overrun', prepares: 'buyer', approves: 'owner' },
  { area: 'Markdown', prepares: 'buyer', approves: 'owner' },
  { area: 'Payment pack', prepares: 'finance', approves: 'owner' },
  { area: 'External data sharing with a brand', prepares: 'buyer', approves: 'owner' },
];
export const BRAND_NETWORK = [
  { brand: 'av', attention: 'Meeting needed', items: ['2 discrepancy acts (DA-0418, DA-0402)', 'SS27 showroom in 9 days'], agreements: ['No discount before 26 Dec, no deeper than 30%'] },
  { brand: 'cb', attention: 'Open discrepancy', items: ['Order CB-219 above limit', 'Prepayment terms not confirmed'], agreements: [] },
];
