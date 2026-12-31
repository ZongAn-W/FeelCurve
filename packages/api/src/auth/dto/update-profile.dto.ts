import { Transform } from "class-transformer";
import { IsOptional, IsString, MaxLength, ValidateIf } from "class-validator";

const trimString = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim() : value;

export class UpdateProfileDto {
  @Transform(trimString)
  @ValidateIf((_object, value) => value !== null)
  @IsOptional()
  @IsString({ message: "NAME_TOO_LONG" })
  @MaxLength(50, { message: "NAME_TOO_LONG" })
  name?: string | null;
}
