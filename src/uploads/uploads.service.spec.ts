
import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';

import type { Express } from 'express';

@Injectable()
export class UploadsService {
  validateImage(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    return {
      message: 'Image uploaded successfully',
      filename: file.filename,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      path: file.path,
    };
  }
}
