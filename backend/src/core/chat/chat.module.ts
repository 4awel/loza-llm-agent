import { Module } from '@nestjs/common';

import { ChatUseCaseModule } from '@/core/use-case/chat/chat-use-case.module';
import { SessionModule } from '@/core/auth/session.module';
import { ChatController } from '@/core/chat/chat.controller';

@Module({
  imports: [ChatUseCaseModule, SessionModule],
  controllers: [ChatController],
})
export class ChatModule {}
