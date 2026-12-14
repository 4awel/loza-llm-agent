import type { Pending as PrismaPending } from '@prisma/client';
import { Pending } from '@/core/entity/pending.entity';

export class PrismaPendingMapper {
  static toEntity(this: void, row: PrismaPending): Pending {
    return new Pending({
      id: row.id,
      userId: row.userId,
      code: row.code,
      before: row.before,
      after: row.after,
      ownerAtPreview: row.ownerAtPreview,
    });
  }
}
