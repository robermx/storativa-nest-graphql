import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  PasswordResetHandler,
  type PasswordResetAccount,
  type PasswordResetLink,
} from '@nestjs/authentication';

import { MailService } from '../../mail/mail.service.js';
import { UsersService } from '../../users/users.service.js';

@Injectable()
export class StorativaPasswordResetHandler extends PasswordResetHandler {
  constructor(
    registry: AuthenticationRegistry,
    private readonly mailService: MailService,
    private readonly usersService: UsersService,
  ) {
    super();
    registry.registerHandler('passwordReset', this);
  }

  async findUser(email: string): Promise<PasswordResetAccount | null> {
    const found = await this.usersService.findCredentials(email);

    if (!found) return null;

    return {
      id: found.user.id,
      email: found.user.email,
      passwordHash: found.passwordHash,
    };
  }

  async send({ email, url }: PasswordResetLink): Promise<void> {
    await this.mailService.sendEmail(
      email,
      'Reset your Storativa password',
      `Reset your password using this link: ${url}`,
    );
  }

  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    await this.usersService.updatePasswordHash(userId, passwordHash);
  }
}
