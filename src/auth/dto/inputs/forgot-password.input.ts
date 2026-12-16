import { IsEmail, IsNotEmpty } from 'class-validator';

export class ForgotPasswordInput {
  @IsEmail()
  @IsNotEmpty()
  email!: string;
}