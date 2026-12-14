import type { Profile } from '@/core/user/types/profile';
import type { Proposal } from '@/core/repositories/abstracts/props/proposal.props';
import type { Certificate } from '@/core/entity/certificate.entity';
import type { Pending } from '@/core/entity/pending.entity';
import type { Message } from '@/core/entity/message.entity';
import type { Ticket } from '@/core/entity/ticket.entity';

export interface Conversation {
  profile(): Promise<Profile>;
  vines(): Promise<Certificate[]>;
  post(author: string, text: string, source?: string): Promise<Message>;
  messages(limit?: number): Promise<Message[]>;
  ticket(): Promise<Ticket | null>;
  escalate(
    reason: string,
    facts: string,
    question: string,
    expiresAt: Date,
  ): Promise<Ticket>;
  setDeadline(
    id: number,
    expiresAt: Date,
    waitingForManager: boolean,
  ): Promise<void>;
  closeTicket(id: number, reason: string): Promise<void>;
  claim(managerId: string): Promise<void>;
  pending(): Promise<Pending | null>;
  propose(data: Proposal): Promise<Pending>;
  clearPending(): Promise<void>;
  apply(change: Pending): Promise<boolean>;
  audit(event: string): Promise<void>;
}

export type ConversationWork<T> = (chat: Conversation) => Promise<T>;
