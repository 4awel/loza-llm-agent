export interface TicketProps {
  readonly id: number;
  readonly userId: string;
  readonly managerId: string | null;
  readonly reason: string;
  readonly facts: string;
  readonly question: string;
  readonly urgent: boolean;
  readonly expiresAt: Date;
  readonly waitingForManager: boolean;
  readonly createdAt: Date;
}
