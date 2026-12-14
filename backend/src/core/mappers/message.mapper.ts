import type { Message as PrismaMessage } from '@prisma/client';
import { Message } from '@/core/entity/message.entity';

export class PrismaMessageMapper {
  static toEntity(this: void, row: PrismaMessage): Message {
    return new Message({
      id: row.id,
      userId: row.userId,
      author: row.author,
      text: row.text,
      source: row.source,
      createdAt: row.createdAt,
    });
  }
}
