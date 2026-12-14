import { Module } from '@nestjs/common';

import { PrismaDataServicesModule } from '@/core/prisma/prisma-data-service.module';
import { AuthUseCase } from '@/core/use-case/auth/auth.use-case';

@Module({
  imports: [PrismaDataServicesModule],
  providers: [AuthUseCase],
  exports: [AuthUseCase],
})
export class AuthUseCaseModule {}
