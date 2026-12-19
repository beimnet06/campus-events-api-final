import { Module } from '@nestjs/common';

import { EventsController } from './events.controller.js';
import { EventsService } from './events.service.js';
import { AuthModule } from '../auth/auth.module.js';
import { EventPolicy } from './policies/event.policy.js';
import { EmailModule } from '../email/email.module.js';
import { EventsGateway } from './events.gateway.js';

@Module({
  imports: [
    AuthModule,
    EmailModule,
  ],

  controllers: [EventsController],

  providers: [
    EventsService,
    EventPolicy,
    EventsGateway,
  ],

  exports: [EventsService],
})
export class EventsModule {}