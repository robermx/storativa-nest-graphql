import { Field, ObjectType } from '@nestjs/graphql';

import { CatalogItem } from '../../entities/catalog-item.entity.js';

@ObjectType()
export class CatalogGroupResponse {
  @Field(() => String)
  type!: string;

  @Field(() => [CatalogItem])
  items!: CatalogItem[];
}
