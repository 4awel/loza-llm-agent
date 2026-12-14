import type { ModelQuestion } from '@/integration/knowledge.types';

export interface ChatData {
  registry: NonNullable<ModelQuestion['registry']>;
  rows: string[];
  source: string;
}

export type LookupResult =
  | { kind: 'data'; data: ChatData }
  | { kind: 'denied' }
  | { kind: 'conflict'; code: string }
  | { kind: 'question'; form?: ModelQuestion['form'] };
