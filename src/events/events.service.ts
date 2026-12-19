
import { Injectable, NotFoundException } from '@nestjs/common';

import { events } from './events.data.js';
import { sessions } from './sessions.data.js';

import type { Event } from './event.interface.js';
import type { Session } from './session.interface.js';
import type { FindEventsQueryDto } from './dto/find-events-query.dto.js';
import type { CreateEventDto } from './dto/create-event.dto.js';
import type { UpdateEventDto } from './dto/update-event.dto.js';
import type { UpdateSessionDto } from './dto/update-session.dto.js';

import type { AuthenticatedUser } from '../auth/auth.model.js';
import { EventPolicy } from './policies/event.policy.js';
import { EmailService } from '../email/email.service.js';
import { EventsGateway } from './events.gateway.js';

@Injectable()
export class EventsService {
  constructor(
    private readonly eventPolicy: EventPolicy,
    private readonly emailService: EmailService,
    private readonly eventsGateway: EventsGateway,
  ) {}

  private escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (character) => {
      const entities: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;',
      };

      return entities[character];
    });
  }

  create(
    createEventDto: CreateEventDto,
    user: AuthenticatedUser,
  ): Event {
    const newEvent: Event = {
      id: `evt-${Date.now()}`,
      ...createEventDto,
      organizerId: user.id,
    };

    events.push(newEvent);

    this.eventsGateway.notifyEventCreated(newEvent);

    void this.emailService.sendEmail(
      user.email,
      'Campus Fair - Event Created',
      `
        <h2>Event Created Successfully</h2>
        <p>Hello ${this.escapeHtml(user.username)},</p>
        <p>Your event has been created successfully.</p>
        <p><strong>Event:</strong> ${this.escapeHtml(newEvent.title)}</p>
        <p><strong>Location:</strong> ${this.escapeHtml(newEvent.location)}</p>
        <p>Thank you for using Campus Fair.</p>
      `,
    );

    return newEvent;
  }

  updateEvent(
    id: string,
    updateEventDto: UpdateEventDto,
    user: AuthenticatedUser,
  ): Event {
    const event = this.findOne(id);

    if (!this.eventPolicy.canManage(user, event)) {
      throw new NotFoundException('Event not found');
    }

    Object.assign(event, updateEventDto);

    this.eventsGateway.notifyEventUpdated(event);

    void this.emailService.sendEmail(
      user.email,
      'Campus Fair - Event Updated',
      `
        <h2>Event Updated Successfully</h2>
        <p>Hello ${this.escapeHtml(user.username)},</p>
        <p>Your event has been updated successfully.</p>
        <p><strong>Event:</strong> ${this.escapeHtml(event.title)}</p>
        <p><strong>Location:</strong> ${this.escapeHtml(event.location)}</p>
        <p>Thank you for using Campus Fair.</p>
      `,
    );

    return event;
  }

  updateSession(
    eventId: string,
    sessionId: string,
    updateSessionDto: UpdateSessionDto,
    user: AuthenticatedUser,
  ): Session {
    const event = this.findOne(eventId);

    if (!this.eventPolicy.canManage(user, event)) {
      throw new NotFoundException('Event not found');
    }

    const session = this.findOneSession(eventId, sessionId);

    Object.assign(session, updateSessionDto);
    return session;
  }

  findAll(query: FindEventsQueryDto) {
    const {
      category,
      location,
      sortBy = 'eventDate',
      order = 'asc',
      page = 1,
      limit = 5,
    } = query;

    let result = events.filter((event) => {
      const matchesCategory =
        !category ||
        event.category.toLowerCase() === category.toLowerCase();

      const matchesLocation =
        !location ||
        event.location.toLowerCase().includes(location.toLowerCase());

      const matchesPublished = event.isPublished === true;

      return matchesCategory && matchesLocation && matchesPublished;
    });

    result = [...result].sort((a, b) => {
      const comparison =
        sortBy === 'title'
          ? a.title.localeCompare(b.title)
          : new Date(a.eventDate).getTime() -
            new Date(b.eventDate).getTime();

      return order === 'desc' ? -comparison : comparison;
    });

    const total = result.length;
    const totalPages = Math.ceil(total / limit);
    const startIndex = (page - 1) * limit;
    const items = result.slice(startIndex, startIndex + limit);

    return { items, total, page, limit, totalPages };
  }

  findOne(id: string): Event {
    const event = events.find((event) => event.id === id);

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return event;
  }

  findPublishedOne(id: string): Event {
    const event = this.findOne(id);

    if (!event.isPublished) {
      throw new NotFoundException('Event not found');
    }

    return event;
  }

  findUpcoming(): Event[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return events.filter(
      (event) =>
        event.isPublished === true &&
        new Date(event.eventDate) >= today,
    );
  }

  findSessions(eventId: string): Session[] {
    this.findPublishedOne(eventId);

    return sessions.filter(
      (session) => session.eventId === eventId,
    );
  }

  findOneSession(eventId: string, sessionId: string): Session {
    this.findPublishedOne(eventId);

    const session = sessions.find(
      (session) =>
        session.id === sessionId &&
        session.eventId === eventId,
    );

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return session;
  }
}
