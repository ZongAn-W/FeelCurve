import { BadRequestException } from "@nestjs/common";
import { z } from "zod";
import { COVER_KEYS, LICENSE_REFS } from "./types";

export const RESERVED_HANDLES = new Set([
  "admin",
  "administrator",
  "official",
  "support",
  "feelcurve",
  "api",
  "auth",
  "login",
  "register",
  "logout",
  "me",
  "account",
  "settings",
  "help",
  "root",
  "system",
  "about",
  "terms",
  "privacy",
  "p",
  "c",
  "s",
  "u",
  "w",
  "mcp",
]);

export function normalizeHandle(value: string): string {
  return value.trim().replace(/^@+/, "").toLowerCase();
}

export function isValidHandle(value: string): boolean {
  return /^[a-z][a-z0-9_]{2,23}$/.test(value);
}

const optionalHttps = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? null : value,
  z
    .union([
      z.null(),
      z
        .string()
        .trim()
        .max(300)
        .url()
        .refine((value) => value.startsWith("https://"), "HTTPS_REQUIRED"),
    ])
    .optional(),
);

export const profileSchema = z
  .object({
    handle: z.string().trim().min(1).max(40).optional(),
    displayName: z
      .union([z.string().trim().max(40), z.null()])
      .optional(),
    bio: z.string().trim().max(240).optional(),
    coverKey: z.enum(COVER_KEYS).optional(),
    githubUrl: optionalHttps,
    websiteUrl: optionalHttps,
    useAccountAvatar: z.boolean().optional(),
    expectedRevision: z.number().int().positive().optional(),
  })
  .strict();

export const publishSchema = z
  .object({
    versionId: z.string().min(1).max(96).optional(),
    expectedRevision: z.number().int().positive(),
    licenseRef: z.enum(LICENSE_REFS),
    changeNote: z.string().trim().max(240).optional(),
    confirm: z.literal(true),
  })
  .strict();

export const withdrawSchema = z
  .object({
    expectedRevision: z.number().int().positive(),
  })
  .strict();

export const shareSchema = z
  .object({
    versionId: z.string().min(1).max(96).optional(),
    expiresInDays: z.union([z.literal(1), z.literal(7), z.literal(30)]).default(7),
    entryKeys: z.array(z.string().min(1).max(96)).max(100).optional(),
  })
  .strict();

export const rotateShareSchema = z
  .object({
    expiresInDays: z.union([z.literal(1), z.literal(7), z.literal(30)]).optional(),
  })
  .strict();

export const resolveShareSchema = z
  .object({
    token: z.string().min(20).max(160),
  })
  .strict();

export const copyPublicSchema = z
  .object({
    title: z.string().trim().min(1).max(60).optional(),
  })
  .strict();

export const reportSchema = z
  .object({
    category: z.enum(["copyright", "impersonation", "spam", "illegal", "broken"]),
    details: z.string().trim().max(2000).default(""),
    versionId: z.string().min(1).max(96).optional(),
  })
  .strict();

export const moderateSchema = z
  .object({
    action: z.enum(["hide", "restore", "dismiss"]),
    reason: z.string().trim().min(1).max(500),
    freezeDerivatives: z.boolean().optional(),
    reportId: z.string().min(1).max(96).optional(),
  })
  .strict();

export const appealSchema = z
  .object({
    message: z.string().trim().min(10).max(2000),
  })
  .strict();

export const resolveAppealSchema = z
  .object({
    action: z.enum(["accept", "reject"]),
    note: z.string().trim().min(1).max(500),
  })
  .strict();

export function parseCommunity<T>(schema: z.ZodType<T>, raw: unknown): T {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw new BadRequestException({
      statusCode: 400,
      message: "INVALID_INPUT",
      issues: parsed.error.issues.slice(0, 12).map((issue) => ({
        path: issue.path.join("."),
        code: issue.code,
        message: issue.message,
      })),
    });
  }
  return parsed.data;
}
