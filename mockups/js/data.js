// [Проект] / Mockup — fictional data only (Maison Solaris). Never real companies, brands, people or figures.
// Money is integer euro cents. Every amount states its base: `net` (без НДС) and `vat` are separate fields, never summed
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
  { id: 'viktor', name: 'Виктор', role: 'owner' },
  { id: 'sofia', name: 'София', role: 'buyer' },
  { id: 'david', name: 'Давид', role: 'store', store: 'hg' },
  { id: 'mark', name: 'Марк', role: 'advisor', store: 'hg' },
  { id: 'klara', name: 'Клара', role: 'finance' },
  { id: 'lena', name: 'Лена', role: 'advisor', store: 'ot' },
];

// Styles and SKUs. cost = landed unit cost (без НДС); retail = original retail incl. VAT.
export const STYLES = [
  { id: 'AV-08', brand: 'av', name: 'Пальто AV-08', category: 'Верхняя одежда', gender: 'Женское', cost: 41000, retail: 129000, img: 'coat' },
  { id: 'AV-21', brand: 'av', name: 'Жакет AV-21', category: 'Верхняя одежда', gender: 'Женское', cost: 26000, retail: 79000, img: 'jacket' },
  { id: 'AV-33', brand: 'av', name: 'Брюки AV-33', category: 'Брюки', gender: 'Женское', cost: 11000, retail: 34000, img: 'trousers' },
  { id: 'SV-14', brand: 'av', name: 'Свитер SV-14', category: 'Трикотаж', gender: 'Мужское', cost: 9000, retail: 29000, img: 'knit' },
  { id: 'CB-Loafer', brand: 'cb', name: 'Лоферы CB-Loafer', category: 'Обувь', gender: 'Женское', cost: 16000, retail: 49000, img: 'loafer' },
  { id: 'CB-Tote', brand: 'cb', name: 'Сумка CB-Tote', category: 'Аксессуары', gender: 'Женское', cost: 19000, retail: 59000, img: 'bag' },
  { id: 'CB-Belt', brand: 'cb', name: 'Ремень CB-Belt', category: 'Аксессуары', gender: 'Мужское', cost: 5000, retail: 16000, img: 'belt' },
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

// Sales by style and store, season to date (W46). Separate fields: full-price value, discounts, returns, net (без НДС), VAT.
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
    variance: { kind: 'tender_mismatch', amount: 29000, cause: 'Возврат #4103 проведён наличными, исходная продажа #4061 была по карте' } },
  { id: 'hg-2026-11-13', store: 'hg', date: '2026-11-13', state: 'closed_reconciled', cashier: 'mark',
    tillCash: 20000, terminalCard: 410000, receiptsCash: 20000, receiptsCard: 410000, returnsCard: 0, returnsCash: 0, variance: null },
  { id: 'ot-2026-11-14', store: 'ot', date: '2026-11-14', state: 'no_source', cashier: 'lena', variance: null },
];

// Inbound: the five-step ribbon (expected → shipped → physically received → discrepancies → available).
export const SHIPMENTS = [
  { id: 'SH-AV-311', brand: 'av', order: 'AV-114', store: 'hg', stage: 'received', arrivedAt: '2026-11-14T08:40', due: '2026-11-14', owner: 'david',
    priority: 'Дефицитные размеры ключевой капсулы: Пальто AV-08 38 и 40 продаются быстрее поступления', boxes: 2,
    lines: [{ sku: 'AV-08-38', expected: 3, counted: 3 }, { sku: 'AV-08-40', expected: 3, counted: 2 }], discrepancyAct: 'DA-0418' },
  { id: 'SH-CB-207', brand: 'cb', order: 'CB-219', store: 'hg', stage: 'received', arrivedAt: '2026-11-14T09:15', due: '2026-11-15', owner: 'david',
    priority: 'Аксессуары, есть остаток в зале; не блокирует продажи', boxes: 1, lines: [{ sku: 'CB-Tote-U', expected: 4, counted: 4 }] },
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
    { no: '04', style: 'CB-Tote', sizes: 'U', units: 30, cost: 19000, retail: 59000, duplicate: true, note: 'Дублирует строку 03 по модели; сверх лимита бренда' } ] },
];

