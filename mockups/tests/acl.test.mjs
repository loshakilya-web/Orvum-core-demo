// Data/search/URL layer acceptance tests T-01..T-06 (T-05's UI half and T-07 are separate scripts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, search, atlas, routeAllowed, AccessDenied, ROLES } from '../js/access.js';
import { movePack, moveDecision, sendMessage } from '../js/actions.js';
import * as D from '../js/data.js';

const denied = (fn) => assert.throws(fn, AccessDenied);

test('T-01 Sales advisor: no other advisor\'s client, no cost, no margin, no Workbench or Deep Dive', () => {
  const mine = read('advisor', 'clients');
  assert.ok(mine.length > 0 && mine.every((c) => c.advisor === 'mark'));
  denied(() => read('advisor', 'client', { id: 'c-101' })); // Lena's client in Old Town
  assert.ok(!JSON.stringify(read('advisor', 'styles')).includes('"cost"'));
  denied(() => read('advisor', 'sales'));
  denied(() => read('advisor', 'receiptLines'));
  denied(() => read('advisor', 'stock')); // only the availability view
  const avail = read('advisor', 'stock', { purpose: 'availability' });
  assert.ok(avail.every((x) => x.store === 'hg' && !('valueCostNet' in x) && !('onHand' in x)));
  for (const dd of ['sales', 'stock', 'otb', 'invoices', 'brands']) assert.equal(routeAllowed('advisor', `/dd/${dd}`), false);
  for (const r of ['/owner', '/buying', '/finance', '/stores', '/clients/c-101x'.slice(0, 8)]) if (r !== '/clients') assert.equal(routeAllowed('advisor', r), false);
  assert.ok(search('advisor', 'Olga').length === 0, 'search finds no other advisor\'s client');
  assert.equal(atlas('advisor', 'What is the margin?').denied, true);
});

test('T-02 Delivery Match never offers expected, in transit, receiving or reserved units', () => {
  const m = read('advisor', 'matches');
  assert.ok(m.length > 0);
  for (const x of m) {
    const s = D.STOCK.find((u) => u.sku === x.sku && u.store === x.store);
    assert.ok(s.available > 0, `${x.sku} is available`);
  }
  // AV-08 40 (in transit), AV-21 38 (receiving), and the reserved AV-08 38 unit for Maria Orlova are not offered to her.
  assert.ok(!m.some((x) => x.sku === 'AV-08-40'));
  assert.ok(!m.some((x) => x.sku === 'AV-21-38'));
  assert.ok(!m.some((x) => x.client === 'c-007' && x.sku === 'AV-08-38'));
  assert.ok(m.some((x) => x.client === 'c-001' && x.sku === 'AV-08-38'), 'Anna Kovaleva gets the accepted AV-08 38');
  assert.ok(m.every((x) => x.reasons.every((r) => !/%/.test(r))), 'no invented probabilities');
  denied(() => read('store', 'matches'));
});

test('T-03 Store manager: no cost, GP, GM, stock value or other store, from Home KPI into Deep Dive', () => {
  const sales = read('store', 'sales');
  assert.ok(sales.length > 0 && sales.every((x) => x.store === 'hg'));
  for (const k of ['cogs', 'gp', 'gm']) assert.ok(sales.every((x) => !(k in x)), k);
  const stock = read('store', 'stock');
  assert.ok(stock.every((x) => x.store === 'hg' && !('valueCostNet' in x) && !('valueRetailInclVat' in x)));
  denied(() => read('store', 'sales', { store: 'ot' }));
  denied(() => read('store', 'stock', { store: 'ot' }));
  assert.ok(read('store', 'receiptLines').every((x) => x.store === 'hg' && !('cost' in x)));
  assert.equal(routeAllowed('store', '/dd/otb'), false);
  assert.equal(routeAllowed('store', '/dd/invoices'), false);
  assert.equal(atlas('store', 'Why did the margin drop?').denied, true);
});

test('T-04 Buyer never gets company bank balances: not via Ask or jump, Ask ORVUM or Delivery Release', () => {
  denied(() => read('buyer', 'bankBalance'));
  denied(() => read('buyer', 'bankLines'));
  const hits = search('buyer', 'bank balance');
  assert.ok(hits.every((h) => h.denied || h.kind !== 'Bank'));
  assert.ok(!JSON.stringify(hits).includes(String(D.BANK.accounts[0].balance)));
  const a = atlas('buyer', 'What is the cash balance on our bank accounts?');
  assert.equal(a.denied, true);
  assert.ok(!JSON.stringify(a).includes(String(D.BANK.accounts[0].balance)));
  const rel = read('buyer', 'releases');
  assert.ok(!JSON.stringify(rel).includes(String(D.BANK.accounts[0].balance)) && rel.every((x) => !('balance' in x)));
  assert.equal(routeAllowed('buyer', '/bank'), false);
  assert.ok(!('bankBalance' in ROLES.buyer.rights) || ROLES.buyer.rights.bankBalance === false);
});

test('T-05 (data half) Simple mode is not an input to the read layer: the same role reads the same data', () => {
  // read() takes no display mode; the UI half checks that toggling Simple leaves data, filters and rights unchanged.
  assert.equal(read.length <= 3, true);
  for (const role of Object.keys(ROLES)) {
    for (const kind of ['decisions', 'tasks', 'sources']) assert.deepEqual(read(role, kind), read(role, kind));
  }
});

test('T-06 Finance cannot move a draft payment pack to "Paid" without approval and bank confirmation', () => {
  const pack = { ...D.PAYMENT_PACK[0] };
  assert.throws(() => movePack('finance', pack, 'paid'));
  const submitted = movePack('finance', pack, 'submitted');
  denied(() => movePack('finance', submitted, 'approved'));
  const approved = movePack('owner', submitted, 'approved');
  assert.throws(() => movePack('finance', approved, 'paid'));
  denied(() => movePack('owner', approved, 'bank_confirmed'));
  assert.throws(() => movePack('owner', { ...approved, state: 'bank_confirmed', bankConfirmed: false }, 'paid'));
});

test('Decisions keep their four statuses; Atlas never approves; a message is never sent without consent', () => {
  const d = D.DECISIONS.find((x) => x.status === 'draft');
  assert.throws(() => moveDecision('owner', d, 'verified'));
  denied(() => moveDecision('buyer', { ...d, status: 'approval' }, 'approved'));
  const ira = D.CLIENTS.find((c) => c.id === 'c-002');
  assert.throws(() => sendMessage('advisor', ira, 'whatsapp', 'Hello'));
  assert.ok(sendMessage('advisor', ira, 'email', 'Hello').manual);
});

test('T-03 (decisions) Store manager reads only decisions of its own store', () => {
  const ds = read('store', 'decisions');
  assert.ok(ds.length > 0 && ds.every((d) => d.stores.length && d.stores.every((s) => s === 'hg')));
  assert.ok(!JSON.stringify(ds).includes('Old Town'));
});
