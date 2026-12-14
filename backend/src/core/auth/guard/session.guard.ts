import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { cookie } from '@/core/auth/session-cookie';
import { AuthUseCase } from '@/core/use-case/auth/auth.use-case';
import type { SessionRequest } from '@/core/auth/session.types';
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly auth: AuthUseCase) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<SessionRequest>();
    const token = cookie(req);
    const user = token && (await this.auth.session(token));
    if (!user) throw new UnauthorizedException('Войдите в аккаунт');
    req.user = user;
    return true;
  }
}
