import { ObjectType } from '@nestjs/graphql';

import { PaginatedResponse } from '../../../common/dto/responses/paginated.response.js';
import { Storativa } from '../../entities/storativa.entity.js';

@ObjectType()
export class PaginatedStorativasResponse extends PaginatedResponse(
  Storativa,
) {}