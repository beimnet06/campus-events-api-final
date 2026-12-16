
import {
  IsOptional,
  IsString,
  IsDateString,
} from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateSessionDto {
  @ApiPropertyOptional({
    description: 'Updated session title',
    example: 'Introduction to Backend Development',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({
    description: 'Updated session start date and time in ISO 8601 format',
    example: '2027-01-20T09:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  startsAt?: string;

  @ApiPropertyOptional({
    description: 'Updated session end date and time in ISO 8601 format',
    example: '2027-01-20T11:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  endsAt?: string;

  @ApiPropertyOptional({
    description: 'Updated room or venue for the session',
    example: 'Computer Lab 2',
  })
  @IsOptional()
  @IsString()
  room?: string;
}
