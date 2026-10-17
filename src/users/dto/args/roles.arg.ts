import { ArgsType, Field } from '@nestjs/graphql';
import { IsArray } from 'class-validator';

import { ValidRoles } from './../../../auth/enums/valid-roles.enum.js';

@ArgsType()
export class ValidRolesArgs {
  @IsArray()
  @Field(() => [ValidRoles], { nullable: true })
  roles: ValidRoles[] = [];
}
