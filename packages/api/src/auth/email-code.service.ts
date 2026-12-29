import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";
import { MailService, type EmailCodePurpose } from "./mail.service";

const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const SEND_WINDOW_MS = 60 * 60 * 1000;
const MAX_SENDS_PER_WINDOW = 5;
const MAX_ATTEMPTS = 5;

@Injectable()
export class EmailCodeService {
  private readonly pendingSends = new Set<string>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly mail: MailService,
  ) {}

  async send(email: string, purpose: EmailCodePurpose): Promise<void> {
    const pendingKey = `${purpose}:${email}`;
    if (this.pendingSends.has(pendingKey)) {
      throw new HttpException("CODE_TOO_FREQUENT", HttpStatus.TOO_MANY_REQUESTS);
    }
    this.pendingSends.add(pendingKey);
    try {
      await this.sendNow(email, purpose);
    } finally {
      this.pendingSends.delete(pendingKey);
    }
  }

  private async sendNow(
    email: string,
    purpose: EmailCodePurpose,
  ): Promise<void> {
    const now = new Date();
    const where = { email_purpose: { email, purpose } };
    const existing = await this.prisma.emailCode.findUnique({ where });
    let sends = 1;
    let windowStartedAt = now;

    if (existing) {
      if (now.getTime() - existing.sentAt.getTime() < RESEND_COOLDOWN_MS) {
        throw new HttpException(
          "CODE_TOO_FREQUENT",
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
      if (
        now.getTime() - existing.windowStartedAt.getTime() <
        SEND_WINDOW_MS
      ) {
        if (existing.sends >= MAX_SENDS_PER_WINDOW) {
          throw new HttpException(
            "CODE_RATE_LIMITED",
            HttpStatus.TOO_MANY_REQUESTS,
          );
        }
        sends = existing.sends + 1;
        windowStartedAt = existing.windowStartedAt;
      }
    }

    const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
    await this.mail.sendVerificationCode(email, code, purpose);

    const codeHash = this.hash(email, purpose, code);
    const expiresAt = new Date(now.getTime() + CODE_TTL_MS);
    await this.prisma.emailCode.upsert({
      where,
      create: {
        email,
        purpose,
        codeHash,
        expiresAt,
        attempts: 0,
        sends,
        windowStartedAt,
        sentAt: now,
      },
      update: {
        codeHash,
        expiresAt,
        attempts: 0,
        sends,
        windowStartedAt,
        sentAt: now,
      },
    });
  }

  async verify(
    email: string,
    purpose: EmailCodePurpose,
    code: string,
  ): Promise<void> {
    const where = { email_purpose: { email, purpose } };
    const record = await this.prisma.emailCode.findUnique({ where });
    if (!record) throw new BadRequestException("CODE_INVALID");

    if (record.expiresAt.getTime() <= Date.now()) {
      await this.prisma.emailCode.deleteMany({ where: { email, purpose } });
      throw new BadRequestException("CODE_EXPIRED");
    }
    if (record.attempts >= MAX_ATTEMPTS) {
      throw new HttpException(
        "CODE_TOO_MANY_ATTEMPTS",
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const expected = Buffer.from(record.codeHash, "hex");
    const candidate = Buffer.from(this.hash(email, purpose, code), "hex");
    const matches =
      expected.length === candidate.length &&
      timingSafeEqual(expected, candidate);
    if (!matches) {
      const attempts = record.attempts + 1;
      await this.prisma.emailCode.update({
        where,
        data: { attempts },
      });
      if (attempts >= MAX_ATTEMPTS) {
        throw new HttpException(
          "CODE_TOO_MANY_ATTEMPTS",
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
      throw new BadRequestException("CODE_INVALID");
    }

    try {
      await this.prisma.emailCode.delete({ where });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        (error as { code?: unknown }).code === "P2025"
      ) {
        throw new BadRequestException("CODE_INVALID");
      }
      throw error;
    }
  }

  private hash(
    email: string,
    purpose: EmailCodePurpose,
    code: string,
  ): string {
    const secret =
      this.config.get<string>("EMAIL_CODE_SECRET") ??
      this.config.get<string>("JWT_SECRET");
    if (!secret) {
      throw new Error("EMAIL_CODE_SECRET or JWT_SECRET must be set");
    }
    return createHmac("sha256", secret)
      .update(`${purpose}:${email}:${code}`)
      .digest("hex");
  }
}
