'use client';
import { useCallback, useState } from 'react';
import { SupportService as service } from '@/services/support.service';
import { useAction, usePolling } from '@/composables/useSupport';
import { TicketDeadline } from '@/components/ui/TicketDeadline';
import { Messages } from '@/components/ui/Messages';
import type { Ticket } from '@/models/support';
function Detail({
  ticket,
  managerId,
  refresh,
}: {
  ticket: Ticket;
  managerId: string;
  refresh: () => void;
}) {
  const load = useCallback(
    (signal: AbortSignal) => service.history(ticket.userId, ticket.id, signal),
    [ticket.userId, ticket.id],
  );
  const history = usePolling(load),
    action = useAction();
  const [text, setText] = useState('');
  return (
    <section className="panel">
      <h2>Обращение №{ticket.id}</h2>
      <p>{ticket.facts}</p>
      <p>{ticket.question}</p>
      <TicketDeadline ticket={ticket} />
      {history.data ? (
        <Messages items={history.data} />
      ) : (
        !history.error && <p>Загружаем диалог…</p>
      )}
      {ticket.managerId === managerId ? (
        <form
          className="compose"
          onSubmit={(e) => {
            e.preventDefault();
            void action.act(async () => {
              await service.reply(ticket, text);
              setText('');
              history.refresh();
              refresh();
            });
          }}
        >
          <input
            required
            maxLength={2000}
            aria-label="Ответ клиенту"
            placeholder="Ответ клиенту"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button disabled={action.busy} className="primary">
            Ответить
          </button>
          <button
            type="button"
            disabled={action.busy}
            onClick={() =>
              action.act(async () => {
                await service.closeTicket(ticket);
                refresh();
              })
            }
          >
            Завершить диалог
          </button>
        </form>
      ) : ticket.managerId ? (
        <p>В работе у коллеги</p>
      ) : (
        <button
          className="primary"
          disabled={action.busy}
          onClick={() =>
            action.act(async () => {
              await service.claim(ticket);
              refresh();
            })
          }
        >
          Взять в работу
        </button>
      )}
      {(action.error || history.error) && (
        <p role="alert">{action.error || history.error}</p>
      )}
    </section>
  );
}
export function Manager({ managerId }: { managerId: string }) {
  const { data, error, refresh } = usePolling(service.queue);
  const [selected, setSelected] = useState(() =>
    typeof window !== 'undefined' ? window.location.hash.slice(1) : '',
  );
  const current = data?.find((t) => String(t.id) === selected);
  return (
    <>
      <h1>Очередь менеджера</h1>
      {error && <p role="alert">{error}</p>}
      {!data && !error && <p>Загружаем очередь…</p>}
      {data?.length === 0 && (
        <div className="panel">Срочных обращений пока нет.</div>
      )}
      {data?.map((t) => (
        <a
          className="ticket"
          href={'#' + t.id}
          key={t.id}
          onClick={() => setSelected(String(t.id))}
        >
          <small>
            Срочно · №{t.id} ·{' '}
            {new Date(t.createdAt).toLocaleString('ru-RU', {
              timeZone: 'Europe/Moscow',
            })}{' '}
            МСК
          </small>
          <strong>{t.reason}</strong>
          <span>{t.managerId ? 'В работе' : 'Ожидает ответа'}</span>
        </a>
      ))}
      {selected && data && !current && (
        <p role="status">Обращение завершено или уже недоступно.</p>
      )}
      {current && (
        <Detail
          key={current.id}
          managerId={managerId}
          ticket={current}
          refresh={refresh}
        />
      )}
    </>
  );
}
