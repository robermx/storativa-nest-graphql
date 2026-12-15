import { registerEnumType } from '@nestjs/graphql';

export enum ValidRoles {
  user = 'user',
  super = 'super',
  admin = 'admin',
}

registerEnumType(ValidRoles, { name: 'ValidRoles' });
