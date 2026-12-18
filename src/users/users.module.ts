import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { UsersService } from './users.service.js';
import { UsersResolver } from './users.resolver.js';
import { User, UserSchema } from './entities/user.entity.js';
import { UsersPolicy } from './policies/users.policy.js';

@Module({
  providers: [UsersResolver, UsersService, UsersPolicy],
  imports: [
    MongooseModule.forFeature([
      {
        name: User.name,
        schema: UserSchema,
      },
    ]),
  ],
  exports: [UsersService],
})
export class UsersModule {}
