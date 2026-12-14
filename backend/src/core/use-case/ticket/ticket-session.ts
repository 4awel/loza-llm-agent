import type { Ticket } from '@/core/entity/ticket.entity';
import type { Conversation } from '@/core/repositories/abstracts/types/conversation';
import type { CloseReason } from '@/core/ticket/types/ticket-action';

const minute = 60_000;
const maxDuration = 120 * minute;
const notices: Record<CloseReason, string> = {
  client: 'Вы завершили диалог с менеджером.',
  manager: 'Менеджер завершил диалог.',
  waiting: 'Менеджер не успел ответить за 10 минут. Диалог завершён.',
  idle: 'Диалог завершён после 30 минут без сообщений.',
  limit: 'Прошло два часа. Диалог с менеджером завершён.',
};

export function deadline(waitingForManager: boolean, createdAt = new Date()) {
  const duration = (waitingForManager ? 10 : 30) * minute;
  return new Date(
    Math.min(Date.now() + duration, createdAt.getTime() + maxDuration),
  );
}

export async function finishTicket(
  chat: Conversation,
  ticket: Ticket,
  reason: CloseReason,
) {
  await chat.closeTicket(ticket.id, reason);
  await chat.audit('ticket.closed.' + reason);
  await chat.post(
    'assistant',
    notices[reason] +
      ' Теперь вам снова отвечает виртуальный помощник. При необходимости позовите менеджера ещё раз.',
    'Обращение №' + ticket.id,
  );
}

// Called under the same per-user lock as replies, handoff and manual closure.
export async function activeTicket(chat: Conversation) {
  const ticket = await chat.ticket();
  if (!ticket || ticket.expiresAt.getTime() > Date.now()) return ticket;
  const atLimit =
    ticket.expiresAt.getTime() >= ticket.createdAt.getTime() + maxDuration;
  await finishTicket(
    chat,
    ticket,
    atLimit ? 'limit' : ticket.waitingForManager ? 'waiting' : 'idle',
  );
  return null;
}
