import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { Authenticate, CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';

import { UsersService } from './users.service.js';
import { User } from './entities/user.entity.js';
import { UsersPolicy } from './policies/users.policy.js';
import { ValidRolesArgs } from './dto/index.js';

@Resolver(() => User)
@Authenticate({ verifiedEmail: true })
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  @Can(UsersPolicy, 'list')
  @Query(() => [User], { name: 'users' })
  findAll(@Args() validRoles: ValidRolesArgs): Promise<User[]> {
    return this.usersService.findAll(validRoles.roles);
  }

  @Can(UsersPolicy, 'view')
  @Query(() => User, { name: 'user' })
  findOne(
    @Args('id', { type: () => ID }, ParseObjectIdPipe) id: string,
  ): Promise<User> {
    return this.usersService.findOneById(id);
  }

  @Can(UsersPolicy, 'block')
  @Mutation(() => User)
  blockUser(
    @Args('id', { type: () => ID }, ParseObjectIdPipe) id: string,
    @CurrentUser() currentUser: User,
  ): Promise<User> {
    return this.usersService.block(id, currentUser);
  }
}
