import { Module } from '@nestjs/common';

import { AuthUseCaseModule } from '@/core/use-case/auth/auth-use-case.module';
import { SessionModule } from '@/core/auth/session.module';
import { AuthController } from '@/core/auth/auth.controller';

@Module({
  imports: [AuthUseCaseModule, SessionModule],
  controllers: [AuthController],
})
export class AuthModule {}
