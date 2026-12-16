import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import {
  EmailVerificationService,
  PasswordResetService,
  SessionService,
  SignInService,
} from '@nestjs/authentication';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, describe, it, vi } from 'vitest';

import { AuthController } from '../src/auth/auth.controller.js';
import { CredentialsService } from '../src/auth/services/credentials.service.js';
import { UsersService } from '../src/users/users.service.js';

describe('POST /auth/sign-out', () => {
  let app: INestApplication<App>;
  const signOut = vi.fn<SignInService['signOut']>();

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: SignInService, useValue: { signOut } },
        { provide: CredentialsService, useValue: {} },
        { provide: UsersService, useValue: {} },
        { provide: SessionService, useValue: {} },
        {
          provide: EmailVerificationService,
          useValue: { send: vi.fn() },
        },
        {
          provide: PasswordResetService,
          useValue: {},
        },
      ],
    }).compile();

    app = module.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('returns 204 with an empty body for an active session', async () => {
    signOut.mockResolvedValueOnce(true);
    await request(app.getHttpServer()).post('/auth/sign-out').expect(204, '');
  });

  it('returns 401 for an inactive session', async () => {
    signOut.mockResolvedValueOnce(false);
    await request(app.getHttpServer()).post('/auth/sign-out').expect(401);
  });
});
