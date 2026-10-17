import { registerEnumType } from '@nestjs/graphql';

export enum ValidRoles {
  user = 'user',
  superUser = 'superUser',
  admin = 'admin',
}

registerEnumType(ValidRoles, { name: 'ValidRoles' });
