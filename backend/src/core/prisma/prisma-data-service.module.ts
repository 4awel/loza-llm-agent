import { Module } from '@nestjs/common';

import { SupportRepository } from '@/core/repositories/abstracts/support.repository';
import { PrismaSupportRepository } from '@/core/repositories/prisma-repo/support.repository';

@Module({
  providers: [
    { provide: SupportRepository, useClass: PrismaSupportRepository },
  ],
  exports: [SupportRepository],
})
export class PrismaDataServicesModule {}
