
import {
  IsBoolean,
  IsDateString,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateEventDto {
  @ApiPropertyOptional({
    description: 'Updated title of the event',
    example: 'Annual Campus Technology Fair',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({
    description: 'Updated description of the event',
    example: 'An event showcasing technology projects.',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Updated event location',
    example: 'University of Gondar',
  })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({
    description: 'Updated event date in ISO 8601 format',
    example: '2027-02-15T09:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  eventDate?: string;

  @ApiPropertyOptional({
    description: 'Updated event category',
    example: 'Education',
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({
    description: 'Updated publication status',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @ApiPropertyOptional({
    description: 'Updated URL of the event image',
    example: 'http://localhost:3000/uploads/example.png',
  })
  @IsOptional()
 @IsUrl({ require_tld: false })
imageUrl?: string;
}
