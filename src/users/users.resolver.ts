import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { Authenticate } from '@nestjs/authentication';

import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { ValidRoles } from '../auth/enums/valid-roles.enum.js';
import { UsersService } from './users.service.js';
import { User } from './entities/user.entity.js';
import { ValidRolesArgs } from './dto/index.js';

@Resolver(() => User)
@Authenticate({ verifiedEmail: true })
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  // @Mutation(() => User)
  // createUser(@Args('createUserInput') createUserInput: CreateUserInput) {
  //   return this.usersService.create(createUserInput);
  // }

  @Query(() => [User], { name: 'users' })
  findAll(
    @Args() validRoles: ValidRolesArgs,
    @CurrentUser([ValidRoles.admin, ValidRoles.super]) _user: User,
  ): Promise<User[]> {
    return this.usersService.findAll(validRoles.roles);
  }

  @Query(() => User, { name: 'user' })
  findOne(
    @Args('id', { type: () => ID }, ParseObjectIdPipe) id: string,
    @CurrentUser([ValidRoles.admin, ValidRoles.super]) _user: User,
  ): Promise<User> {
    return this.usersService.findOneById(id);
  }

  // @Mutation(() => User)
  // updateUser(@Args('updateUserInput') updateUserInput: UpdateUserInput) {
  //   return this.usersService.update(updateUserInput.id, updateUserInput);
  // }

  @Mutation(() => User)
  blockUser(
    @Args('id', { type: () => ID }, ParseObjectIdPipe) id: string,
    @CurrentUser([ValidRoles.admin]) currentUser: User,
  ): Promise<User> {
    return this.usersService.block(id, currentUser);
  }
}
