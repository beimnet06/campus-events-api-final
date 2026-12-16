
import {
  IsString,
  IsNotEmpty,
  IsDateString,
  IsBoolean,
  IsOptional,
  IsUrl,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateEventDto {
  @ApiProperty({
    description: 'Title of the event',
    example: 'Campus Technology Fair',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'Detailed description of the event',
    example: 'A campus event showcasing new technologies.',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: 'Location where the event will take place',
    example: 'University of Gondar',
  })
  @IsString()
  @IsNotEmpty()
  location: string;

  @ApiProperty({
    description: 'Date and time of the event in ISO 8601 format',
    example: '2027-01-20T09:00:00.000Z',
  })
  @IsDateString()
  eventDate: string;

  @ApiProperty({
    description: 'Category of the event',
    example: 'Technology',
  })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiProperty({
    description: 'Whether the event is published',
    example: true,
  })
  @IsBoolean()
  isPublished: boolean;

  @ApiPropertyOptional({
    description: 'URL of the uploaded event image',
    example: 'http://localhost:3000/uploads/example.png',
  })
  @IsOptional()
  @IsUrl({ require_tld: false })
imageUrl?: string;
}
