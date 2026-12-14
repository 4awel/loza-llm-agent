import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiCookieAuth } from '@nestjs/swagger';
import { SessionGuard } from '@/core/auth/guard/session.guard';
import type { SessionRequest } from '@/core/auth/session.types';
import { TicketUseCase } from '@/core/use-case/ticket/ticket.use-case';
import { ReplyDto } from '@/core/ticket/dto/reply.dto';

@ApiCookieAuth('loza_session')
@ApiTags('Менеджер')
@UseGuards(SessionGuard)
@Controller('tickets')
export class TicketController {
  constructor(private tickets: TicketUseCase) {}
  @Get() queue(@Req() r: SessionRequest) {
    return this.tickets.queue(r.user);
  }
  @Get(':userId/messages') messages(
    @Req() r: SessionRequest,
    @Param('userId') id: string,
    @Query('ticketId', new ParseIntPipe({ optional: true })) ticketId?: number,
  ) {
    return this.tickets.manage(r.user, id, 'read', ticketId);
  }
  @Post(':userId/claim') claim(
    @Req() r: SessionRequest,
    @Param('userId') id: string,
    @Query('ticketId', new ParseIntPipe({ optional: true })) ticketId?: number,
  ) {
    return this.tickets.manage(r.user, id, 'claim', ticketId);
  }
  @Post(':userId/:ticketId/close')
  close(
    @Req() r: SessionRequest,
    @Param('userId') id: string,
    @Param('ticketId', ParseIntPipe) ticketId: number,
  ) {
    return this.tickets.manage(r.user, id, 'close', ticketId);
  }
  @Post(':userId/messages') reply(
    @Req() r: SessionRequest,
    @Param('userId') id: string,
    @Body() d: ReplyDto,
    @Query('ticketId', new ParseIntPipe({ optional: true })) ticketId?: number,
  ) {
    return this.tickets.manage(r.user, id, 'reply', ticketId, d.text);
  }
}
