import { Module } from '@nestjs/common';

import { TicketUseCaseModule } from '@/core/use-case/ticket/ticket-use-case.module';
import { SessionModule } from '@/core/auth/session.module';
import { TicketController } from '@/core/ticket/ticket.controller';

@Module({
  imports: [TicketUseCaseModule, SessionModule],
  controllers: [TicketController],
})
export class TicketModule {}
