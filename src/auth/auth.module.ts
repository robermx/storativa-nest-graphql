import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthService } from './auth.service.js';
import { UsersModule } from '../users/users.module.js';
import { MailModule } from '../mail/mail.module.js';
import { SessionAuth } from './sessions/session-auth.provider.js';
import { CredentialsService } from './services/credentials.service.js';
import { AuthController } from './auth.controller.js';
import { StorativaEmailVerificationHandler } from './handlers/email-verification.handler.js';
import { MongoSessionStore } from './sessions/mongo-session.store.js';
import {
  AuthSession,
  AuthSessionSchema,
} from './sessions/auth-session.schema.js';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    SessionAuth,
    CredentialsService,
    MongoSessionStore,
    StorativaEmailVerificationHandler,
  ],
  imports: [
    MongooseModule.forFeature([
      { name: AuthSession.name, schema: AuthSessionSchema },
    ]),
    UsersModule,
    MailModule,
  ],
})
export class AuthModule {}
