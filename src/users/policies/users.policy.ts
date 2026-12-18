import { Policy } from '@nestjs/authorization';

import { ValidRoles } from '../../auth/enums/valid-roles.enum.js';
import { User } from '../entities/user.entity.js';

@Policy()
export class UsersPolicy {
  list(user: User | null): boolean {
    return (
      user?.roles?.some((role) =>
        [ValidRoles.admin, ValidRoles.super].includes(role as ValidRoles),
      ) ?? false
    );
  }

  view(user: User | null): boolean {
    return (
      user?.roles?.some((role) =>
        [ValidRoles.admin, ValidRoles.super].includes(role as ValidRoles),
      ) ?? false
    );
  }

  block(user: User | null): boolean {
    return user?.roles?.includes(ValidRoles.admin) ?? false;
  }
}