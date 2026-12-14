import type { Profile } from '@/core/user/types/profile';
import type { ConversationWork } from '@/core/repositories/abstracts/types/conversation';
import type { User } from '@/core/entity/user.entity';
import type { Ticket } from '@/core/entity/ticket.entity';

export abstract class SupportRepository {
  abstract run<T>(id: string, work: ConversationWork<T>): Promise<T>;
  abstract register(
    email: string,
    password: string,
    name: string,
  ): Promise<User>;
  abstract byEmail(email: string): Promise<User | null>;
  abstract saveSession(
    userId: string,
    token: string,
    expires: Date,
  ): Promise<void>;
  abstract session(token: string): Promise<Profile | null>;
  abstract logout(token: string): Promise<void>;
  abstract startEmail(
    userId: string,
    email: string,
    token: string,
    expires: Date,
  ): Promise<void>;
  abstract confirmEmail(userId: string, token: string): Promise<boolean>;
  abstract expiredTicketUsers(): Promise<string[]>;
  abstract queue(): Promise<Ticket[]>;
}
