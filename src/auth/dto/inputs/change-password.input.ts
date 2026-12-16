import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ChangePasswordInput {
  @IsString()
  @IsNotEmpty()
  currentPassword!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  newPassword!: string;
}