
import {
  Controller,
  Get,
  Query,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { AiService } from './ai.service.js';

@ApiTags('AI Event Assistant')
@ApiBearerAuth('access-token')@Controller('ai')
export class AiController {
  constructor(
    private readonly aiService: AiService,
  ) {}

  @Get('recommendations')
  @ApiOperation({
    summary: 'Get personalized event recommendations',
  })
  @ApiQuery({
    name: 'category',
    required: false,
    example: 'technology',
  })
  recommendEvents(
    @Query('category') category?: string,
  ) {
    return this.aiService.recommendEvents(category);
  }
}
