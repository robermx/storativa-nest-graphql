import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ResetPasswordInput {
  @IsString()
  @IsNotEmpty()
  token!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password!: string;
}