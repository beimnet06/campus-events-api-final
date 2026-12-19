
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';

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

  async processImage(file: Express.Multer.File) {
    this.validateImage(file);

    const filename = `${randomUUID()}.webp`;
    const outputPath = join(process.cwd(), 'uploads', filename);

    try {
      const image = sharp(file.path);

      await image
        .rotate()
        .resize({
          width: 1200,
          height: 1200,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 80 })
        .toFile(outputPath);

      await unlink(file.path);

      return {
        filename,
        mimetype: 'image/webp',
        size: (await sharp(outputPath).metadata()).size,
      };
    } catch {
      await unlink(outputPath).catch(() => undefined);

      throw new BadRequestException(
        'Invalid or unsupported image file',
      );
    }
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
