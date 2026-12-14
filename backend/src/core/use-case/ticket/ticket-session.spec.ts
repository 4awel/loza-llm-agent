import { ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Ticket } from '@/core/entity/ticket.entity';
import type { Conversation } from '@/core/repositories/abstracts/types/conversation';
import { SupportRepository } from '@/core/repositories/abstracts/support.repository';
import { ChatUseCase } from '@/core/use-case/chat/chat.use-case';
import { TicketUseCase } from '@/core/use-case/ticket/ticket.use-case';
import { KnowledgeModel } from '@/integration/knowledge';
import { deadline } from '@/core/use-case/ticket/ticket-session';

describe('Сессия менеджера', () => {
  const manager = {
    id: 'manager',
    name: 'Менеджер',
    email: 'manager@loza.test',
    manager: true,
  };
  const minute = 60_000;
  const start = new Date('2026-12-14T16:00:00Z');
  let session: Ticket | null;
  let tickets: TicketUseCase;
  let client: ChatUseCase;
  const post = jest.fn();
  const audit = jest.fn();
  const closeTicket = jest.fn(() => {
    session = null;
  });
  const setDeadline = jest.fn();
  const room = {
    messages: () => Promise.resolve([]),
    ticket: () => Promise.resolve(session),
    post,
    audit,
    closeTicket,
    setDeadline,
  };
  const props = {
    id: 1,
    userId: 'client',
    managerId: manager.id,
    reason: 'Вопрос',
    facts: '',
    question: '',
    urgent: true,
    createdAt: start,
    expiresAt: new Date(start.getTime() + 10 * minute),
    waitingForManager: true,
  };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ChatUseCase,
        TicketUseCase,
        {
          provide: KnowledgeModel,
          useValue: {
            source: 'Groq',
            generate: () =>
              Promise.resolve({ answer: 'Я на связи!', articles: [] }),
          },
        },
        {
          provide: SupportRepository,
          useValue: {
            run: (
              _id: string,
              work: (chat: Conversation) => Promise<unknown>,
            ) => work(room as unknown as Conversation),
            expiredTicketUsers: () => Promise.resolve(['client']),
          },
        },
      ],
    }).compile();
    tickets = module.get(TicketUseCase);
    client = module.get(ChatUseCase);
  });
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers({ now: start });
    session = new Ticket(props);
  });
  afterEach(() => {
    tickets.onModuleDestroy();
    jest.useRealTimers();
  });

  it('клиент может завершить ожидание, повторное нажатие безопасно', async () => {
    session = new Ticket({ ...props, managerId: null });
    await client.close('client', 1);
    await client.close('client', 1);
    expect(closeTicket).toHaveBeenCalledTimes(1);
    expect(closeTicket).toHaveBeenCalledWith(1, 'client');
    expect(post).toHaveBeenCalledTimes(1);
  });
  it('проверяет назначение сотрудника и номер обращения', async () => {
    await expect(
      tickets.manage({ ...manager, id: 'other' }, 'client', 'close', 1),
    ).rejects.toThrow(ConflictException);
    await expect(tickets.manage(manager, 'client', 'close', 2)).rejects.toThrow(
      ConflictException,
    );
    await expect(client.close('client', 2)).rejects.toThrow(ConflictException);
    expect(closeTicket).not.toHaveBeenCalled();
    await tickets.manage(manager, 'client', 'close', 1);
    expect(closeTicket).toHaveBeenCalledWith(1, 'manager');
  });
  it('повторные сообщения не продлевают ожидание, таймер работает без открытого чата', async () => {
    tickets.onModuleInit();
    jest.setSystemTime(start.getTime() + 9 * minute);
    await client.message('client', 'Вы здесь?');
    expect(setDeadline).not.toHaveBeenCalled();
    await jest.advanceTimersByTimeAsync(minute);
    expect(closeTicket).toHaveBeenCalledWith(1, 'waiting');
    expect(audit).toHaveBeenCalledWith('ticket.closed.waiting');
  });
  it('после ответа даёт 30 минут и ограничивает общую сессию двумя часами', async () => {
    await tickets.manage(manager, 'client', 'reply', 1, 'Готово');
    expect(setDeadline).toHaveBeenCalledWith(
      1,
      new Date(start.getTime() + 30 * minute),
      false,
    );
    jest.setSystemTime(start.getTime() + 115 * minute);
    expect(deadline(false, start)).toEqual(
      new Date(start.getTime() + 120 * minute),
    );
    expect(deadline(true, start)).toEqual(
      new Date(start.getTime() + 120 * minute),
    );
  });
  it('при следующем сообщении возвращает помощника после простоя', async () => {
    session = new Ticket({
      ...props,
      waitingForManager: false,
      expiresAt: deadline(false, start),
    });
    jest.setSystemTime(start.getTime() + 30 * minute);
    await client.message('client', 'Как дела?');
    expect(closeTicket).toHaveBeenCalledWith(1, 'idle');
    expect(post).toHaveBeenLastCalledWith(
      'assistant',
      expect.stringContaining('на связи'),
      'Ответ ИИ · Groq',
    );
  });
});
