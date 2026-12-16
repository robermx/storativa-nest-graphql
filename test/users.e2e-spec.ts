import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthController } from '../src/auth/auth.controller.js';
import { AuthService } from '../src/auth/auth.service.js';
import { SessionAuth } from '../src/auth/sessions/session-auth.provider.js';
import { CredentialsService } from '../src/auth/services/credentials.service.js';
import { APP_GUARD } from '@nestjs/core';
import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { GraphQLModule } from '@nestjs/graphql';
import { Test } from '@nestjs/testing';
import { ThrottlerModule } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import request from 'supertest';
import { expect, it, vi } from 'vitest';
import { AppThrottlerGuard } from '../src/auth/guards/app-throttler.guard.js';
import { UsersResolver } from '../src/users/users.resolver.js';
import { UsersService } from '../src/users/users.service.js';

it('lists users for an admin and enforces the GraphQL request limit', async () => {
  const admin = {
    id: 'test-admin',
    roles: ['admin'],
    isActive: true,
    emailVerified: true,
  };
  const findAll = vi.fn().mockResolvedValue([{ fullName: 'Test User' }]);
  const module = await Test.createTestingModule({
    imports: [
      AuthenticationModule.forRoot({ session: { absoluteTtl: '1h' } }),
      ThrottlerModule.forRoot([{ ttl: 60000, limit: 1 }]),
      GraphQLModule.forRoot<ApolloDriverConfig>({
        driver: ApolloDriver,
        autoSchemaFile: true,
        context: ({ req, res }: { req: Request; res: Response }) => ({
          req,
          res,
        }),
      }),
    ],
    controllers: [AuthController],
    providers: [
      AuthService,
      SessionAuth,
      { provide: CredentialsService, useValue: { verify: async () => admin } },
      UsersResolver,
      {
        provide: UsersService,
        useValue: { findAll, findOneById: async () => admin },
      },
      { provide: APP_GUARD, useClass: AppThrottlerGuard },
    ],
  }).compile();
  const app = module.createNestApplication();
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  try {
    await app.init();
    const login = await request(app.getHttpServer())
      .post('/auth/sign-in')
      .send({ email: 'admin@example.com', password: 'test-only' })
      .expect(200);
    const cookie = login.headers['set-cookie'][0].split(';')[0];
    const query = () =>
      request(app.getHttpServer())
        .post('/graphql')
        .set('Cookie', cookie)
        .send({ query: '{ users { fullName } }' });
    const first = await query();
    expect(first.body).toEqual({
      data: { users: [{ fullName: 'Test User' }] },
    });
    expect(findAll).toHaveBeenCalledWith([]);
    const second = await query();
    expect(second.body.errors[0].message).toContain('Too Many Requests');
    expect(findAll).toHaveBeenCalledTimes(1);
  } finally {
    await app.close();
  }
});
