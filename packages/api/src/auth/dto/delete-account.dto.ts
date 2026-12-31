import { IsOptional, IsString, Matches, MaxLength } from "class-validator";

export class DeleteAccountCodeDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  currentPassword?: string;
}

export class DeleteAccountDto extends DeleteAccountCodeDto {
  @IsString({ message: "CODE_INVALID" })
  @Matches(/^\d{6}$/, { message: "CODE_INVALID" })
  code!: string;
}
