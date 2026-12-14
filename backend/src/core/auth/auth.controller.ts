import { Body, Controller, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SessionGuard } from '@/core/auth/guard/session.guard';
import type { SessionRequest } from '@/core/auth/session.types';
import { AuthUseCase } from '@/core/use-case/auth/auth.use-case';
import { CredentialsDto } from '@/core/auth/dto/credentials.dto';
import { EmailTokenDto } from '@/core/auth/dto/email-token.dto';
import { RegisterDto } from '@/core/auth/dto/register.dto';
import type { Response } from 'express';
import { cookie } from '@/core/auth/session-cookie';

import type { AuthSession } from '@/core/auth/types/auth-session';

@ApiTags('Аккаунт')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthUseCase) {}
  private open(res: Response, result: AuthSession) {
    res.cookie('loza_session', result.token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: process.env.COOKIE_SECURE === 'true',
      maxAge: 86400000,
      path: '/',
    });
    return result.user;
  }
  @Post('register') async register(
    @Body() d: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.open(
      res,
      await this.auth.register(d.email, d.password, d.name),
    );
  }
  @Post('login') async login(
    @Body() d: CredentialsDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.open(res, await this.auth.login(d.email, d.password));
  }
  @UseGuards(SessionGuard) @Post('email') email(
    @Req() r: SessionRequest,
    @Body() d: CredentialsDto,
  ) {
    return this.auth.requestEmail(r.user, d.password, d.email);
  }
  @UseGuards(SessionGuard) @Post('email/confirm') confirmEmail(
    @Req() r: SessionRequest,
    @Body() d: EmailTokenDto,
  ) {
    return this.auth.confirmEmail(r.user.id, d.token);
  }
  @Post('logout') async logout(
    @Req() r: SessionRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.auth.logout(cookie(r));
    res.clearCookie('loza_session', { path: '/' });
  }
}
