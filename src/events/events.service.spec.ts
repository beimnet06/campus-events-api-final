
import { Test, TestingModule } from '@nestjs/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NotFoundException } from '@nestjs/common';

import { EventsService } from './events.service.js';
import { EventPolicy } from './policies/event.policy.js';
import { EmailService } from '../email/email.service.js';
import { EventsGateway } from './events.gateway.js';

import { Role } from '../auth/auth.model.js';
import type { AuthenticatedUser } from '../auth/auth.model.js';

describe('EventsService', () => {
  let service: EventsService;

  const admin: AuthenticatedUser = {
    id: 'admin-1',
    username: 'admin',
    email: 'admin@example.com',
    passwordHash: 'test-hash',
    role: Role.ADMIN,
  };

  const organizer: AuthenticatedUser = {
    id: 'user-10',
    username: 'organizer1',
    email: 'organizer1@example.com',
    passwordHash: 'test-hash',
    role: Role.ORGANIZER,
  };

  const otherOrganizer: AuthenticatedUser = {
    id: 'user-20',
    username: 'organizer2',
    email: 'organizer2@example.com',
    passwordHash: 'test-hash',
    role: Role.ORGANIZER,
  };

  const student: AuthenticatedUser = {
    id: 'student-1',
    username: 'student',
    email: 'student@example.com',
    passwordHash: 'test-hash',
    role: Role.STUDENT,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventsService,
        EventPolicy,
        {
          provide: EmailService,
          useValue: {
            sendEmail: vi.fn(),
          },
        },
        {
          provide: EventsGateway,
          useValue: {
            notifyEventCreated: vi.fn(),
            notifyEventUpdated: vi.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<EventsService>(EventsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('ADMIN should update any event', () => {
    const result = service.updateEvent(
      'evt-101',
      { title: 'Admin Updated Event' },
      admin,
    );

    expect(result.title).toBe('Admin Updated Event');
  });

  it('ORGANIZER should update their own event', () => {
    const result = service.updateEvent(
      'evt-101',
      { title: 'Organizer Updated Event' },
      organizer,
    );

    expect(result.title).toBe('Organizer Updated Event');
  });

  it('ORGANIZER should not update another organizer event', () => {
    expect(() =>
      service.updateEvent(
        'evt-102',
        { title: 'Unauthorized Update' },
        organizer,
      ),
    ).toThrow(NotFoundException);
  });

  it('STUDENT should not update an event', () => {
    expect(() =>
      service.updateEvent(
        'evt-101',
        { title: 'Student Update' },
        student,
      ),
    ).toThrow(NotFoundException);
  });

  it('should return 404 when the event does not exist', () => {
    expect(() =>
      service.updateEvent(
        'evt-999',
        { title: 'Missing Event' },
        admin,
      ),
    ).toThrow(NotFoundException);
  });

  it('ORGANIZER should update their own session', () => {
    const result = service.updateSession(
      'evt-101',
      'ses-201',
      { title: 'Updated Session' },
      organizer,
    );

    expect(result.title).toBe('Updated Session');
  });

  it('STUDENT should not update a session', () => {
    expect(() =>
      service.updateSession(
        'evt-101',
        'ses-201',
        { title: 'Unauthorized Session Update' },
        student,
      ),
    ).toThrow(NotFoundException);
  });

  it('ORGANIZER should not update another organizer session', () => {
    expect(() =>
      service.updateSession(
        'evt-102',
        'ses-203',
        { title: 'Unauthorized Session Update' },
        organizer,
      ),
    ).toThrow(NotFoundException);
  });
});
