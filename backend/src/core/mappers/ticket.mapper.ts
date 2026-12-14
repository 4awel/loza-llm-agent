import type { Ticket as PrismaTicket } from '@prisma/client';
import { Ticket } from '@/core/entity/ticket.entity';

export class PrismaTicketMapper {
  static toEntity(this: void, row: PrismaTicket): Ticket {
    return new Ticket({
      id: row.id,
      userId: row.userId,
      managerId: row.managerId,
      reason: row.reason,
      facts: row.facts,
      question: row.question,
      urgent: row.urgent,
      expiresAt: row.expiresAt,
      waitingForManager: row.waitingForManager,
      createdAt: row.createdAt,
    });
  }
}
