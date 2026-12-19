
import { Test, TestingModule } from '@nestjs/testing';
import { AiService } from './ai.service.js';
import { EventsService } from '../events/events.service.js';

describe('AiService', () => {
  let service: AiService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiService,
        {
          provide: EventsService,
          useValue: {
            findAll: vi.fn().mockReturnValue({
              items: [],
              total: 0,
              page: 1,
              limit: 100,
              totalPages: 0,
            }),
          },
        },
      ],
    }).compile();

    service = module.get<AiService>(AiService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
