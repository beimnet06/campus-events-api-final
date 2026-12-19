
import {
  describe,
  it,
  expect,
  beforeEach,
} from 'vitest';

import { BadRequestException } from '@nestjs/common';
import { UploadsService } from './uploads.service.js';

describe('UploadsService', () => {
  let service: UploadsService;

  beforeEach(() => {
    service = new UploadsService();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should validate an uploaded image', () => {
    const file = {
      filename: 'test-image.png',
      originalname: 'photo.png',
      mimetype: 'image/png',
      size: 1024,
      path: 'uploads/test-image.png',
    } as Express.Multer.File;

    const result = service.validateImage(file);

    expect(result).toEqual({
      filename: 'test-image.png',
      mimetype: 'image/png',
      size: 1024,
    });
  });

  it('should reject a missing image', () => {
    expect(() =>
      service.validateImage(
        undefined as unknown as Express.Multer.File,
      ),
    ).toThrow(BadRequestException);
  });

  it('should reject unsupported image formats', () => {
    const file = {
      filename: 'test.gif',
      mimetype: 'image/gif',
      size: 1024,
    } as Express.Multer.File;

    expect(() => service.validateImage(file))
      .toThrow(BadRequestException);
  });
});
