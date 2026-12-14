import {
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
  NotFoundException,
} from '@nestjs/common';
import { SupportRepository } from '@/core/repositories/abstracts/support.repository';
import type { Profile } from '@/core/user/types/profile';

import {
  activeTicket,
  deadline,
  finishTicket,
} from '@/core/use-case/ticket/ticket-session';
import { TicketTransformer } from '@/core/transformers/ticket.transformer';
import { MessageTransformer } from '@/core/transformers/message.transformer';
import type { TicketAction } from '@/core/ticket/types/ticket-action';

@Injectable()
export class TicketUseCase implements OnModuleInit, OnModuleDestroy {
  private timer?: NodeJS.Timeout;
  private running = false;

  onModuleInit() {
    this.timer = setInterval(() => void this.expireDue(), 15000);
    this.timer.unref();
  }
  onModuleDestroy() {
    clearInterval(this.timer);
  }
  private async expireDue() {
    if (this.running) return;
    this.running = true;
    try {
      for (const userId of await this.repo.expiredTicketUsers()) {
        await this.repo.run(userId, activeTicket);
      }
    } catch {
      Logger.error('ticket.expiration.failed', TicketUseCase.name);
    } finally {
      this.running = false;
    }
  }
  constructor(private readonly repo: SupportRepository) {}
  private manager(user: Profile) {
    if (!user.manager) throw new ForbiddenException();
  }
  async queue(user: Profile) {
    this.manager(user);
    return (await this.repo.queue()).map(TicketTransformer.toResponse);
  }
  async manage(
    user: Profile,
    id: string,
    action: TicketAction,
    ticketId?: number,
    text?: string,
  ) {
    this.manager(user);
    const result = await this.repo.run(id, async (chat) => {
      const ticket = await activeTicket(chat);
      if (!ticket) return null;
      if (ticketId !== undefined && ticketId !== ticket.id)
        throw new ConflictException(
          'Открыто другое обращение. Обновите очередь.',
        );
      if (action === 'read')
        return (await chat.messages()).map(MessageTransformer.toResponse);
      if (ticket.managerId && ticket.managerId !== user.id)
        throw new ConflictException('Обращение уже взял другой менеджер.');
      if (action === 'claim') {
        await chat.claim(user.id);
        await chat.audit('ticket.claimed');
        return;
      }
      if (ticket.managerId !== user.id)
        throw new ConflictException('Сначала возьмите обращение в работу.');
      if (action === 'close') return finishTicket(chat, ticket, 'manager');
      await chat.post('manager', text!);
      await chat.setDeadline(
        ticket.id,
        deadline(false, ticket.createdAt),
        false,
      );
      await chat.audit('manager.replied');
    });
    if (result === null && action !== 'close')
      throw new NotFoundException('Обращение уже завершено.');
    return result ?? undefined;
  }
}
