import 'reflect-metadata';

import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import mongoose from 'mongoose';
import { z } from 'zod';

import {
  CatalogItem,
  CatalogItemSchema,
} from '../entities/catalog-item.entity.js';

const catalogDataSchema = z.object({
  data: z.object({
    catalogs: z.array(
      z.object({
        type: z.string().trim().min(1),
        items: z.array(
          z.object({
            key: z.string().trim().min(1),
            labels: z.object({
              es: z.string().trim().min(1),
              en: z.string().trim().min(1),
            }),
            order: z.number().int().positive(),
          }),
        ),
      }),
    ),
  }),
});

async function seedCatalogs(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  const port = process.env.MONGODB_PORT;
  const dbName = process.env.MONGODB_DATABASE;

  if (!uri || !port || !dbName) {
    throw new Error('MongoDB environment variables are missing');
  }

  const filePath = resolve('src/common/data/catalogs.json');
  const fileContents = await readFile(filePath, 'utf8');
  const parsed = catalogDataSchema.parse(JSON.parse(fileContents));

  const items = parsed.data.catalogs.flatMap(({ type, items }) =>
    items.map((item) => ({
      ...item,
      type,
    })),
  );

  const keys = items.map((item) => `${item.type}:${item.key}`);

  if (new Set(keys).size !== keys.length) {
    throw new Error('Duplicate catalog type and key');
  }

  const connection = await mongoose
    .createConnection(`${uri}:${port}`, { dbName })
    .asPromise();

  try {
    const catalogModel = connection.model(CatalogItem.name, CatalogItemSchema);

    await catalogModel.createIndexes();

    const result = await catalogModel.bulkWrite(
      items.map((item) => ({
        updateOne: {
          filter: { type: item.type, key: item.key },
          update: { $setOnInsert: item },
          upsert: true,
          timestamps: false,
        },
      })),
    );

    console.log(`Catalog items inserted: ${result.upsertedCount}`);
    console.log(`Existing catalog items kept: ${result.matchedCount}`);
  } finally {
    await connection.close();
  }
}

seedCatalogs().catch((error: unknown) => {
  console.error('Failed to seed catalogs', error);
  process.exitCode = 1;
});
