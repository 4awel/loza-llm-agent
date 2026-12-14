import { Module } from '@nestjs/common';

import { PrismaDataServicesModule } from '@/core/prisma/prisma-data-service.module';
import { TicketUseCase } from '@/core/use-case/ticket/ticket.use-case';

@Module({
  imports: [PrismaDataServicesModule],
  providers: [TicketUseCase],
  exports: [TicketUseCase],
})
export class TicketUseCaseModule {}
