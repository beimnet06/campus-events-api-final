
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { unlink } from 'node:fs/promises';
import { join } from 'node:path';

@Injectable()
export class UploadsService {
  validateImage(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        'Only JPEG, PNG, and WebP images are allowed',
      );
    }

    return {
      filename: file.filename,
      mimetype: file.mimetype,
      size: file.size,
    };
  }

  async deleteImage(filename: string) {
    const validFilename =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/i;

    if (!validFilename.test(filename)) {
      throw new BadRequestException('Invalid image filename');
    }

    const filePath = join(process.cwd(), 'uploads', filename);

    try {
      await unlink(filePath);
    } catch {
      throw new NotFoundException('Image not found');
    }

    return {
      message: 'Image deleted successfully',
      filename,
    };
  }
}
