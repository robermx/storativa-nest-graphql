import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { Authenticate, CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';

import { StorativasService } from './storativas.service.js';
import { Storativa } from './entities/storativa.entity.js';
import {
  CreateStorativaInput,
  UpdateStorativaInput,
  PaginatedStorativasResponse,
  StorativaFilterArgs,
} from './dto/index.js';

@Can.Anyone()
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

  @Query(() => PaginatedStorativasResponse)
  ownerStorativas(
    @CurrentUser('id') ownerId: string,
    @Args() args: StorativaFilterArgs,
  ): Promise<PaginatedStorativasResponse> {
    return this.storativasService.findAllByOwner(ownerId, args, args);
  }

  @Query(() => Storativa)
  ownerStorativa(
    @CurrentUser('id') ownerId: string,
    @Args('id', { type: () => ID }, ParseObjectIdPipe) id: string,
  ): Promise<Storativa> {
    return this.storativasService.findOneByOwner(ownerId, id);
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
