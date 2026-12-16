import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { Authenticate } from '@nestjs/authentication';

import { StorativasService } from './storativas.service.js';
import { Storativa } from './entities/storativa.entity.js';
import { CreateStorativaInput, UpdateStorativaInput } from './dto/index.js';

@Resolver(() => Storativa)
@Authenticate({ verifiedEmail: true })
export class StorativasResolver {
  constructor(private readonly storativasService: StorativasService) {}

  @Mutation(() => Storativa)
  createStorativa(
    @Args('createStorativaInput') createStorativaInput: CreateStorativaInput,
  ): Promise<Storativa> {
    return this.storativasService.create(createStorativaInput);
  }

  @Query(() => [Storativa], { name: 'storativas' })
  findAll(): Promise<Storativa[]> {
    return this.storativasService.findAll();
  }

  @Query(() => Storativa, { name: 'storativa' })
  findOne(
    @Args('id', { type: () => ID }, ParseObjectIdPipe) id: string,
  ): Promise<Storativa> {
    return this.storativasService.findOne(id);
  }

  @Mutation(() => Storativa)
  updateStorativa(
    @Args('updateStorativaInput') updateStorativaInput: UpdateStorativaInput,
  ): Promise<Storativa> {
    return this.storativasService.update(
      updateStorativaInput.id,
      updateStorativaInput,
    );
  }

  @Mutation(() => Storativa)
  removeStorativa(
    @Args('id', { type: () => ID }, ParseObjectIdPipe) id: string,
  ): Promise<Storativa> {
    return this.storativasService.remove(id);
  }
}
