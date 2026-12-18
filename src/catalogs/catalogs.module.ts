import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { CatalogsService } from './catalogs.service.js';
import { CatalogsResolver } from './catalogs.resolver.js';
import {
  CatalogItem,
  CatalogItemSchema,
} from './entities/catalog-item.entity.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CatalogItem.name, schema: CatalogItemSchema },
    ]),
  ],
  providers: [CatalogsResolver, CatalogsService],
})
export class CatalogsModule {}
