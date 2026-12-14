import type { articles } from '@/integration/knowledge-base';
export type Article = keyof typeof articles;
export type CompletionResponse = {
  result?: { alternatives?: { message?: { text?: unknown } }[] };
} | null;
export type ModelFailure =
  | 'MODEL_AUTH'
  | 'MODEL_LIMIT'
  | 'MODEL_TIMEOUT'
  | 'MODEL_UNAVAILABLE'
  | 'MODEL_CONTRACT'
  | 'MODEL_CONFIG';
export interface GroqCompletion {
  choices?: { message?: { content?: unknown }; finish_reason?: string }[];
}
export interface ModelQuestion {
  question: string;
  terms: string[];
  previous?: string;
  registry?:
    | 'list'
    | 'empty'
    | 'photo'
    | 'order'
    | 'names'
    | 'profile'
    | 'details'
    | 'photoStatus'
    | 'orderStatus'
    | 'summary';
  form?: 'rename' | 'email';
}
export interface ModelAnswer {
  answer: string;
  articles: Article[];
}
