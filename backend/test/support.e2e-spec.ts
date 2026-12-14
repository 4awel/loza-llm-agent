import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaClient } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { AppModule } from '@/app.module';
import type { App } from 'supertest/types';
import type { ChatView } from '@/core/chat/types/chat-view';
import type { ProfileDto } from '@/core/user/dto/profile.dto';
import type { AuthUseCase } from '@/core/use-case/auth/auth.use-case';
import type { TicketUseCase } from '@/core/use-case/ticket/ticket.use-case';
import { ModelError } from '@/integration/request-completion';
import { KnowledgeModel } from '@/integration/knowledge';
const chatBody = (res: request.Response) => res.body as ChatView;
const suite = process.env.TEST_DATABASE_URL ? describe : describe.skip;
suite('Поддержка · HTTP и PostgreSQL', () => {
  let app: INestApplication<App>, db: PrismaClient;
  const password = 'local-test-password';
  const model = {
    source: 'Groq · test',
    generate: jest.fn().mockResolvedValue({
      answer: 'Я виртуальный помощник Loza365. Расскажу о сервисе.',
      articles: ['service'],
    }),
  };
  const session = async (name: string) => {
    const email = randomUUID() + '@loza.test';
    const agent = request.agent(app.getHttpServer());
    const response = await agent
      .post('/auth/register')
      .send({ email, password, name })
      .expect(201);
    return { agent, id: (response.body as ProfileDto).id, email };
  };
  beforeAll(async () => {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
    db = new PrismaClient();
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(KnowledgeModel)
      .useValue(model)
      .compile();
    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });
  afterAll(async () => {
    await app?.close();
    await db?.$disconnect();
  });
  it('сессия, справка и изоляция чужого номера', async () => {
    const a = await session('Клиент');
    for (const path of ['/user/me', '/auth/me']) {
      const expected = {
        id: a.id,
        email: a.email,
        name: 'Клиент',
        manager: false,
      };
      await a.agent.get(path).expect(200, expected);
      await request(app.getHttpServer()).get(path).expect(401);
    }
    await a.agent.get('/tickets').expect(403);
    await a.agent
      .post('/chat/messages')
      .send({ text: 'Как работает сервис?' })
      .expect(201);
    expect(
      chatBody(await a.agent.get('/chat')).messages.at(-1)?.source,
    ).toContain('service');
    expect(model.generate).toHaveBeenCalledWith(
      expect.objectContaining({
        question: 'как работает сервис',
        terms: ['сервис'],
      }),
    );
    for (const text of ['Фото LZ-102', 'Фото LZ-999999']) {
      await a.agent.post('/chat/messages').send({ text }).expect(201);
      expect(chatBody(await a.agent.get('/chat')).messages.at(-1)?.text).toBe(
        'По вашему профилю такой сертификат недоступен.',
      );
    }
    await a.agent.post('/auth/logout').send({}).expect(201);
    await a.agent.get('/chat').expect(401);
  });
  it('собирает ответ по нескольким статьям, при отказе Groq сообщает об ошибке без подстановки статьи', async () => {
    const { agent } = await session('Клиент');
    model.generate.mockResolvedValueOnce({
      answer: 'Купите лозу в подарок. Для активации отсканируйте QR-код.',
      articles: ['gift', 'activation'],
    });
    await agent
      .post('/chat/messages')
      .send({ text: 'Как подарить и активировать сертификат?' })
      .expect(201);
    const reply = chatBody(await agent.get('/chat')).messages.at(-1);
    expect(reply?.text).toContain('в подарок');
    expect(reply?.text).toContain('QR-код');
    expect(reply?.source).toContain(
      'Ответ ИИ · Groq · test · Статьи: gift, activation',
    );
    model.generate.mockRejectedValueOnce(new ModelError('MODEL_AUTH'));
    await agent
      .post('/chat/messages')
      .send({ text: 'Как подключить бота в Telegram?' })
      .expect(201);
    const chat = chatBody(await agent.get('/chat'));
    expect(chat.messages.at(-1)?.source).toContain(
      'Без ИИ · Groq · test · провайдер отклонил доступ',
    );
    expect(chat.messages.at(-1)?.text).toContain('ИИ недоступен');
    expect(chat.ticket).toBeNull();
    expect(model.generate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        terms: ['телеграм', 'подключение'],
        previous: 'как подарить и активировать сертификат',
      }),
    );
  });
  it('читает имя из актуальной записи после вопроса о заказе, не передаёт поля модели', async () => {
    const buyer = await session('Клиент'),
      owner = await session('Получатель');
    const code = 'LZ-' + randomUUID().slice(0, 8).toUpperCase();
    await db.certificate.create({
      data: {
        code,
        buyerId: buyer.id,
        name: 'Ана Миронова',
        orderStatus: 'оформлен',
        payment: 'оплачен',
        photo: 'нет',
        cabinet: 'нет',
        telegram: 'нет',
      },
    });
    const ask = async (text: string) => {
      model.generate.mockResolvedValueOnce({
        answer: 'Вот данные:\n{{данные}}',
        articles: [],
      });
      await buyer.agent.post('/chat/messages').send({ text }).expect(201);
      return chatBody(await buyer.agent.get('/chat')).messages.at(-1)!;
    };
    expect((await ask('найди инфу по ' + code.toLowerCase())).text).toContain(
      code,
    );
    expect((await ask('на чье имя он')).text).toContain(
      code + ' — Ана Миронова',
    );
    await db.certificate.update({
      where: { code },
      data: { ownerId: owner.id, name: 'Чужое имя' },
    });
    const hidden = await ask('какое имя сейчас там стоит');
    expect(hidden.text).toContain('имя доступно только владельцу');
    expect(hidden.text).not.toMatch(/Чужое|Миронова/);
    const calls = JSON.stringify(model.generate.mock.calls.slice(-3));
    expect(calls).not.toMatch(/Миронова|Чужое|LZ-|lz-/);
    expect((await buyer.agent.get('/chat')).body).toMatchObject({
      pending: null,
      ticket: null,
    });
  });
  it('проверяет владельца, активацию и повтор подтверждения', async () => {
    const buyer = await session('Покупатель'),
      owner = await session('Владелец');
    const code = 'LZ-' + randomUUID().slice(0, 8).toUpperCase();
    await db.certificate.create({
      data: {
        code,
        buyerId: buyer.id,
        name: 'Ана',
        orderStatus: 'оформлен',
        payment: 'оплачен',
        photo: 'нет',
        cabinet: 'нет',
        telegram: 'нет',
      },
    });
    const propose = async (agent: typeof buyer.agent) => {
      await agent
        .post('/chat/changes')
        .send({ code, after: 'Анна' })
        .expect(201);
      return chatBody(await agent.get('/chat')).pending!.id;
    };
    const id = await propose(buyer.agent);
    await owner.agent
      .post('/chat/changes/' + id)
      .send({ confirm: true })
      .expect(409);
    await db.certificate.update({
      where: { code },
      data: { ownerId: owner.id },
    });
    await buyer.agent
      .post('/chat/changes/' + id)
      .send({ confirm: true })
      .expect(201);
    expect(
      (await db.certificate.findUniqueOrThrow({ where: { code } })).name,
    ).toBe('Ана');
    const cancel = await propose(owner.agent);
    await owner.agent
      .post('/chat/changes/' + cancel)
      .send({ confirm: false })
      .expect(201);
    expect(
      (await db.certificate.findUniqueOrThrow({ where: { code } })).name,
    ).toBe('Ана');
    const next = await propose(owner.agent);
    const statuses = await Promise.all(
      [1, 2].map(() =>
        owner.agent
          .post('/chat/changes/' + next)
          .send({ confirm: true })
          .then((r) => r.status),
      ),
    );
    expect(statuses.sort()).toEqual([201, 409]);
    expect(await db.pdfJob.count({ where: { code } })).toBe(1);
    expect(
      (await db.certificate.findUniqueOrThrow({ where: { code } })).name,
    ).toBe('Анна');
  });
  it('сбой модели создаёт одну карточку, менеджер отвечает в том же чате', async () => {
    const client = await session('Клиент'),
      manager = await session('Сотрудник');
    await db.user.update({
      where: { id: manager.id },
      data: { manager: true },
    });
    model.generate.mockRejectedValueOnce(new Error('timeout'));
    await client.agent
      .post('/chat/messages')
      .send({ text: 'Что такое сервис?' })
      .expect(201);
    await client.agent
      .post('/chat/messages')
      .send({ text: 'Позовите менеджера' })
      .expect(201);
    const queue = (
      (await manager.agent.get('/tickets').expect(200)).body as Awaited<
        ReturnType<TicketUseCase['queue']>
      >
    ).filter((t) => t.userId === client.id);
    expect(queue).toHaveLength(1);
    const route = '/tickets/' + client.id;
    await manager.agent
      .post(route + '/messages')
      .send({ text: 'Ответ' })
      .expect(409);
    await manager.agent
      .post(route + '/claim')
      .send({})
      .expect(201);
    await manager.agent
      .post(route + '/messages')
      .send({ text: 'Проверяю статус.' })
      .expect(201);
    const body = chatBody(await client.agent.get('/chat').expect(200));
    expect(body.messages.at(-1)?.author).toBe('manager');
    expect(body.messages.filter((m) => m.author === 'assistant')).toHaveLength(
      1,
    );
  });
  it('клиент закрывает ожидание один раз и может вызвать менеджера снова', async () => {
    const { agent, id } = await session('Клиент');
    const send = (text: string) =>
      agent.post('/chat/messages').send({ text }).expect(201);
    await send('Менеджер');
    const first = chatBody(await agent.get('/chat')).ticket!;
    await send('Ещё один вопрос');
    expect(chatBody(await agent.get('/chat')).ticket?.expiresAt).toEqual(
      first.expiresAt,
    );
    const close = '/chat/tickets/' + first.id + '/close';
    await Promise.all([
      agent.post(close).expect(201),
      agent.post(close).expect(201),
    ]);
    model.generate.mockResolvedValueOnce({
      answer: 'Спасибо, я на связи!',
      articles: [],
    });
    await send('Как дела?');
    const chat = chatBody(await agent.get('/chat'));
    expect(chat.ticket).toBeNull();
    expect(chat.messages.at(-1)).toMatchObject({
      text: 'Спасибо, я на связи!',
      source: 'Ответ ИИ · Groq · test',
    });
    expect(
      await db.audit.count({ where: { userId: id, event: 'model.generated' } }),
    ).toBe(1);
    expect(
      chat.messages.filter((m) => m.text.includes('Вы завершили')),
    ).toHaveLength(1);
    await send('Менеджер');
    await agent.post(close).expect(409);
    const reopened = chatBody(await agent.get('/chat')).ticket!;
    expect(reopened.id).not.toBe(first.id);
    expect(
      await db.ticket.count({ where: { userId: id, closedReason: 'client' } }),
    ).toBe(1);
    expect(
      await db.ticket.count({ where: { userId: id, closedAt: null } }),
    ).toBe(1);
  });

  it('закрыть обращение может только его клиент или назначенный сотрудник', async () => {
    const client = await session('Клиент');
    const manager = await session('Сотрудник');
    const other = await session('Коллега');
    await db.user.updateMany({
      where: { id: { in: [manager.id, other.id] } },
      data: { manager: true },
    });
    await client.agent
      .post('/chat/messages')
      .send({ text: 'Менеджер' })
      .expect(201);
    const ticket = chatBody(await client.agent.get('/chat')).ticket!;
    const path = '/tickets/' + client.id;
    const close = path + '/' + ticket.id + '/close';
    await client.agent.post(close).expect(403);
    await manager.agent.post(close).expect(409);
    await manager.agent.post(path + '/claim?ticketId=' + ticket.id).expect(201);
    await other.agent.post(close).expect(409);
    await manager.agent
      .post(path + '/messages?ticketId=' + ticket.id)
      .send({ text: 'Готово' })
      .expect(201);
    const answered = chatBody(await client.agent.get('/chat')).ticket!;
    expect(answered.waitingForManager).toBe(false);
    expect(new Date(answered.expiresAt).getTime() - Date.now()).toBeGreaterThan(
      29 * 60000,
    );
    await client.agent
      .post('/chat/messages')
      .send({ text: 'Подскажите ещё' })
      .expect(201);
    const waiting = chatBody(await client.agent.get('/chat')).ticket!;
    expect(waiting.waitingForManager).toBe(true);
    expect(
      new Date(waiting.expiresAt).getTime() - Date.now(),
    ).toBeLessThanOrEqual(10 * 60000);
    await manager.agent.post(close).expect(201);
    const chat = chatBody(await client.agent.get('/chat'));
    expect(chat.ticket).toBeNull();
    expect(chat.messages.at(-1)?.text).toContain('Менеджер завершил');
    const queue = await manager.agent.get('/tickets').expect(200);
    expect(queue.body).not.toContainEqual(
      expect.objectContaining({ id: ticket.id }),
    );
    await client.agent
      .post('/chat/messages')
      .send({ text: 'Менеджер' })
      .expect(201);
    await manager.agent
      .post(path + '/messages?ticketId=' + ticket.id)
      .send({ text: 'Поздний ответ' })
      .expect(409);
  });

  it.each(['waiting', 'idle', 'limit'])(
    'автоматически завершает просроченный диалог (%s)',
    async (reason) => {
      const { agent, id } = await session('Клиент');
      await agent.post('/chat/messages').send({ text: 'Менеджер' }).expect(201);
      const ticket = chatBody(await agent.get('/chat')).ticket!;
      const expiresAt = new Date(Date.now() - 1000);
      const createdAt = new Date(
        expiresAt.getTime() -
          (reason === 'limit' ? 120 : reason === 'idle' ? 30 : 10) * 60000,
      );
      await db.ticket.update({
        where: { id: ticket.id },
        data: { createdAt, expiresAt, waitingForManager: reason === 'waiting' },
      });
      await agent
        .post('/chat/messages')
        .send({ text: 'Здравствуйте' })
        .expect(201);
      const chat = chatBody(await agent.get('/chat'));
      expect(chat.ticket).toBeNull();
      expect(chat.messages.at(-1)?.text).toContain('виртуальный помощник');
      expect(
        await db.ticket.count({ where: { userId: id, closedReason: reason } }),
      ).toBe(1);
    },
  );

  it('смена почты требует пароль и одноразовую ссылку, старый вход работает до подтверждения', async () => {
    const a = await session('Анна'),
      newEmail = randomUUID() + '@loza.test';
    await a.agent
      .post('/auth/email')
      .send({ email: newEmail, password: 'incorrect' })
      .expect(401);
    const response = await a.agent
      .post('/auth/email')
      .send({ email: newEmail, password })
      .expect(201);
    const token = (
      response.body as Awaited<ReturnType<AuthUseCase['requestEmail']>>
    ).link.split('#')[1];
    await a.agent
      .post('/auth/login')
      .send({ email: a.email, password })
      .expect(201);
    await a.agent.post('/auth/email/confirm').send({ token }).expect(201);
    await a.agent.post('/auth/email/confirm').send({ token }).expect(401);
    await a.agent
      .post('/auth/login')
      .send({ email: a.email, password })
      .expect(401);
    await a.agent
      .post('/auth/login')
      .send({ email: newEmail, password })
      .expect(201);
  });
});
