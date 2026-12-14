'use client';
import { useState } from 'react';
import { SupportService as service } from '@/services/support.service';
import { useAction, usePolling } from '@/composables/useSupport';
import { TicketDeadline } from '@/components/ui/TicketDeadline';
import { Messages } from '@/components/ui/Messages';
export function Chat() {
  const { data, error, refresh } = usePolling(service.chat);
  const action = useAction();
  const ticket = data?.ticket;
  const [text, setText] = useState(''),
    [editing, setEditing] = useState(false),
    [scope, setScope] = useState('profile'),
    [code, setCode] = useState(''),
    [name, setName] = useState('');
  const run = (fn: () => Promise<void>) =>
    action.act(async () => {
      await fn();
      refresh();
    });
  return (
    <>
      <h1>Чат поддержки</h1>
      <a className="link" href="/email">
        Почта для входа
      </a>
      <section className="panel">
        <div className="intro">
          <small>Loza365</small>
          <h2>Чем вам помочь?</h2>
          <p>
            Я виртуальный помощник Loza365. Помогу проверить заказ, исправить
            имя или узнать, где фото вашей лозы.
          </p>
        </div>
        {!data && !error && <p>Загружаем диалог…</p>}
        {data && (
          <>
            <Messages items={data.messages} />
            {ticket ? (
              <section className="notice flex flex-wrap items-center justify-between gap-3">
                <div>
                  <strong>
                    Обращение №{ticket.id} ·{' '}
                    {ticket.claimed
                      ? 'Менеджер в диалоге'
                      : 'Ожидает менеджера'}
                  </strong>
                  <TicketDeadline ticket={ticket} />
                </div>
                <button
                  type="button"
                  disabled={action.busy}
                  onClick={() => run(() => service.closeChat(ticket.id))}
                >
                  Завершить диалог
                </button>
              </section>
            ) : (
              <div className="chips">
                {[
                  'Мои сертификаты',
                  'Где фото?',
                  'Как подарить и активировать сертификат?',
                  'Менеджер',
                ].map((s) => (
                  <button
                    disabled={action.busy}
                    key={s}
                    onClick={() => run(() => service.send(s))}
                  >
                    {s}
                  </button>
                ))}
                <button onClick={() => setEditing((v) => !v)}>
                  Исправить имя
                </button>
              </div>
            )}
            {editing && !data.ticket && (
              <form
                className="edit"
                onSubmit={(e) => {
                  e.preventDefault();
                  void run(async () => {
                    await service.change(
                      name,
                      scope === 'vine' ? code.trim().toUpperCase() : undefined,
                    );
                    setEditing(false);
                    setName('');
                  });
                }}
              >
                <label>
                  Что исправить
                  <select
                    value={scope}
                    onChange={(e) => setScope(e.target.value)}
                  >
                    <option value="profile">ФИО профиля</option>
                    <option value="vine">Имя в сертификате или подарке</option>
                  </select>
                </label>
                {scope === 'vine' && (
                  <label>
                    Номер сертификата
                    <input
                      required
                      placeholder="LZ-101"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                    />
                  </label>
                )}
                <label>
                  Правильное написание
                  <input
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <button disabled={action.busy}>Показать изменение</button>
              </form>
            )}
            {data.pending && (
              <div className="notice">
                <b>{data.pending.code ?? 'ФИО профиля'}</b>
                <p>
                  {data.pending.before} → {data.pending.after}
                </p>
                <div className="chips">
                  {[true, false].map((ok) => (
                    <button
                      key={String(ok)}
                      disabled={action.busy}
                      onClick={() =>
                        run(() => service.decide(data.pending!.id, ok))
                      }
                    >
                      {ok ? 'Подтвердить' : 'Отказаться'}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {action.busy && <p role="status">Обрабатываем запрос…</p>}
            <form
              className="compose"
              onSubmit={(e) => {
                e.preventDefault();
                void run(async () => {
                  await service.send(text);
                  setText('');
                });
              }}
            >
              <input
                aria-label="Сообщение"
                maxLength={2000}
                required
                placeholder="Ваше сообщение…"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <button
                className="primary"
                disabled={action.busy || !text.trim()}
              >
                Отправить
              </button>
            </form>
          </>
        )}
        {(action.error || error) && <p role="alert">{action.error || error}</p>}
      </section>
    </>
  );
}
