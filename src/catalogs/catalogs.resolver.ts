import { Authenticate } from '@nestjs/authentication';
import { Query, Resolver } from '@nestjs/graphql';

import { CatalogsService } from './catalogs.service.js';
import { CatalogGroupResponse } from './dto/index.js';

@Resolver()
@Authenticate({ verifiedEmail: true })
export class CatalogsResolver {
  constructor(private readonly catalogsService: CatalogsService) {}

  @Query(() => [CatalogGroupResponse], { name: 'catalogs' })
  findAllGrouped(): Promise<CatalogGroupResponse[]> {
    return this.catalogsService.findAllGrouped();
  }
}
