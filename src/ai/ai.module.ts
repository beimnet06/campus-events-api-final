import { Module } from '@nestjs/common';

import { AiService } from './ai.service.js';
import { EventsModule } from '../events/events.module.js';
import { AiController } from './ai.controller.js';

@Module({
  imports: [EventsModule],
  providers: [AiService],
  exports: [AiService],
  controllers: [AiController],
})
export class AiModule {}