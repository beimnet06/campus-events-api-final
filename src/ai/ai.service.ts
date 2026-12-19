
import { Injectable } from '@nestjs/common';
import { EventsService } from '../events/events.service.js';

@Injectable()
export class AiService {
  constructor(
    private readonly eventsService: EventsService,
  ) {}

  recommendEvents(category?: string) {
    const allEvents = this.eventsService.findAll({
      page: 1,
      limit: 100,
    });

    const upcomingEvents = allEvents.items.filter(
      (event) => new Date(event.eventDate) >= new Date(),
    );

    const recommendations = category
      ? upcomingEvents.filter(
          (event) =>
            event.category.toLowerCase() === category.toLowerCase(),
        )
      : upcomingEvents;

    return {
      success: true,
      message: 'Event recommendations generated successfully',
      total: recommendations.length,
      recommendations,
    };
  }
}
