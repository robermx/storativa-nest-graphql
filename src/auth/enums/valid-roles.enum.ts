import { registerEnumType } from '@nestjs/graphql';

export enum ValidRoles {
  user = 'user',
  super = 'super',
  admin = 'admin',
  premium = 'premium',
}

registerEnumType(ValidRoles, { name: 'ValidRoles' });
