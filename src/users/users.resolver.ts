import { Resolver, Query, Mutation, Args, Int, ID } from '@nestjs/graphql';
import { UsersService } from './users.service.js';
import { User } from './entities/user.entity.js';
// import { CreateUserInput } from './dto/create-user.input.js';
// import { UpdateUserInput } from './dto/update-user.input.js';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { ValidRolesArgs } from './dto/index.js';

@Resolver(() => User)
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  // @Mutation(() => User)
  // createUser(@Args('createUserInput') createUserInput: CreateUserInput) {
  //   return this.usersService.create(createUserInput);
  // }

  @Query(() => [User], { name: 'users' })
  findAll(
    @Args() validRoles: ValidRolesArgs,
  ): Promise<User[]> {
    return this.usersService.findAll(validRoles.roles);
  }

  @Query(() => User, { name: 'user' })
  findOne(
    @Args('id', { type: () => ID }, ParseObjectIdPipe) id: string,
  ): Promise<User> {
    // TODO: implement this
    throw new Error('Not implemented yet');
  }

  // @Mutation(() => User)
  // updateUser(@Args('updateUserInput') updateUserInput: UpdateUserInput) {
  //   return this.usersService.update(updateUserInput.id, updateUserInput);
  // }

  @Mutation(() => User)
  blockUser(
    @Args('id', { type: () => ID }, ParseObjectIdPipe) id: string,
  ): Promise<User> {
    return this.usersService.block(id);
  }
}
