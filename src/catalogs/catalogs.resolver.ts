import { Query, Resolver } from '@nestjs/graphql';
import { Authenticate } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';

import { CatalogsService } from './catalogs.service.js';
import { CatalogGroupResponse } from './dto/index.js';

@Can.Anyone()
@Resolver()
@Authenticate({ verifiedEmail: true })
export class CatalogsResolver {
  constructor(private readonly catalogsService: CatalogsService) {}

  @Query(() => [CatalogGroupResponse], { name: 'catalogs' })
  findAllGrouped(): Promise<CatalogGroupResponse[]> {
    return this.catalogsService.findAllGrouped();
  }
}
