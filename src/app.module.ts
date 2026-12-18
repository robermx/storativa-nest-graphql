import { APP_GUARD } from '@nestjs/core';
import { Module } from '@nestjs/common';
import type { Request, Response } from 'express';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { ThrottlerModule, minutes, normalizeIp } from '@nestjs/throttler';
import { GraphQLModule } from '@nestjs/graphql';
import { MongooseModule } from '@nestjs/mongoose';
import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { join } from 'path';

import { AuthModule } from './auth/auth.module.js';
import { StorativasModule } from './storativas/storativas.module.js';
import { zodValidationSchema } from './config/zod.validation.js';
import { UsersModule } from './users/users.module.js';
import { AppThrottlerGuard } from './auth/guards/app-throttler.guard.js';
import { accountEmail } from './auth/helpers/account-email.js';
import { CatalogsModule } from './catalogs/catalogs.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: zodValidationSchema,
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const uri = configService.getOrThrow<string>('MONGODB_URI');
        const port = configService.getOrThrow<number>('MONGODB_PORT');
        return {
          uri: `${uri}:${port}`,
          dbName: configService.getOrThrow<string>('MONGODB_DATABASE'),
        };
      },
    }),
    AuthenticationModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        session: {
          absoluteTtl: '14d',
          idleTtl: '3d',
          metadata: (request) => ({
            userAgent: request.headers['user-agent'] ?? 'unknown',
          }),
        },
        emailVerification: {
          url: `${configService.getOrThrow<string>('FRONTEND_URL')}/verify-email`,
          ttl: '24h',
        },
        passwordReset: {
          url: `${configService.getOrThrow<string>('FRONTEND_URL')}/reset-password`,
          ttl: '1h',
        },
      }),
    }),
    AuthorizationModule.forRoot(),
    ThrottlerModule.forRoot([
      { name: 'default', ttl: minutes(1), limit: 100 },
      {
        name: 'account',
        ttl: minutes(15),
        limit: 5,
        skipIf: (context) =>
          context.getType() !== 'http' ||
          !accountEmail(context.switchToHttp().getRequest()),
        getTracker: (req) => `${accountEmail(req)}|${normalizeIp(req.ip)}`,
      },
    ]),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      playground: false,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      plugins: [
        ApolloServerPluginLandingPageLocalDefault({ includeCookies: true }),
      ],
      context: ({
        req,
        res,
        extra,
      }: {
        req?: Request;
        res: Response;
        extra?: { request?: Request };
      }) => ({
        req: req ?? extra?.request,
        res,
      }),
    }),
    StorativasModule,
    UsersModule,
    AuthModule,
    CatalogsModule,
  ],
  controllers: [],
  providers: [{ provide: APP_GUARD, useClass: AppThrottlerGuard }],
})
export class AppModule {}
