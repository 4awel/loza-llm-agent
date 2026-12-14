import type { PendingProps } from '@/core/entity/props/pending.props';
export type Proposal = Omit<PendingProps, 'id' | 'userId'>;
