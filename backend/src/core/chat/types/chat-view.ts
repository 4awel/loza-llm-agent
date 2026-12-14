import type { MessageProps } from '@/core/entity/props/message.props';
import type { PendingProps } from '@/core/entity/props/pending.props';
export interface ChatView {
  messages: Omit<MessageProps, 'userId'>[];
  ticket: {
    id: number;
    claimed: boolean;
    expiresAt: Date;
    waitingForManager: boolean;
  } | null;
  pending: Pick<PendingProps, 'id' | 'before' | 'after' | 'code'> | null;
}
