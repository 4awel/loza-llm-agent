import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { SessionGuard } from '@/core/auth/guard/session.guard';
import type { SessionRequest } from '@/core/auth/session.types';
import { ProfileTransformer } from '@/core/transformers/profile.transformer';
import { ProfileDto } from '@/core/user/dto/profile.dto';

@ApiTags('Профиль')
@ApiCookieAuth('loza_session')
@UseGuards(SessionGuard)
@Controller()
export class UserController {
  @Get(['user/me', 'auth/me'])
  @ApiOkResponse({ type: ProfileDto })
  me(@Req() req: SessionRequest): ProfileDto {
    return ProfileTransformer.toResponse(req.user);
  }
}
