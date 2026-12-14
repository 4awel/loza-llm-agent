import type { Ticket } from '@/core/entity/ticket.entity';
export class TicketTransformer {
  static toResponse(this: void, value: Ticket) {
    return {
      id: value.id,
      userId: value.userId,
      managerId: value.managerId,
      reason: value.reason,
      facts: value.facts,
      question: value.question,
      urgent: value.urgent,
      expiresAt: value.expiresAt,
      waitingForManager: value.waitingForManager,
      createdAt: value.createdAt,
    };
  }
}
