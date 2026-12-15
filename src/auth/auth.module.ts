import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthService } from './auth.service.js';
import { UsersModule } from '../users/users.module.js';
import { MailModule } from '../mail/mail.module.js';
import { SessionAuth } from './session-auth.provider.js';
import { CredentialsService } from './credentials.service.js';
import { AuthController } from './auth.controller.js';
import { MongoSessionStore } from './mongo-session.store.js';
import { AuthSession, AuthSessionSchema } from './auth-session.schema.js';

@Module({
  controllers: [AuthController],
  providers: [AuthService, SessionAuth, CredentialsService, MongoSessionStore],
  imports: [
    MongooseModule.forFeature([
      { name: AuthSession.name, schema: AuthSessionSchema },
    ]),
    UsersModule,
    MailModule,
  ],
})
export class AuthModule {}
