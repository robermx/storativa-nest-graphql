import { Injectable, UnauthorizedException } from '@nestjs/common';

import { UsersService } from '../users/users.service.js';
import { User } from '../users/entities/user.entity.js';

@Injectable()
export class AuthService {
  constructor(private readonly userService: UsersService) {}

  async validateUser(id: string): Promise<User> {
    const user = await this.userService.findOneById(id);

    if (!user.isActive) {
      throw new UnauthorizedException(
        'User is not Active - talk with an admin',
      );
    }

    return user;
  }
}