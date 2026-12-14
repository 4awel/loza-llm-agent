import { Module } from '@nestjs/common';

import { AuthModule } from '@/core/auth/auth.module';
import { UserModule } from '@/core/user/user.module';
import { ChatModule } from '@/core/chat/chat.module';
import { TicketModule } from '@/core/ticket/ticket.module';
import { AppService } from '@/app.service';
import { AppController } from '@/app.controller';

@Module({
  imports: [UserModule, AuthModule, ChatModule, TicketModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
