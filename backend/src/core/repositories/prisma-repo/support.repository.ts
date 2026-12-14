import { ConflictException, Injectable, OnModuleDestroy } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { SupportRepository } from '@/core/repositories/abstracts/support.repository';
import type {
  Conversation,
  ConversationWork,
} from '@/core/repositories/abstracts/types/conversation';
import { PrismaCertificateMapper } from '@/core/mappers/certificate.mapper';
import { PrismaUserMapper } from '@/core/mappers/user.mapper';
import { PrismaTicketMapper } from '@/core/mappers/ticket.mapper';
import { PrismaMessageMapper } from '@/core/mappers/message.mapper';
import { PrismaPendingMapper } from '@/core/mappers/pending.mapper';

@Injectable()
export class PrismaSupportRepository
  extends SupportRepository
  implements OnModuleDestroy
{
  private db = new PrismaClient();
  async onModuleDestroy() {
    await this.db.$disconnect();
  }
  async register(email: string, password: string, name: string) {
    try {
      const row = await this.db.user.create({
        data: { email, password, name },
      });
      return PrismaUserMapper.toEntity(row);
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      )
        throw new ConflictException('Адрес уже занят');
      throw e;
    }
  }
  async byEmail(email: string) {
    const row = await this.db.user.findUnique({ where: { email } });
    return row && PrismaUserMapper.toEntity(row);
  }
  async saveSession(userId: string, token: string, expires: Date) {
    await this.db.session.create({ data: { userId, token, expires } });
  }
  async session(token: string) {
    return (
      (
        await this.db.session.findFirst({
          where: { token, expires: { gt: new Date() } },
          select: {
            user: {
              select: { id: true, email: true, name: true, manager: true },
            },
          },
        })
      )?.user ?? null
    );
  }
  async logout(token: string) {
    await this.db.session.deleteMany({ where: { token } });
  }
  async startEmail(
    userId: string,
    email: string,
    token: string,
    expires: Date,
  ) {
    await this.db.emailChange.upsert({
      where: { userId },
      create: { userId, email, token, expires },
      update: { email, token, expires },
    });
  }
  async confirmEmail(userId: string, token: string) {
    try {
      return await this.db.$transaction(async (tx) => {
        const row = await tx.emailChange.findUnique({ where: { userId } });
        if (!row || row.token !== token) return false;
        const used = await tx.emailChange.deleteMany({
          where: { userId, token, expires: { gt: new Date() } },
        });
        if (!used.count) return false;
        await tx.user.update({
          where: { id: userId },
          data: { email: row.email },
        });
        await tx.audit.create({ data: { userId, event: 'email.changed' } });
        return true;
      });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      )
        throw new ConflictException('Этот адрес недоступен.');
      throw e;
    }
  }
  async expiredTicketUsers() {
    const expired = await this.db.ticket.findMany({
      where: { closedAt: null, expiresAt: { lte: new Date() } },
      select: { userId: true },
      orderBy: { expiresAt: 'asc' },
      take: 100,
    });
    return expired.map((ticket) => ticket.userId);
  }
  queue() {
    return this.db.ticket
      .findMany({
        where: { closedAt: null, expiresAt: { gt: new Date() } },
        orderBy: { createdAt: 'asc' },
      })
      .then((rows) => rows.map(PrismaTicketMapper.toEntity));
  }
  async run<T>(userId: string, work: ConversationWork<T>) {
    return this.db.$transaction(
      async (tx) => {
        await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;
        const profile = () =>
          tx.user.findUniqueOrThrow({
            where: { id: userId },
            select: { id: true, email: true, name: true, manager: true },
          });
        const chat: Conversation = {
          profile,
          vines: () =>
            tx.certificate
              .findMany({
                where: { OR: [{ buyerId: userId }, { ownerId: userId }] },
                orderBy: { code: 'asc' },
              })
              .then((rows) => rows.map(PrismaCertificateMapper.toEntity)),
          messages: (limit) =>
            tx.message
              .findMany({
                where: { userId },
                orderBy: { id: 'asc' },
                take: limit ? -limit : undefined,
              })
              .then((rows) => rows.map(PrismaMessageMapper.toEntity)),
          post: (author, text, source) =>
            tx.message
              .create({ data: { userId, author, text, source } })
              .then(PrismaMessageMapper.toEntity),
          ticket: () =>
            tx.ticket
              .findFirst({ where: { userId, closedAt: null } })
              .then((row) => row && PrismaTicketMapper.toEntity(row)),
          escalate: (reason, facts, question, expiresAt) =>
            tx.ticket
              .create({ data: { userId, reason, facts, question, expiresAt } })
              .then(PrismaTicketMapper.toEntity),
          claim: async (managerId) => {
            await tx.ticket.updateMany({
              where: { userId, closedAt: null },
              data: { managerId },
            });
          },
          setDeadline: async (id, expiresAt, waitingForManager) => {
            await tx.ticket.update({
              where: { id, userId, closedAt: null },
              data: { expiresAt, waitingForManager },
            });
          },
          closeTicket: async (id, reason) => {
            await tx.ticket.update({
              where: { id, userId, closedAt: null },
              data: { closedAt: new Date(), closedReason: reason },
            });
          },
          pending: () =>
            tx.pending
              .findUnique({ where: { userId } })
              .then((row) => row && PrismaPendingMapper.toEntity(row)),
          propose: (data) =>
            tx.pending
              .create({ data: { ...data, userId } })
              .then(PrismaPendingMapper.toEntity),
          clearPending: async () => {
            await tx.pending.deleteMany({ where: { userId } });
          },
          apply: async (change) => {
            if (!change.code) {
              const result = await tx.user.updateMany({
                where: { id: userId, name: change.before },
                data: { name: change.after },
              });
              return (
                result.count === 1 && (await profile()).name === change.after
              );
            }
            const where = {
              code: change.code,
              name: change.before,
              plateMade: false,
              ...(change.ownerAtPreview === null
                ? { buyerId: userId }
                : { ownerId: userId }),
            };
            const result = await tx.certificate.updateMany({
              where,
              data: { name: change.after },
            });
            if (!result.count) return false;
            const saved = await tx.certificate.findUniqueOrThrow({
              where: { code: change.code },
            });
            if (saved.name !== change.after)
              throw new Error('Verification failed');
            await tx.pdfJob.create({
              data: { id: change.id, code: change.code },
            });
            return true;
          },
          audit: async (event) => {
            await tx.audit.create({ data: { userId, event } });
          },
        };
        return work(chat);
      },
      { timeout: 20000 },
    );
  }
}
