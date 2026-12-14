import type { Message } from '@/models/support';
export function Messages({ items }: { items: Message[] }) {
  return (
    <ol className="thread">
      {items.map((m) => (
        <li key={m.id} className={'bubble ' + m.author}>
          <small>
            {
              {
                assistant: 'Помощник Loza365',
                client: 'Клиент',
                manager: 'Менеджер',
              }[m.author]
            }{' '}
            ·{' '}
            {new Date(m.createdAt).toLocaleTimeString('ru-RU', {
              hour: '2-digit',
              minute: '2-digit',
              timeZone: 'Europe/Moscow',
            })}{' '}
            МСК
          </small>
          <p>{m.text}</p>
          {m.source &&
            (m.author === 'assistant' && m.source.startsWith('Ответ ИИ · ') ? (
              <small className="model-reply">{m.source}</small>
            ) : m.author === 'assistant' && m.source.startsWith('Без ИИ · ') ? (
              <small className="model-fallback">{m.source}</small>
            ) : (
              <small>Источник · {m.source}</small>
            ))}
        </li>
      ))}
    </ol>
  );
}
