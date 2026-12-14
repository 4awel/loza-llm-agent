import { api } from '@/services/api/api';
import type { Chat, Message, Profile, Ticket } from '@/models/support';
export const AuthService = {
  me: (signal?: AbortSignal) => api<Profile>('/user/me', undefined, signal),
  login: (email: string, password: string) =>
    api<Profile>('/auth/login', { email, password }),
  register: (email: string, password: string, name: string) =>
    api<Profile>('/auth/register', { email, password, name }),
  changeEmail: (email: string, password: string) =>
    api<{ link: string }>('/auth/email', { email, password }),
  confirmEmail: (token: string) => api<void>('/auth/email/confirm', { token }),
  logout: () => api<void>('/auth/logout', {}),
};
export const SupportService = {
  chat: (signal: AbortSignal) => api<Chat>('/chat', undefined, signal),
  closeChat: (id: number) => api<void>('/chat/tickets/' + id + '/close', {}),
  closeTicket: (ticket: Ticket) =>
    api<void>('/tickets/' + ticket.userId + '/' + ticket.id + '/close', {}),
  send: (text: string) => api<void>('/chat/messages', { text }),
  change: (after: string, code?: string) =>
    api<void>('/chat/changes', { after, code }),
  decide: (id: string, confirm: boolean) =>
    api<void>('/chat/changes/' + id, { confirm }),
  queue: (signal: AbortSignal) => api<Ticket[]>('/tickets', undefined, signal),
  history: (userId: string, ticketId: number, signal: AbortSignal) =>
    api<Message[]>(
      '/tickets/' + userId + '/messages?ticketId=' + ticketId,
      undefined,
      signal,
    ),
  claim: (ticket: Ticket) =>
    api<void>('/tickets/' + ticket.userId + '/claim?ticketId=' + ticket.id, {}),
  reply: (ticket: Ticket, text: string) =>
    api<void>('/tickets/' + ticket.userId + '/messages?ticketId=' + ticket.id, {
      text,
    }),
};
