import { Module } from '@nestjs/common';
import { SessionModule } from '@/core/auth/session.module';
import { UserController } from '@/core/user/user.controller';
@Module({ imports: [SessionModule], controllers: [UserController] })
export class UserModule {}
