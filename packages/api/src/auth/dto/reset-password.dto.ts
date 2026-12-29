import { Transform } from "class-transformer";
import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator";

const normalizeEmail = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim().toLowerCase() : value;

export class ResetPasswordDto {
  @Transform(normalizeEmail)
  @IsEmail({}, { message: "INVALID_EMAIL" })
  email!: string;

  @IsString({ message: "CODE_INVALID" })
  @Matches(/^\d{6}$/, { message: "CODE_INVALID" })
  code!: string;

  @IsString()
  @MinLength(12, { message: "WEAK_PASSWORD" })
  @MaxLength(72, { message: "PASSWORD_TOO_LONG" })
  newPassword!: string;
}
