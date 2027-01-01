import { BadRequestException } from "@nestjs/common";
import { validatePackageContent } from "./schema";
export { slug, ratingSchema, draftSchema } from "./schema";

export function validateContent(...args: Parameters<typeof validatePackageContent>) {
  try {
    return validatePackageContent(...args);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("INVALID_CONTENT"))
      throw new BadRequestException(error.message);
    throw error;
  }
}
