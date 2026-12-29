import { IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class PasswordDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  currentPassword?: string;

  @IsString()
  @MinLength(12, { message: "WEAK_PASSWORD" })
  @MaxLength(72, { message: "PASSWORD_TOO_LONG" })
  newPassword!: string;
}
