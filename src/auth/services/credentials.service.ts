import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import bcrypt from 'bcryptjs';

import { UsersService } from '../../users/users.service.js';
import { SignupInput, SigninInput, ChangePasswordInput } from '../dto/index.js';

@Injectable()
export class CredentialsService {
  constructor(
    private readonly usersService: UsersService,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async register(input: SignupInput) {
    if (await this.usersService.findCredentials(input.email)) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await this.passwordHasher.hash(input.password);
    return this.usersService.createWithPasswordHash(input, passwordHash);
  }

  async verify({ email, password }: SigninInput) {
    const found = await this.usersService.findCredentials(email);
    const isLegacyBcrypt = found?.passwordHash.startsWith('$2') ?? false;

    const valid = isLegacyBcrypt
      ? await bcrypt.compare(password, found!.passwordHash)
      : await this.passwordHasher.verify(password, found?.passwordHash);

    if (!found || !valid) return null;

    if (isLegacyBcrypt || this.passwordHasher.needsRehash(found.passwordHash)) {
      const passwordHash = await this.passwordHasher.hash(password);
      await this.usersService.updatePasswordHash(found.user.id, passwordHash);
    }

    return found.user;
  }

  async changePassword(
    email: string,
    { currentPassword, newPassword }: ChangePasswordInput,
  ): Promise<void> {
    const found = await this.usersService.findCredentials(email);

    if (!found) {
      throw new BadRequestException('Invalid current password');
    }

    const { user, passwordHash } = found;

    const isLegacyBcrypt = passwordHash.startsWith('$2');

    const valid = isLegacyBcrypt
      ? await bcrypt.compare(currentPassword, passwordHash)
      : await this.passwordHasher.verify(currentPassword, passwordHash);

    if (!valid) {
      throw new BadRequestException('Invalid current password');
    }

    if (currentPassword === newPassword) {
      throw new BadRequestException(
        'New password must be different from current password',
      );
    }

    const newPasswordHash = await this.passwordHasher.hash(newPassword);

    await this.usersService.updatePasswordHash(
      user.id,
      newPasswordHash,
      passwordHash,
    );
  }
}
