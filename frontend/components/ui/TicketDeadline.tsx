import type { TicketSession } from '@/models/support';

export function TicketDeadline({ ticket }: { ticket: TicketSession }) {
  const end = new Date(ticket.expiresAt);
  return (
    <p className="text-sm">
      {ticket.waitingForManager
        ? 'Без ответа менеджера'
        : 'Без новых сообщений'}{' '}
      диалог завершится в{' '}
      <time dateTime={ticket.expiresAt}>
        {end.toLocaleTimeString('ru-RU', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Europe/Moscow',
        })}{' '}
        МСК
      </time>
      .
    </p>
  );
}
