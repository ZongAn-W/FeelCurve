import { IsString, MaxLength } from "class-validator";

export class AvatarDto {
  @IsString({ message: "AVATAR_INVALID" })
  @MaxLength(100_000, { message: "AVATAR_TOO_LARGE" })
  image!: string;
}
