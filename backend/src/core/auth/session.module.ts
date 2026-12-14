import { Module } from '@nestjs/common';

import { AuthUseCaseModule } from '@/core/use-case/auth/auth-use-case.module';
import { SessionGuard } from '@/core/auth/guard/session.guard';

@Module({
  imports: [AuthUseCaseModule],
  providers: [SessionGuard],
  exports: [SessionGuard, AuthUseCaseModule],
})
export class SessionModule {}
