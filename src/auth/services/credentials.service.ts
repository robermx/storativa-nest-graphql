import { ConflictException, Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import bcrypt from 'bcryptjs';

import { UsersService } from '../../users/users.service.js';
import { SignupInput, SigninInput } from '../dto/index.js';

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

    if (
      isLegacyBcrypt ||
      this.passwordHasher.needsRehash(found.passwordHash)
    ) {
      const passwordHash = await this.passwordHasher.hash(password);
      await this.usersService.updatePasswordHash(
        found.user.id,
        passwordHash,
      );
    }

    return found.user;
  }
}