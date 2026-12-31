import { Transform } from "class-transformer";
import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from "class-validator";

const normalizeEmail = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim().toLowerCase() : value;

export class ChangeEmailCodeDto {
  @Transform(normalizeEmail)
  @IsEmail({}, { message: "INVALID_EMAIL" })
  email!: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  currentPassword?: string;
}

export class ChangeEmailDto extends ChangeEmailCodeDto {
  @IsString({ message: "CODE_INVALID" })
  @Matches(/^\d{6}$/, { message: "CODE_INVALID" })
  code!: string;
}
