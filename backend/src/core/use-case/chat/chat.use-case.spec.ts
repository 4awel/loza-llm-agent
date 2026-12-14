import { Test } from '@nestjs/testing';
import { ChatUseCase } from '@/core/use-case/chat/chat.use-case';
import { SupportRepository } from '@/core/repositories/abstracts/support.repository';
import type { ConversationWork } from '@/core/repositories/abstracts/types/conversation';
import { KnowledgeModel } from '@/integration/knowledge';
import { ModelError } from '@/integration/request-completion';

describe('Генерация в чате', () => {
  let chat: ChatUseCase;
  const generate = jest.fn();
  const post = jest.fn();
  const audit = jest.fn();
  const messages = jest.fn();
  const escalate = jest.fn();
  const room = {
    post,
    audit,
    messages,
    escalate,
    profile: jest.fn(),
    setDeadline: jest.fn(),
    closeTicket: jest.fn(),
    claim: jest.fn(),
    pending: jest.fn(),
    propose: jest.fn(),
    apply: jest.fn(),
    clearPending: jest.fn(),
    ticket: jest.fn(),
    vines: jest
      .fn()
      .mockResolvedValue([
        { code: 'LZ-101', name: 'Денис', ownerId: 'client' },
      ]),
  };
  beforeEach(async () => {
    jest.clearAllMocks();
    messages.mockResolvedValue([]);
    escalate.mockResolvedValue({ id: 1 });
    const module = await Test.createTestingModule({
      providers: [
        ChatUseCase,
        {
          provide: KnowledgeModel,
          useValue: { source: 'Groq · test', generate },
        },
        {
          provide: SupportRepository,
          useValue: {
            run: (_id: string, work: ConversationWork<void>) => work(room),
          },
        },
      ],
    }).compile();
    chat = module.get(ChatUseCase);
  });
  it.each([
    'Как дела?',
    'Ты человек или ИИ?',
    'Здравствуйте',
    'Объясни короче',
    'Как подарить лозу?',
  ])('показывает текст модели для «%s»', async (text) => {
    const answer = 'Фраза из ответа модели';
    generate.mockResolvedValueOnce({ answer, articles: [] });
    await chat.message('client', text);
    expect(generate).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenLastCalledWith(
      'assistant',
      answer,
      'Ответ ИИ · Groq · test',
    );
    expect(audit).toHaveBeenCalledWith('model.generated');
    expect(escalate).not.toHaveBeenCalled();
  });
  it('объединяет реплику ИИ и проверенный список в одном сообщении', async () => {
    generate.mockResolvedValueOnce({
      answer: 'Приветствую! Я ИИ.',
      articles: ['help'],
    });
    await chat.message(
      'client',
      'Првиет, скажи ты ии? И Покади мои сертификаты',
    );
    expect(generate).toHaveBeenCalledWith(
      expect.objectContaining({
        question: 'привет скажи ты ии и покажи мои сертификаты',
        registry: 'list',
      }),
    );
    expect(JSON.stringify(generate.mock.calls)).not.toMatch(
      /Денис|LZ-101|client/,
    );
    expect(post).toHaveBeenCalledTimes(2);
    expect(post).toHaveBeenLastCalledWith(
      'assistant',
      'Приветствую! Я ИИ.\n\nLZ-101',
      'Ответ ИИ · Groq · test · Статьи: help · Реестр сертификатов',
    );
  });
  it.each(['на чье имя он', 'ии, скажи мне какое имя сейчас там стоит'])(
    'подставляет имя из БД по контексту «%s»',
    async (text) => {
      messages.mockResolvedValueOnce([
        { author: 'client', text: 'найди инфу по lz-101' },
        {
          author: 'assistant',
          text: 'LZ-101 · Заказ: оформлен',
          source: 'Реестр сертификатов',
        },
        { author: 'client', text },
      ]);
      room.vines.mockResolvedValueOnce([
        {
          code: 'LZ-101',
          name: 'Ана Миронова',
          buyerId: 'client',
          ownerId: null,
        },
        { code: 'LZ-102', name: 'Анна Петрова', ownerId: 'client' },
      ]);
      generate.mockResolvedValueOnce({
        answer: 'На сертификате указано:\n{{данные}}',
        articles: [],
      });
      await chat.message('client', text);
      expect(generate).toHaveBeenCalledWith(
        expect.objectContaining({ registry: 'names' }),
      );
      expect(JSON.stringify(generate.mock.calls)).not.toMatch(
        /Миронова|Петрова|LZ-|lz-/,
      );
      expect(post).toHaveBeenLastCalledWith(
        'assistant',
        'На сертификате указано:\nLZ-101 — Ана Миронова',
        'Ответ ИИ · Groq · test · Реестр сертификатов',
      );
      expect(room.propose).not.toHaveBeenCalled();
    },
  );
  it('перепроверяет права и не раскрывает имя получателя подарка', async () => {
    room.vines.mockResolvedValueOnce([
      { code: 'LZ-101', name: 'Ана', buyerId: 'client', ownerId: null },
      {
        code: 'LZ-102',
        name: 'Секретное имя',
        buyerId: 'client',
        ownerId: 'other',
      },
      { code: 'LZ-103', name: null, buyerId: 'client', ownerId: null },
    ]);
    generate.mockRejectedValueOnce(new ModelError('MODEL_AUTH'));
    await chat.message('client', 'скажи на чье имя сертификаты');
    expect(post).toHaveBeenLastCalledWith(
      'assistant',
      'LZ-101 — Ана\nLZ-102 — имя доступно только владельцу\nLZ-103 — имя не указано',
      expect.stringContaining('Без ИИ'),
    );
    expect(escalate).not.toHaveBeenCalled();
  });
  it.each([
    ['я не хочу имя испрравить', undefined],
    ['Хочу исправить имя', 'rename'],
    ['Поменять почту', 'email'],
  ])('передаёт модели просьбу «%s» без запуска правок', async (text, form) => {
    generate.mockResolvedValueOnce({ answer: 'Фраза модели', articles: [] });
    await chat.message('client', text);
    expect(generate).toHaveBeenCalledWith(
      expect.objectContaining({ form, registry: undefined }),
    );
    expect(post).toHaveBeenLastCalledWith(
      'assistant',
      'Фраза модели',
      'Ответ ИИ · Groq · test',
    );
    expect(room.propose).not.toHaveBeenCalled();
  });
  it('сохраняет проверенный статус фото без шаблонного вступления при сбое', async () => {
    room.vines.mockResolvedValueOnce([
      {
        code: 'LZ-105',
        ownerId: 'client',
        photo: 'Снимок готов.',
        cabinet: 'опубликовано',
        telegram: 'доставлено',
      },
    ]);
    generate.mockRejectedValueOnce(new ModelError('MODEL_TIMEOUT'));
    await chat.message('client', 'Где фото?');
    expect(generate).toHaveBeenCalledWith(
      expect.objectContaining({ registry: 'photoStatus' }),
    );
    expect(post).toHaveBeenLastCalledWith(
      'assistant',
      'LZ-105 · Снимок готов. В кабинете: опубликовано. В Telegram: доставлено.',
      expect.stringContaining('Статусы фото'),
    );
    expect(escalate).not.toHaveBeenCalled();
  });
  it('сохраняет смысл предыдущего вопроса без реквизитов и сообщений профиля', async () => {
    messages.mockResolvedValueOnce([
      {
        author: 'client',
        text: 'Как подарить лозу? Имя Денис, почта denis@example.com',
      },
      {
        author: 'assistant',
        text: 'закрытая информация',
        source: 'Ответ ИИ · Groq',
      },
      { author: 'client', text: 'Ещё короче' },
    ]);
    generate.mockResolvedValueOnce({
      answer: 'Подарите сертификат.',
      articles: ['gift'],
    });
    await chat.message('client', 'Ещё короче');
    expect(generate).toHaveBeenCalledWith({
      previous: 'как подарить лозу',
      question: 'ещё короче',
      terms: [],
    });
  });
  it('честно показывает отказ провайдера', async () => {
    generate.mockRejectedValueOnce(new ModelError('MODEL_AUTH'));
    await chat.message('client', 'Как дела?');
    expect(post).toHaveBeenLastCalledWith(
      'assistant',
      expect.stringContaining('ИИ недоступен'),
      'Без ИИ · Groq · test · провайдер отклонил доступ',
    );
    expect(audit).toHaveBeenCalledWith('model.failed.MODEL_AUTH');
    expect(audit).not.toHaveBeenCalledWith('model.generated');
  });
  it('передаёт неизвестный вопрос менеджеру, молчит в активном обращении', async () => {
    generate.mockResolvedValueOnce(null);
    await chat.message('client', 'Какая стоимость?');
    expect(escalate).toHaveBeenCalledTimes(1);
    room.ticket.mockResolvedValueOnce({
      id: 1,
      expiresAt: new Date(Date.now() + 60000),
      waitingForManager: true,
    });
    await chat.message('client', 'Вы здесь?');
    expect(generate).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenLastCalledWith('client', 'Вы здесь?');
  });
  it('не делегирует модели проверки доступа и вызов менеджера', async () => {
    await chat.message('client', 'Фото LZ-999');
    expect(post).toHaveBeenLastCalledWith(
      'assistant',
      expect.stringContaining('недоступен'),
      'Правила доступа',
    );
    await chat.message('client', 'Позови менеджера');
    expect(escalate).toHaveBeenCalledTimes(1);
    expect(generate).not.toHaveBeenCalled();
  });
});
