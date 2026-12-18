import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { CatalogItem } from './entities/catalog-item.entity.js';

@Injectable()
export class CatalogsService {
  constructor(
    @InjectModel(CatalogItem.name)
    private readonly catalogItemModel: Model<CatalogItem>,
  ) {}

  async findAllGrouped(): Promise<{ type: string; items: CatalogItem[] }[]> {
    const items = await this.catalogItemModel
      .find({ isActive: true })
      .sort({ type: 1, order: 1, key: 1 })
      .exec();

    const groups = new Map<string, CatalogItem[]>();

    for (const item of items) {
      const group = groups.get(item.type) ?? [];

      group.push(item);
      groups.set(item.type, group);
    }

    return Array.from(groups, ([type, items]) => ({
      type,
      items,
    }));
  }
}
