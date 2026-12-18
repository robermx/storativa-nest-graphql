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
  PasswordResetService,
  Public,
  type SessionRecord,
  SessionService,
  SignInService,
} from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';

import { User } from '../users/entities/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { CredentialsService } from './services/credentials.service.js';
import {
  SigninInput,
  SignupInput,
  VerifyEmailInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  ChangePasswordInput,
} from './dto/index.js';

@Can.Anyone()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly signInService: SignInService,
    private readonly usersService: UsersService,
    private readonly sessionService: SessionService,
    private readonly emailVerificationService: EmailVerificationService,
    private readonly passwordResetService: PasswordResetService,
  ) {}

  //? Register a new user and send a verification email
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

  //? From current user email - Verify an existing email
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

  //? Resend email verification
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

  //? Curren user authenticated - Change password
  @SkipThrottle({ account: true })
  @Throttle({ default: { limit: 5, ttl: minutes(15) } })
  @Post('change-password')
  @HttpCode(200)
  async changePassword(
    @CurrentUser() user: User,
    @Body() input: ChangePasswordInput,
  ) {
    await this.credentialsService.changePassword(user.email, input);

    await this.signInService.signOutEverywhere(user.id);

    return {
      message: 'Password changed successfully. Please sign in again.',
    };
  }

  //? Send an email - Forgot password
  @Public()
  @Throttle({
    default: { limit: 10, ttl: minutes(15) },
    account: { limit: 3, ttl: minutes(15) },
  })
  @Post('forgot-password')
  @HttpCode(202)
  forgotPassword(@Body() input: ForgotPasswordInput) {
    this.passwordResetService.request(input.email);

    return {
      message: 'If the account exists, you will receive a password reset link.',
    };
  }

  //? From current user email - Reset password
  @Public()
  @SkipThrottle({ account: true })
  @Throttle({ default: { limit: 10, ttl: minutes(15) } })
  @Post('reset-password')
  @HttpCode(200)
  async resetPassword(@Body() input: ResetPasswordInput) {
    const result = await this.passwordResetService.reset(
      input.token,
      input.password,
    );

    if (!result) {
      throw new BadRequestException('Invalid or expired password reset token');
    }

    return {
      message: 'Password reset successfully',
    };
  }

  //? Login Storativa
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

  //? Logout current session
  @Public()
  @Post('sign-out')
  @HttpCode(204)
  async signOut() {
    if (!(await this.signInService.signOut())) {
      throw new UnauthorizedException('There is not an active session');
    }
  }

  //? Logout all session
  @Post('sign-out-everywhere')
  @HttpCode(204)
  async signOutEverywhere(@CurrentUser('id') userId: string) {
    await this.signInService.signOutEverywhere(userId);
  }

  //? Obtain all sessions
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

  //? Ger status of current user session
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
