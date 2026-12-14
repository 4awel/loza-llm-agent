import {
  activeTicket,
  deadline,
  finishTicket,
} from '@/core/use-case/ticket/ticket-session';
import type { ChatView } from '@/core/chat/types/chat-view';
import {
  ConflictException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { Conversation } from '@/core/repositories/abstracts/types/conversation';
import { SupportRepository } from '@/core/repositories/abstracts/support.repository';
import type { Certificate } from '@/core/entity/certificate.entity';
import { lookupChatData } from '@/core/use-case/chat/chat-data';
import type { ChatData } from '@/core/use-case/chat/chat-data.types';

import type {
  ModelQuestion,
  ModelAnswer,
  ModelFailure,
} from '@/integration/knowledge.types';
import { ModelError } from '@/integration/request-completion';
import { KnowledgeModel } from '@/integration/knowledge';
import { topics } from '@/integration/knowledge-base';
import {
  publicWords,
  fallbackSource,
} from '@/core/use-case/chat/model-question';
const unavailable = 'По вашему профилю такой сертификат недоступен.';
const consult = 'Что нужно уточнить по обращению клиента?';
@Injectable()
export class ChatUseCase {
  constructor(
    private repo: SupportRepository,
    private model: KnowledgeModel,
  ) {}
  async view(userId: string): Promise<ChatView> {
    return this.repo.run(userId, async (chat) => {
      const ticket = await activeTicket(chat);
      const [messages, pending] = await Promise.all([
        chat.messages(),
        chat.pending(),
      ]);
      return {
        messages: messages.map(({ id, text, author, createdAt, source }) => ({
          id,
          text,
          author,
          createdAt,
          source,
        })),
        ticket: ticket && {
          id: ticket.id,
          claimed: !!ticket.managerId,
          expiresAt: ticket.expiresAt,
          waitingForManager: ticket.waitingForManager,
        },
        pending: pending && {
          id: pending.id,
          before: pending.before,
          after: pending.after,
          code: pending.code,
        },
      };
    });
  }
  async close(userId: string, ticketId: number) {
    await this.repo.run(userId, async (chat) => {
      const ticket = await activeTicket(chat);
      if (!ticket) return;
      if (ticket.id !== ticketId)
        throw new ConflictException(
          'Открыто другое обращение. Обновите диалог.',
        );
      await finishTicket(chat, ticket, 'client');
    });
  }
  private async handoff(
    chat: Conversation,
    reason: string,
    facts: string,
    question = consult,
    source = 'Очередь менеджера',
  ) {
    const ticket = await chat.escalate(reason, facts, question, deadline(true));
    await chat.clearPending();
    await chat.audit('ticket.created');
    await chat.post(
      'assistant',
      `Я передал вопрос менеджеру. Обращение №${ticket.id}. Вам ответят здесь.`,
      source,
    );
  }
  private async answerQuestion(
    chat: Conversation,
    input: ModelQuestion,
    data?: ChatData,
  ) {
    let reply: ModelAnswer | null = null;
    let failure: ModelFailure | undefined;
    if (this.model.source) {
      try {
        reply = await this.model.generate(input);
      } catch (error) {
        failure =
          error instanceof ModelError ? error.code : 'MODEL_UNAVAILABLE';
        await chat.audit('model.failed.' + failure);
      }
    }
    const rows = data?.rows.join('\n');
    if (reply) {
      const sources = ['Ответ ИИ', this.model.source];
      if (reply.articles.length)
        sources.push('Статьи: ' + reply.articles.join(', '));
      if (data) sources.push(data.source);
      const introduction = reply.answer.replaceAll('{{данные}}', '').trim();
      const answer =
        rows && reply.answer.split('{{данные}}').length === 2
          ? reply.answer.replace('{{данные}}', () => rows)
          : [introduction, rows].filter(Boolean).join('\n\n');
      if (introduction) {
        await chat.post('assistant', answer, sources.join(' · '));
        await chat.audit('model.generated');
        return;
      }
    }
    const fallback = fallbackSource(this.model.source, failure);
    if (data && rows) {
      await chat.post(
        'assistant',
        rows,
        failure ? fallback + ' · ' + data.source : data.source,
      );
      return;
    }
    if (
      !this.model.source ||
      failure === 'MODEL_AUTH' ||
      failure === 'MODEL_CONFIG' ||
      failure === 'MODEL_LIMIT'
    ) {
      await chat.post(
        'assistant',
        'ИИ недоступен. Повторите запрос позже или позовите менеджера.',
        fallback,
      );
      return;
    }
    return this.handoff(
      chat,
      failure ? 'Сбой справочного сервиса' : 'Нужна консультация',
      'В базе знаний нет подтверждённого ответа.',
      consult,
      failure ? fallback + ' · Очередь менеджера' : 'Очередь менеджера',
    );
  }
  async message(userId: string, text: string) {
    try {
      await this.repo.run(userId, async (chat) => {
        const ticket = await activeTicket(chat);
        await chat.post('client', text);
        if (ticket) {
          if (!ticket.waitingForManager)
            await chat.setDeadline(
              ticket.id,
              deadline(true, ticket.createdAt),
              true,
            );
          return;
        }
        if (
          /менеджер|оператор|(?:позов|нужен|свяж|перевед|хочу|дайте|живой).*человек|^человек[!. ]*$|спор|отмен|сменить владельца/i.test(
            text,
          )
        )
          return this.handoff(
            chat,
            'Запрошена помощь менеджера',
            'Клиент вошёл в свой профиль.',
          );
        const history = await chat.messages(9);
        const lookup = await lookupChatData(chat, userId, text, history);
        if (lookup.kind === 'denied') {
          await chat.post('assistant', unavailable, 'Правила доступа');
          return;
        }
        if (lookup.kind === 'conflict') {
          return this.handoff(
            chat,
            'Расхождение статусов фото',
            'Владелец подтверждён. Источники по снимку расходятся.',
            'Каков фактический статус снимка ' + lookup.code + '?',
          );
        }
        const data = lookup.kind === 'data' ? lookup.data : undefined;
        const input: ModelQuestion = {
          question: publicWords(text),
          terms: topics(text),
          registry: data?.registry,
          form: lookup.kind === 'question' ? lookup.form : undefined,
        };
        const lastQuestion = history.at(-3);
        const lastAnswer = history.at(-2);
        if (
          lastQuestion?.author === 'client' &&
          lastAnswer?.author === 'assistant' &&
          lastAnswer.source?.startsWith('Ответ ИИ · ')
        ) {
          input.previous = publicWords(lastQuestion.text);
          if (
            input.terms.includes('подключение') &&
            !input.terms.includes('телеграм') &&
            /Telegram/i.test(lastAnswer.text)
          )
            input.terms.push('телеграм');
        }
        return this.answerQuestion(chat, input, data);
      });
    } catch {
      Logger.error('chat.transaction.failed', ChatUseCase.name);
      throw new ServiceUnavailableException(
        'Не удалось сохранить сообщение или обращение. Попробуйте ещё раз.',
      );
    }
  }
  async propose(userId: string, after: string, code?: string) {
    return this.repo.run(userId, async (chat) => {
      if (await activeTicket(chat))
        throw new ConflictException('Диалог передан менеджеру.');
      await chat.clearPending();
      let before = (await chat.profile()).name;
      let vine: Certificate | undefined;
      if (code) {
        vine = (await chat.vines()).find((v) => v.code === code);
        if (!vine || (vine.ownerId && vine.ownerId !== userId)) {
          await chat.post('assistant', unavailable, 'Правила доступа');
          return;
        }
        if (vine.plateMade)
          return this.handoff(
            chat,
            'Изготовлена именная табличка',
            'Право на сертификат проверено.',
            'Можно ли заменить имя на готовой табличке?',
          );
        if (!vine.canRename(userId)) {
          await chat.post(
            'assistant',
            'Получатель укажет имя при активации подарка.',
            'Реестр сертификатов',
          );
          return;
        }
        before = vine.name!;
      }
      await chat.propose({
        before,
        after: after.trim(),
        code: code ?? null,
        ownerAtPreview: vine?.ownerId ?? null,
      });
      await chat.post(
        'assistant',
        `Изменить ${code ? 'имя в сертификате ' + code : 'ФИО вашего профиля'} с «${before}» на «${after.trim()}»?`,
        'Предпросмотр изменения',
      );
    });
  }
  async decide(userId: string, id: string, confirm: boolean) {
    return this.repo.run(userId, async (chat) => {
      const pending = await chat.pending();
      if (!pending || pending.id !== id || (await chat.ticket()))
        throw new ConflictException('Подтверждение уже недействительно.');
      let answer = 'Изменение отменено.';
      if (confirm) {
        const vine = pending.code
          ? (await chat.vines()).find((v) => v.code === pending.code)
          : null;
        const permitted =
          !pending.code ||
          (vine &&
            vine.canRename(userId) &&
            vine.ownerId === pending.ownerAtPreview);
        if (permitted && (await chat.apply(pending)))
          answer =
            'Имя изменено.' +
            (pending.code ? ' Новый PDF поставлен в очередь.' : '');
        else answer = 'Данные изменились. Оформите новую правку.';
      }
      await chat.clearPending();
      await chat.audit(
        confirm
          ? answer.startsWith('Имя')
            ? 'change.applied'
            : 'change.stale'
          : 'change.cancelled',
      );
      await chat.post('assistant', answer, 'Проверка записи в БД');
    });
  }
}
