// [Проект] / Mockup — state transitions, judged by role. Nothing here pays, files, sends or changes a price.
import { AccessDenied, can, roleOf } from './access.js';

/** Payment pack: draft → submitted (Finance prepares) → approved (Owner) → bank_confirmed (bank event) → paid.
 *  "Paid" is reachable only from bank_confirmed, which needs an approved pack (T-06). */
const PACK_NEXT = { draft: ['submitted'], submitted: ['approved', 'draft'], approved: ['bank_confirmed'], bank_confirmed: ['paid'] };
export function movePack(role, pack, to) {
  if (!(PACK_NEXT[pack.state] ?? []).includes(to)) throw new Error(`Недопустимый переход: ${pack.state} → ${to}`);
  if (to === 'submitted' && !can(role, 'preparePayments')) throw new AccessDenied('подготовка платёжного пакета');
  if (to === 'approved' && !can(role, 'approvePayments')) throw new AccessDenied('утверждение платежа');
  if (to === 'bank_confirmed') throw new AccessDenied('подтверждение приходит только из банка');
  if (to === 'paid' && !pack.bankConfirmed) throw new Error('«Оплачено» только после подтверждения банка');
  return { ...pack, state: to };
}

/** Decisions: idea → draft → approval → verified, never skipped. Only an approver approves; Atlas never approves. */
const DEC_NEXT = { idea: ['draft'], draft: ['approval'], approval: ['approved'], approved: ['verified'] };
export function moveDecision(role, d, to) {
  if (!(DEC_NEXT[d.status] ?? []).includes(to)) throw new Error(`Недопустимый переход: ${d.status} → ${to}`);
  if (to === 'approved' && !can(role, 'approveDecisions')) throw new AccessDenied('утверждение решения');
  if (to === 'verified' && !d.checkDate) throw new Error('Без контрольной метрики и даты решение не проверить');
  return { ...d, status: to };
}

/** Markdown: the price never changes automatically; an approved markdown is a decision record, applied by a person. */
export function approveMarkdown(role, item) {
  if (roleOf(role) && !can(role, 'approveDecisions')) throw new AccessDenied('утверждение уценки');
  if (!item.recheckDate) throw new Error('Нужна дата перепроверки');
  return { ...item, approved: true, priceChanged: false };
}

/** Client message: a draft the advisor edits and sends by hand; blocked without consent for the channel. */
export function sendMessage(role, client, channel, text) {
  if (role !== 'advisor') throw new AccessDenied('отправка сообщения клиенту');
  if (!client.channels?.[channel]) throw new Error('Нет согласия клиента на этот канал — отправка заблокирована');
  if (!text.trim()) throw new Error('Пустое сообщение');
  return { sent: true, manual: true, at: new Date().toISOString(), channel };
}

/** A task that needs a verifying fact cannot be closed without one. */
export function closeTask(role, task, fact) {
  if (task.mustVerify && !fact) throw new Error(`Нужен подтверждающий факт: ${task.criterion}`);
  return { ...task, status: 'done', fact };
}
