import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@ObjectType()
@Schema({ _id: false })
export class CatalogLabels {
  @Prop({ required: true, trim: true })
  @Field(() => String)
  es!: string;

  @Prop({ required: true, trim: true })
  @Field(() => String)
  en!: string;
}

export const CatalogLabelsSchema = SchemaFactory.createForClass(CatalogLabels);

@ObjectType()
@Schema({ collection: 'catalog_items', timestamps: true })
export class CatalogItem {
  @Prop({ required: true, trim: true })
  @Field(() => String)
  type!: string;

  @Prop({ required: true, trim: true })
  @Field(() => String)
  key!: string;

  @Prop({ type: CatalogLabelsSchema, required: true })
  @Field(() => CatalogLabels)
  labels!: CatalogLabels;

  @Prop({ type: Number, required: true, min: 1 })
  @Field(() => Int)
  order!: number;

  @Prop({ type: Boolean, default: true, required: true })
  isActive!: boolean;
}

export const CatalogItemSchema = SchemaFactory.createForClass(CatalogItem);

CatalogItemSchema.index({ type: 1, key: 1 }, { unique: true });
