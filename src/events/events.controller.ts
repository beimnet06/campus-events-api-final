
import {
  Controller,
  Get,
  Param,
  Query,
  Post,
  Patch,
  Body,
  UseGuards,
  UseInterceptors,
  Req,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';

import { EventsService } from './events.service.js';
import { FindEventsQueryDto } from './dto/find-events-query.dto.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { UpdateSessionDto } from './dto/update-session.dto.js';

import { TimingInterceptor } from '../common/timing/timing.interceptor.js';

import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role, AuthenticatedUser } from '../auth/auth.model.js';

@ApiTags('Events')
@ApiBearerAuth('access-token')
@Controller('events')
@UseInterceptors(TimingInterceptor)
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new event' })
  @ApiBody({ type: CreateEventDto })
  @ApiResponse({ status: 201, description: 'Event created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid event data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Only ADMIN and ORGANIZER can create events' })
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.ORGANIZER)
  create(
    @Body() createEventDto: CreateEventDto,
    @Req() req: { user: AuthenticatedUser },
  ) {
    return this.eventsService.create(createEventDto, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an event' })
  @ApiParam({ name: 'id', description: 'Event ID' })
  @ApiBody({ type: UpdateEventDto })
  @ApiResponse({ status: 200, description: 'Event updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  @ApiResponse({ status: 404, description: 'Event not found or inaccessible' })
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.ORGANIZER)
  updateEvent(
    @Param('id') id: string,
    @Body() updateEventDto: UpdateEventDto,
    @Req() req: { user: AuthenticatedUser },
  ) {
    return this.eventsService.updateEvent(
      id,
      updateEventDto,
      req.user,
    );
  }

  @Patch(':id/sessions/:sessionId')
  @ApiOperation({ summary: 'Update a session belonging to an event' })
  @ApiParam({ name: 'id', description: 'Event ID' })
  @ApiParam({ name: 'sessionId', description: 'Session ID' })
  @ApiBody({ type: UpdateSessionDto })
  @ApiResponse({ status: 200, description: 'Session updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  @ApiResponse({ status: 404, description: 'Event or session not found or inaccessible' })
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.ORGANIZER)
  updateSession(
    @Param('id') id: string,
    @Param('sessionId') sessionId: string,
    @Body() updateSessionDto: UpdateSessionDto,
    @Req() req: { user: AuthenticatedUser },
  ) {
    return this.eventsService.updateSession(
      id,
      sessionId,
      updateSessionDto,
      req.user,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get published events with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'Published events returned successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAll(@Query() query: FindEventsQueryDto) {
    return this.eventsService.findAll(query);
  }

  @Get('upcoming')
  @ApiOperation({ summary: 'Get upcoming published events' })
  @ApiResponse({ status: 200, description: 'Upcoming events returned successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findUpcoming() {
    return this.eventsService.findUpcoming();
  }

  @Get(':id/sessions')
  @ApiOperation({ summary: 'Get sessions for a published event' })
  @ApiParam({ name: 'id', description: 'Event ID' })
  @ApiResponse({ status: 200, description: 'Sessions returned successfully' })
  @ApiResponse({ status: 404, description: 'Event not found' })
  findSessions(@Param('id') id: string) {
    return this.eventsService.findSessions(id);
  }

  @Get(':id/sessions/:sessionId')
  @ApiOperation({ summary: 'Get one session from a published event' })
  @ApiParam({ name: 'id', description: 'Event ID' })
  @ApiParam({ name: 'sessionId', description: 'Session ID' })
  @ApiResponse({ status: 200, description: 'Session returned successfully' })
  @ApiResponse({ status: 404, description: 'Event or session not found' })
  findOneSession(
    @Param('id') id: string,
    @Param('sessionId') sessionId: string,
  ) {
    return this.eventsService.findOneSession(id, sessionId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one published event by ID' })
  @ApiParam({ name: 'id', description: 'Event ID' })
  @ApiResponse({ status: 200, description: 'Event returned successfully' })
  @ApiResponse({ status: 404, description: 'Event not found' })
  findOne(@Param('id') id: string) {
    return this.eventsService.findPublishedOne(id);
  }
}
