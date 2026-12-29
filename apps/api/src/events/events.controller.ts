import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Request } from 'express';
import { ACCESS_COOKIE } from '../auth/auth.cookies';
import { Public, Roles } from '../auth/auth.decorators';
import { TokenService } from '../auth/token.service';
import { EventsRateLimit } from '../common/rate-limits';
import { ListEventsQuery, TrackEventsDto } from './dto/event.dto';
import { EventsService } from './events.service';

@ApiTags('Events')
@Controller('events')
export class EventsController {
  constructor(
    private readonly events: EventsService,
    private readonly tokens: TokenService,
  ) {}

  /** Public because pages before sign-in are tracked too. */
  @Public()
  @EventsRateLimit()
  @Post()
  @ApiOperation({ summary: 'Record a batch of website events' })
  async track(@Body() dto: TrackEventsDto, @Req() request: Request) {
    // A page that is closing can't refresh its session first, so an expired but
    // correctly signed token is still good enough to say whose event this is.
    const user = await this.tokens.findUser(request.cookies?.[ACCESS_COOKIE], {
      ignoreExpiration: true,
    });
    return this.events.track(dto.events, user);
  }

  @Roles(Role.admin)
  @Get()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Review recorded events, newest first (admin)' })
  list(@Query() query: ListEventsQuery) {
    return this.events.list(query);
  }

  @Roles(Role.admin)
  @Get(':eventId')
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Read one stored event back (admin)' })
  get(@Param('eventId', ParseUUIDPipe) eventId: string) {
    return this.events.get(eventId);
  }
}
