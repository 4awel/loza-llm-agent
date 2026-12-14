import type { Certificate as PrismaCertificate } from '@prisma/client';
import { Certificate } from '@/core/entity/certificate.entity';

export class PrismaCertificateMapper {
  static toEntity(this: void, row: PrismaCertificate): Certificate {
    return new Certificate({
      code: row.code,
      buyerId: row.buyerId,
      ownerId: row.ownerId,
      name: row.name,
      plateMade: row.plateMade,
      orderStatus: row.orderStatus,
      payment: row.payment,
      photo: row.photo,
      cabinet: row.cabinet,
      telegram: row.telegram,
      retryAt: row.retryAt,
    });
  }
}
