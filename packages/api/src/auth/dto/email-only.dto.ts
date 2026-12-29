import { Transform } from "class-transformer";
import { IsEmail } from "class-validator";

const normalizeEmail = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim().toLowerCase() : value;

export class EmailOnlyDto {
  @Transform(normalizeEmail)
  @IsEmail({}, { message: "INVALID_EMAIL" })
  email!: string;
}
