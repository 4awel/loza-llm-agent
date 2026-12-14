import type { TicketProps } from '@/core/entity/props/ticket.props';

export class Ticket {
  constructor(private readonly props: TicketProps) {}
  get id(): number {
    return this.props.id;
  }
  get userId(): string {
    return this.props.userId;
  }
  get managerId(): string | null {
    return this.props.managerId;
  }
  get reason(): string {
    return this.props.reason;
  }
  get facts(): string {
    return this.props.facts;
  }
  get question(): string {
    return this.props.question;
  }
  get urgent(): boolean {
    return this.props.urgent;
  }
  get expiresAt(): Date {
    return this.props.expiresAt;
  }
  get waitingForManager(): boolean {
    return this.props.waitingForManager;
  }
  get createdAt(): Date {
    return this.props.createdAt;
  }
}
