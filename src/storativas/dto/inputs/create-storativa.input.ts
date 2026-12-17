import { Field, InputType, Int } from '@nestjs/graphql';
import { Transform, type TransformFnParams } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

import { StorativaLanguage } from '../../enums/storativa-language.enum.js';
import { StorativaStatus } from '../../enums/storativa-status.enum.js';

function trimText({ value }: TransformFnParams) {
  return typeof value === 'string' ? value.trim() : value;
}

@InputType()
export class CreateStorativaInput {
  @Transform(trimText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  @Field(() => String)
  title!: string;

  @Transform(trimText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Field(() => String)
  author!: string;

  @Transform(trimText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  @Field(() => String)
  centralIdea!: string;

  @Transform(trimText)
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Story start date must use the YYYY-MM-DD format',
  })
  @IsDateString({ strict: true })
  @Field(() => String)
  storyStartDate!: string;

  @IsEnum(StorativaLanguage)
  @Field(() => StorativaLanguage)
  language!: StorativaLanguage;

  @IsEnum(StorativaStatus)
  @Field(() => StorativaStatus, {
    defaultValue: StorativaStatus.DRAFT,
  })
  status!: StorativaStatus;

  @IsInt()
  @IsPositive()
  @Field(() => Int)
  timeToComplete!: number;
}
