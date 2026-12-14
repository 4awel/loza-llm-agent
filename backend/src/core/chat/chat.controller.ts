import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiCookieAuth } from '@nestjs/swagger';
import { SessionGuard } from '@/core/auth/guard/session.guard';
import type { SessionRequest } from '@/core/auth/session.types';
import { ChatUseCase } from '@/core/use-case/chat/chat.use-case';
import { MessageDto } from '@/core/chat/dto/message.dto';
import { DecisionDto } from '@/core/chat/dto/decision.dto';
import { ChangeDto } from '@/core/chat/dto/change.dto';

@ApiCookieAuth('loza_session')
@ApiTags('Диалог')
@UseGuards(SessionGuard)
@Controller('chat')
export class ChatController {
  constructor(private chat: ChatUseCase) {}
  @Get() view(@Req() r: SessionRequest) {
    return this.chat.view(r.user.id);
  }
  @Post('messages') send(@Req() r: SessionRequest, @Body() d: MessageDto) {
    return this.chat.message(r.user.id, d.text.trim());
  }
  @Post('tickets/:ticketId/close')
  close(
    @Req() r: SessionRequest,
    @Param('ticketId', ParseIntPipe) ticketId: number,
  ) {
    return this.chat.close(r.user.id, ticketId);
  }
  @Post('changes') change(@Req() r: SessionRequest, @Body() d: ChangeDto) {
    return this.chat.propose(r.user.id, d.after, d.code);
  }
  @Post('changes/:id') decide(
    @Req() r: SessionRequest,
    @Param('id') id: string,
    @Body() d: DecisionDto,
  ) {
    return this.chat.decide(r.user.id, id, d.confirm);
  }
}
