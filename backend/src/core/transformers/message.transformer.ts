import type { Message } from '@/core/entity/message.entity';
export class MessageTransformer {
  static toResponse(this: void, value: Message) {
    return {
      id: value.id,
      userId: value.userId,
      author: value.author,
      text: value.text,
      source: value.source,
      createdAt: value.createdAt,
    };
  }
}
