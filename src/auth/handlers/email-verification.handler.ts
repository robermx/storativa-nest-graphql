import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  EmailVerificationHandler,
  type EmailVerificationLink,
} from '@nestjs/authentication';
import { MailService } from '../../mail/mail.service.js';
import { UsersService } from '../../users/users.service.js';


@Injectable()
export class StorativaEmailVerificationHandler extends EmailVerificationHandler {
  constructor(
    registry: AuthenticationRegistry,
    private readonly mailService: MailService,
    private readonly usersService: UsersService,
  ) {
    super();
    registry.registerHandler('emailVerification', this);
  }

  async send({ email, url }: EmailVerificationLink): Promise<void> {
    await this.mailService.sendEmail(
      email,
      'Verify your Storativa email',
      `Confirm your email address using this link: ${url}`,
    );
  }

  markVerified(userId: string, email: string): Promise<boolean> {
    return this.usersService.markEmailVerified(userId, email);
  }
}