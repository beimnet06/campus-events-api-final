
import { Test, TestingModule } from '@nestjs/testing';
import { EmailService } from './email.service.js';
import { ConfigService } from '@nestjs/config';

describe('EmailService', () => {
  let service: EmailService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmailService,
        {
          provide: ConfigService,
          useValue: {
            get: vi.fn((key: string) => {
              const config: Record<string, string> = {
                SMTP_HOST: 'localhost',
                SMTP_PORT: '587',
                SMTP_USER: 'test@example.com',
                SMTP_PASSWORD: 'test-password',
                SMTP_FROM: 'test@example.com',
              };

              return config[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<EmailService>(EmailService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
