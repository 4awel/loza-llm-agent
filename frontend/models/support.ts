export type Profile = {
  id: string;
  email: string;
  name: string;
  manager: boolean;
};
export type Message = {
  id: number;
  text: string;
  author: string;
  source: string | null;
  createdAt: string;
};
export type TicketSession = {
  id: number;
  expiresAt: string;
  waitingForManager: boolean;
};
export type Chat = {
  messages: Message[];
  ticket: (TicketSession & { claimed: boolean }) | null;
  pending: {
    id: string;
    before: string;
    after: string;
    code: string | null;
  } | null;
};
export type Ticket = TicketSession & {
  userId: string;
  managerId: string | null;
  reason: string;
  facts: string;
  question: string;
  urgent: boolean;
  createdAt: string;
};