// Delivery Release (Buying × Finance). Buyer sees status and reason only, never bank balances.
export const RELEASES = [
  { id: 'REL-AV-121', brand: 'av', order: 'AV-121', commitment: 1840000, due: '2026-11-17', effect: 'Пустые базовые размеры 38–40 в Old Town', status: 'waiting_finance', hold: null, buyerPriority: 1 },
  { id: 'REL-CB-224', brand: 'cb', order: 'CB-224', commitment: 2260000, due: '2026-11-20', effect: 'Пополнение лоферов 38 в Harbor Gallery', status: 'held', hold: 'Предоплата 30% по условиям договора; условия поставщика не подтверждены', buyerPriority: 2 },
];

// Finance: invoices, bank lines, payment pack, close & VAT.
export const INVOICES = [
  { id: 'INV-884', supplier: 'av', order: 'AV-114', net: 1107000, vat: 0, due: '2026-11-28', status: 'disputed', owner: 'klara',
    lines: [{ no: '01', style: 'AV-08', billed: 24, unitNet: 41000, received: 24 }, { no: '02', style: 'AV-08 size 40', billed: 3, unitNet: 41000, received: 2, act: 'DA-0418' }],
    diff: 41000, reason: 'Выставлена единица, не принятая на приёмке (акт DA-0418)' },
  { id: 'INV-889', supplier: 'cb', order: 'CB-219', net: 1980000, vat: 0, due: '2026-12-05', status: 'matched', owner: 'klara', lines: [], diff: 0, noLines: true },
  { id: 'INV-901', supplier: 'cb', order: null, net: 120000, vat: 22800, due: '2026-11-30', status: 'unlinked', owner: 'klara', lines: [], diff: null, reason: 'Связь с приёмкой не установлена' },
];
export const BANK = {
  // Bank balances: Finance and Owner only (T-04).
  accounts: [{ id: 'acc-op', name: 'Операционный счёт', balance: 31250000, asOf: '2026-11-14T07:00' }],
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
    { item: 'Все смены POS закрыты и сверены', state: 'blocked', source: 'Sales & Till', owner: 'david', note: 'Смена Harbor Gallery 14.11 открыта; Old Town 14.11 — нет источника' },
    { item: 'Банковская выписка до конца периода', state: 'open', source: 'Bank', owner: 'klara' },
    { item: 'Счета сопоставлены с приёмкой', state: 'open', source: 'Supplier Invoices', owner: 'klara', note: 'INV-884 спор, INV-901 без связки' },
    { item: 'Предварительный НДС рассчитан', state: 'done', source: 'Close & VAT', owner: 'klara' },
  ],
};

// Clients (Sales advisor's own portfolio only, T-01).
export const CLIENTS = [
  { id: 'c-001', name: 'Анна Ковалёва', advisor: 'mark', store: 'hg', sizes: { 'Верхняя одежда': '38', Обувь: '38' }, prefers: ['av'], channels: { whatsapp: true, email: true, sms: false },
    lastContact: '2026-10-29', openRequest: 'Тёплое пальто к декабрю, размер 38', notes: 'Предпочитает короткие сообщения', promises: [] ,
    purchases: [{ at: '2026-03-12', style: 'AV-21', size: '38' }] },
  { id: 'c-002', name: 'Ирина Белова', advisor: 'mark', store: 'hg', sizes: { Обувь: '38' }, prefers: ['cb'], channels: { whatsapp: false, email: true, sms: false },
    lastContact: '2026-11-12', openRequest: null, notes: null,
    promises: [{ text: 'Подгонка рукавов Жакета AV-21 к 13.11', due: '2026-11-13', state: 'overdue' }], purchases: [{ at: '2026-11-02', style: 'AV-21', size: '38' }] },
  { id: 'c-007', name: 'Мария Орлова', advisor: 'mark', store: 'hg', sizes: { 'Верхняя одежда': '38' }, prefers: ['av'], channels: { whatsapp: true, email: false, sms: false },
    lastContact: '2026-11-02', openRequest: null, notes: null, promises: [{ text: 'Отложено AV-08 38 до 16.11', due: '2026-11-16', state: 'open' }], purchases: [] },
  { id: 'c-101', name: 'Ольга Серова', advisor: 'lena', store: 'ot', sizes: { 'Верхняя одежда': '40' }, prefers: ['av'], channels: { whatsapp: true, email: true, sms: false },
    lastContact: '2026-11-01', openRequest: 'Пальто 40', notes: 'Личная заметка коллеги', promises: [], purchases: [] },
];
export const MESSAGES = [
  { client: 'c-001', at: '2026-10-29T13:00', by: 'mark', channel: 'whatsapp', text: 'Анна, пальто AV-08 ожидаем в ноябре, напишу, как только примем.' },
];

