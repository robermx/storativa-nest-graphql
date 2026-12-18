import { ObjectType, Field, Int, ID } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';
import { z } from 'zod';

import { StorativaLanguage } from '../enums/storativa-language.enum.js';
import { StorativaStatus } from '../enums/storativa-status.enum.js';
import { User } from '../../users/entities/user.entity.js';

@ObjectType()
@Schema({ timestamps: true })
export class Storativa extends Document {
  // get _id: mongoId
  @Field(() => ID)
  get id(): string {
    return this._id.toHexString();
  }

  @Field(() => Date)
  createdAt!: Date;

  @Field(() => Date)
  updatedAt!: Date;

  // ownerId
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: User.name,
    required: true,
    immutable: true,
  })
  ownerId!: Types.ObjectId;

  // title: "the long Night"
  @Prop({ required: true, trim: true, maxlength: 150 })
  @Field(() => String)
  title!: string;

  //author: "Joe Doe"
  @Prop({ required: true, trim: true, maxLength: 100 })
  @Field(() => String)
  author!: string;

  // central Idea "brief, concept, idea, message. etc"
  @Prop({ required: true, trim: true, maxlength: 2000 })
  @Field(() => String)
  centralIdea!: string;

  // storyStartDate: starts on: 2015/05/01 YYYY/MM/DD
  @Prop({
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: (value: string) => z.iso.date().safeParse(value).success,
      message: 'Invalid story start date. Expected YYYY-MM-DD',
    },
  })
  @Field(() => String)
  storyStartDate!: string;

  @Prop({
    type: String,
    enum: Object.values(StorativaLanguage),
    default: StorativaLanguage.ES,
    required: true,
  })
  @Field(() => StorativaLanguage)
  language!: StorativaLanguage;

  @Prop({
    type: String,
    enum: Object.values(StorativaStatus),
    default: StorativaStatus.DRAFT,
    required: true,
  })
  @Field(() => StorativaStatus)
  status!: StorativaStatus;

  //timeToComplete: 120: numberOfDays
  @Prop({ required: true })
  @Field(() => Int)
  timeToComplete!: number;

  // TODO: inspirationPeriods [multiple periods based]
  
  /** Catalogs Reference */
  // TODO: characters [main, secondary, antagonist, incidental]

  // TODO: contextType historical | adapted

  // TODO: genreLabels [novel tale comedy etc..]

  // TODO: storySize long | medium | short

  /** story Content */
  // TODO: chapters [content]
}

export const StorativaSchema = SchemaFactory.createForClass(Storativa);

StorativaSchema.index({
  ownerId: 1,
  createdAt: -1,
  _id: -1,
});
