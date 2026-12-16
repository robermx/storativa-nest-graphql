import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { SkipThrottle, Throttle, hours, minutes } from '@nestjs/throttler';
import {
  CurrentSession,
  CurrentUser,
  EmailVerificationService,
  Public,
  type SessionRecord,
  SessionService,
  SignInService,
} from '@nestjs/authentication';

import { User } from '../users/entities/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { SigninInput, SignupInput, VerifyEmailInput } from './dto/index.js';
import { CredentialsService } from './services/credentials.service.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly signInService: SignInService,
    private readonly usersService: UsersService,
    private readonly sessionService: SessionService,
    private readonly emailVerificationService: EmailVerificationService,
  ) {}

  @Public()
  @SkipThrottle({ account: true })
  @Throttle({ default: { limit: 10, ttl: hours(1) } })
  @Post('sign-up')
  async signUp(@Body() input: SignupInput) {
    const user = await this.credentialsService.register(input);
    await this.emailVerificationService.send(user);
    await this.signInService.signIn(user.id, { method: 'password' });
    return this.usersService.findOneById(user.id);
  }

  @Public()
  @SkipThrottle({ account: true })
  @Throttle({ default: { limit: 10, ttl: minutes(15) } })
  @Post('verify-email')
  @HttpCode(200)
  async verifyEmail(@Body() input: VerifyEmailInput) {
    const result = await this.emailVerificationService.verify(input.token);

    if (!result) {
      throw new BadRequestException('Invalid or expired verification token');
    }

    return {
      message: 'Email verified successfully',
    };
  }

  @SkipThrottle({ account: true })
  @Throttle({ default: { limit: 3, ttl: minutes(15) } })
  @Post('resend-verification')
  @HttpCode(200)
  async resendVerification(@CurrentUser() user: User) {
    if (user.emailVerified) {
      throw new BadRequestException('Email is already verified');
    }

    await this.emailVerificationService.send(user);

    return {
      message: 'Verification email sent successfully',
    };
  }

  @Public()
  @Throttle({
    default: { limit: 30, ttl: minutes(15) },
    account: { limit: 5, ttl: minutes(15) },
  })
  @Post('sign-in')
  @HttpCode(200)
  async signIn(@Body() input: SigninInput) {
    const user = await this.credentialsService.verify(input);

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.signInService.signIn(user.id, { method: 'password' });
    return this.usersService.findOneById(user.id);
  }

  @Public()
  @Post('sign-out')
  @HttpCode(204)
  async signOut() {
    if (!(await this.signInService.signOut())) {
      throw new UnauthorizedException('There is not an active session');
    }
  }

  @Post('sign-out-everywhere')
  @HttpCode(204)
  async signOutEverywhere(@CurrentUser('id') userId: string) {
    await this.signInService.signOutEverywhere(userId);
  }

  @Get('sessions')
  async listSessions(
    @CurrentUser('id') userId: string,
    @CurrentSession() current: SessionRecord,
  ) {
    const sessions = await this.sessionService.list(userId);

    return sessions.map(({ id, createdAt, lastActiveAt, metadata }) => ({
      id,
      createdAt,
      lastActiveAt,
      current: id === current.id,
      userAgent: metadata?.userAgent ?? null,
    }));
  }

  @Get('me')
  getCurrentUser(@CurrentUser() user: User) {
    return user;
  }

  @Delete('sessions/:id')
  @HttpCode(204)
  async revokeSession(
    @CurrentUser('id') userId: string,
    @Param('id') sessionId: string,
  ) {
    const revoked = await this.sessionService.revoke(sessionId, { userId });

    if (!revoked) {
      throw new NotFoundException();
    }
  }
}
