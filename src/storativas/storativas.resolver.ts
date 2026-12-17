import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { Authenticate, CurrentUser } from '@nestjs/authentication';

import { StorativasService } from './storativas.service.js';
import { Storativa } from './entities/storativa.entity.js';
import { CreateStorativaInput, UpdateStorativaInput } from './dto/index.js';

@Resolver(() => Storativa)
@Authenticate({ verifiedEmail: true })
export class StorativasResolver {
  constructor(private readonly storativasService: StorativasService) {}

  @Mutation(() => Storativa)
  createStorativa(
    @CurrentUser('id') ownerId: string,
    @Args('createStorativaInput') createStorativaInput: CreateStorativaInput,
  ): Promise<Storativa> {
    return this.storativasService.create(ownerId, createStorativaInput);
  }

  @Query(() => [Storativa], { name: 'storativas' })
  findAll(@CurrentUser('id') ownerId: string): Promise<Storativa[]> {
    return this.storativasService.findAll(ownerId);
  }

  @Query(() => Storativa, { name: 'storativa' })
  findOne(
    @CurrentUser('id') ownerId: string,
    @Args('id', { type: () => ID }, ParseObjectIdPipe) id: string,
  ): Promise<Storativa> {
    return this.storativasService.findOne(ownerId, id);
  }

  @Mutation(() => Storativa)
  updateStorativa(
    @CurrentUser('id') ownerId: string,
    @Args('updateStorativaInput') updateStorativaInput: UpdateStorativaInput,
  ): Promise<Storativa> {
    return this.storativasService.update(ownerId, updateStorativaInput);
  }

  @Mutation(() => Storativa)
  removeStorativa(
    @CurrentUser('id') ownerId: string,
    @Args('id', { type: () => ID }, ParseObjectIdPipe) id: string,
  ): Promise<Storativa> {
    return this.storativasService.remove(ownerId, id);
  }
}
