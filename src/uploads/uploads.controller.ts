
import {
  Controller,
  Post,
  Delete,
  Param,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { randomUUID } from 'node:crypto';

import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';

import { UploadsService } from './uploads.service.js';

import { Roles } from '../auth/roles.decorator.js';
import { Role } from '../auth/auth.model.js';
import { RolesGuard } from '../auth/roles.guard.js';

@ApiTags('Uploads')
@ApiBearerAuth('access-token')
@Controller('uploads')
export class UploadsController {
  constructor(
    private readonly uploadsService: UploadsService,
  ) {}

  @Post('image')
  @ApiOperation({ summary: 'Upload an image' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
      required: ['file'],
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (_req, file, callback) => {
          const extensions: Record<string, string> = {
            'image/jpeg': '.jpg',
            'image/png': '.png',
            'image/webp': '.webp',
          };

          callback(
            null,
            `${randomUUID()}${extensions[file.mimetype] ?? ''}`,
          );
        },
      }),
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
      fileFilter: (_req, file, callback) => {
        const allowedTypes = [
          'image/jpeg',
          'image/png',
          'image/webp',
        ];

        if (!allowedTypes.includes(file.mimetype)) {
          return callback(
            new BadRequestException(
              'Only JPEG, PNG, and WebP images are allowed',
            ),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  uploadImage(@UploadedFile() file: Express.Multer.File) {
    return this.uploadsService.validateImage(file);
  }

  @Delete('image/:filename')
  @Roles(Role.ADMIN, Role.ORGANIZER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Delete an uploaded image' })
  @ApiParam({
    name: 'filename',
    description: 'UUID filename of the uploaded image',
  })
  deleteImage(@Param('filename') filename: string) {
    return this.uploadsService.deleteImage(filename);
  }
}
