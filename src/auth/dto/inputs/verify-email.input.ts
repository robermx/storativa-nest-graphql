import { IsNotEmpty, IsString } from 'class-validator';

export class VerifyEmailInput {
  @IsString()
  @IsNotEmpty()
  token!: string;
}