// Decisions (Decision Room). Four statuses kept apart: idea → draft → approval → verified.
export const DECISIONS = [
  { id: 'D-31', stores: ['ot', 'hg'], status: 'approval', title: 'Перенос Пальто AV-08 (38, 42) из Old Town в Harbor Gallery', module: 'Season Progress', owner: 'sofia', approver: 'viktor',
    impact: 'Сохраняет полную цену на 5 ед.; ~€2 790 валовой прибыли без НДС (прогноз)', due: '2026-11-16', checkMetric: 'Продажи AV-08 HG за 14 дней', checkDate: '2026-11-30',
    evidence: [{ dd: 'brands', path: ['av', 'Женское', 'Верхняя одежда', 'AV-08', 'ot'] }, { dd: 'stock', path: ['ot', 'Верхняя одежда', 'AV-08'] }], snapshot: '2026-11-14T18:00' },
  { id: 'D-29', stores: [], status: 'draft', title: 'Сократить строку 04 заказа CB-219 (Сумка CB-Tote ×30)', module: 'Buying / OTB', owner: 'sofia', approver: 'viktor',
    impact: 'Возвращает Casa Bellini в лимит OTB: −€5 700 обязательств', due: '2026-11-18', checkMetric: 'Остаток OTB Casa Bellini ≥ 0', checkDate: '2026-11-20',
    evidence: [{ dd: 'otb', path: ['FW26', 'cb', 'CB-219', '04'] }], snapshot: '2026-11-14T18:00' },
  { id: 'D-33', stores: ['ot'], status: 'idea', title: 'Падение маржи Casa Bellini в Old Town', module: 'Owner Intelligence', owner: 'atlas', approver: null,
    impact: 'Требует разбора: ручные скидки и возвраты лоферов', due: null, evidence: [{ dd: 'sales', path: ['ms', 'ot'] }], snapshot: '2026-11-14T18:00' },
  { id: 'D-35', stores: ['hg'], status: 'idea', title: 'Расхождение кассы Harbor Gallery 14.11: возврат #4103 наличными по карточной продаже', module: 'Sales & Till', owner: 'atlas', approver: null,
    impact: 'Корректировка способа возврата до закрытия смены', due: '2026-11-14', evidence: [{ dd: 'sales', path: ['ms', 'hg'] }], snapshot: '2026-11-14T18:00' },
  { id: 'D-21', stores: ['ot'], status: 'verified', title: 'Перенос Жакета AV-21 40 в Old Town (октябрь)', module: 'Season Progress', owner: 'sofia', approver: 'viktor',
    impact: 'Прогноз: 3 ед. за 14 дней · Факт: 3 ед.', due: '2026-10-20', checkMetric: 'Продажи AV-21 40 OT', checkDate: '2026-11-03', forecast: 3, actual: 3, evidence: [], snapshot: '2026-10-18T18:00' },
];
export const TASKS = [
  { id: 'T-58', title: 'Отправить AV-08 (38×3, 42×2) из Old Town в Harbor Gallery', owner: 'lena', store: 'ot', due: '2026-11-17', status: 'blocked',
    blocker: 'Курьер не подтвердил окно', source: 'D-31', criterion: 'Подтверждённый документ перемещения', mustVerify: true },
  { id: 'T-59', title: 'Закрыть акт расхождения DA-0418 (AV-08 40, −1)', owner: 'david', store: 'hg', due: '2026-11-15', status: 'in_progress', source: 'SH-AV-311', criterion: 'Закрытый акт приёмки', mustVerify: true },
  { id: 'T-60', title: 'Пройти модуль Academy «Посадка Atelier Verve»', owner: 'mark', store: 'hg', due: '2026-11-21', status: 'new', source: 'Team & Academy', criterion: 'Модуль пройден', mustVerify: false },
];
export const SOURCES = [
  { id: 'pos', name: 'POS (кассы)', connected: false, freshness: '2026-11-14T18:00', coverage: 'Harbor Gallery: полностью; Old Town: пропуск 14.11', recon: 'gap', gaps: 1,
    affects: ['Sales & Till', 'Close & VAT', 'Store Home: выручка Old Town', 'Deep Dive: Sales & Margin'] },
  { id: 'erp', name: 'ERP (товар и закупки)', connected: false, freshness: '2026-11-13T23:00', coverage: 'Все SKU, кроме CB-Belt', recon: 'ok', gaps: 1, affects: ['Валовая маржа CB-Belt'] },
  { id: 'scan', name: 'Склад / сканер', connected: false, freshness: '2026-11-14T17:55', coverage: 'Оба магазина', recon: 'ok', gaps: 0, affects: [] },
  { id: 'bank', name: 'Банк', connected: false, freshness: '2026-11-14T07:00', coverage: 'Операционный счёт', recon: 'partial', gaps: 1, affects: ['Bank Lines'] },
  { id: 'crm', name: 'CRM / согласия', connected: false, freshness: '2026-11-14T18:00', coverage: 'Клиенты обоих магазинов', recon: 'ok', gaps: 0, affects: [] },
];
export const TEAM = {
  rota: [
    { day: 'Сб 15.11', store: 'hg', slots: [{ person: 'mark', skills: ['ru', 'en', 'av-fit'] }, { person: 'david', skills: ['ru', 'en'] }], gap: null },
    { day: 'Сб 22.11', store: 'hg', slots: [{ person: 'mark', skills: ['ru', 'en'] }], gap: 'Нет сотрудника со знанием посадки Atelier Verve на день прихода капсулы' },
  ],
  academy: [{ id: 'AC-7', title: 'Посадка Atelier Verve: пальто и жакеты', minutes: 12, assigned: ['mark'], state: 'assigned' }],
  recognition: [{ to: 'mark', by: 'david', for: 'Безупречная приёмка SH-AV-311 и наставничество новой коллеги', at: '2026-11-14' }],
  feed: [{ at: '2026-11-14T09:00', text: 'Пришла поставка Atelier Verve: AV-08 38/40 — поставить на витрину после приёмки', by: 'david' }],
  myPerformance: { mark: { promisesKept: 7, promisesOpen: 2, followUps: 11, fittings: 5, skills: ['av-fit'], salesNetInShift: 1084000 } },
};
export const AUDIT = [
  { at: '2026-11-10T10:02', by: 'viktor', what: 'Роль Store manager (Harbor Gallery) назначена Давиду' },
  { at: '2026-11-12T16:40', by: 'viktor', what: 'Правило: уценка > 20% — утверждает только Owner' },
];
export const APPROVAL_RULES = [
  { area: 'OTB: изменение лимита и превышение', prepares: 'buyer', approves: 'owner' },
  { area: 'Уценка', prepares: 'buyer', approves: 'owner' },
  { area: 'Платёжный пакет', prepares: 'finance', approves: 'owner' },
  { area: 'Внешняя отправка данных бренду', prepares: 'buyer', approves: 'owner' },
];
export const BRAND_NETWORK = [
  { brand: 'av', attention: 'Нужна встреча', items: ['2 акта расхождения (DA-0418, DA-0402)', 'Шоурум SS27 через 9 дней'], agreements: ['Скидка не раньше 26.12, не глубже 30%'] },
  { brand: 'cb', attention: 'Открытое расхождение', items: ['Заказ CB-219 выше лимита', 'Условия предоплаты не подтверждены'], agreements: [] },
];
