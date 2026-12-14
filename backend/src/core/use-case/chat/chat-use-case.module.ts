import { Module } from '@nestjs/common';

import { PrismaDataServicesModule } from '@/core/prisma/prisma-data-service.module';
import { KnowledgeModule } from '@/integration/knowledge.module';
import { ChatUseCase } from '@/core/use-case/chat/chat.use-case';

@Module({
  imports: [PrismaDataServicesModule, KnowledgeModule],
  providers: [ChatUseCase],
  exports: [ChatUseCase],
})
export class ChatUseCaseModule {}
