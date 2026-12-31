import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  Optional,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import type { User } from "@prisma/client";
import bcrypt from "bcryptjs";
import type { Request } from "express";
import { PrismaService } from "../prisma/prisma.service";
import { GrowthService } from "../analytics/growth.service";
import type { PublicUser, SessionResult } from "./auth.types";
import type { LoginDto } from "./dto/login.dto";
import type { RegisterDto } from "./dto/register.dto";
import { EmailCodeService } from "./email-code.service";
import { MailService } from "./mail.service";
import { readVerifiedSession } from "./session";

const BCRYPT_ROUNDS = 12;
const MAX_AVATAR_BYTES = 64 * 1024;
const EMAIL_CHANGE_COOLDOWN_MS = 60 * 1000;
const AVATAR_DATA_URL = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/;
// 固定假哈希：邮箱不存在时也执行一次 compare，避免通过响应时间枚举账号。
const DUMMY_PASSWORD_HASH =
  "$2b$12$7DGv418nE.Yj8DhUMsaaue7qKXHebnMht9vBaGWiIpCFD.DgiVDKC";

interface GithubTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface GithubUserResponse {
  id: number;
  login: string;
  name: string | null;
  avatar_url: string | null;
}

interface GithubEmail {
  email: string;
  primary: boolean;
  verified: boolean;
}

interface GithubProfile {
  id: string;
  login: string;
  name: string | null;
  avatarUrl: string | null;
  email: string | null;
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: unknown }).code === "P2002"
  );
}

function isCustomAvatar(avatarUrl: string | null): boolean {
  return typeof avatarUrl === "string" && avatarUrl.startsWith("data:image/");
}

function avatarMatchesMime(mime: string, bytes: Buffer): boolean {
  if (mime === "png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (mime === "jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  return (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  );
}

function normalizeAvatar(image: string): string {
  const match = AVATAR_DATA_URL.exec(image);
  if (!match) throw new BadRequestException("AVATAR_INVALID");
  const mime = match[1];
  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length === 0) throw new BadRequestException("AVATAR_INVALID");
  if (bytes.length > MAX_AVATAR_BYTES) {
    throw new BadRequestException("AVATAR_TOO_LARGE");
  }
  if (!avatarMatchesMime(mime, bytes)) {
    throw new BadRequestException("AVATAR_INVALID");
  }
  return `data:image/${mime};base64,${bytes.toString("base64")}`;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly emailChangeCooldown = new Map<string, number>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly emailCodes: EmailCodeService,
    private readonly mail: MailService,
    @Optional() private readonly growth?: GrowthService,
  ) {}

  async sendRegisterCode(emailInput: string): Promise<void> {
    const email = emailInput.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException("EMAIL_TAKEN");
    }
    await this.emailCodes.send(email, "register");
  }

  async sendPasswordResetCode(emailInput: string): Promise<void> {
    const email = emailInput.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return;
    await this.emailCodes.send(email, "reset");
  }

  async register(dto: RegisterDto): Promise<SessionResult> {
    const email = dto.email.trim().toLowerCase();
    try {
      const existing = await this.prisma.user.findUnique({ where: { email } });
      if (existing) {
        throw new ConflictException("EMAIL_TAKEN");
      }
      await this.emailCodes.verify(email, "register", dto.code);

      const password = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
      let user: User;
      try {
        // Public registration never accepts role fields.
        user = await this.prisma.user.create({
          data: {
            email,
            password,
            name: dto.name?.trim() || null,
            isAdmin: false,
          },
        });
      } catch (error) {
        if (isUniqueConstraintError(error)) {
          throw new ConflictException("EMAIL_TAKEN");
        }
        throw error;
      }
      const session = await this.issueSession(user);
      await this.growth?.recordAccountEvent({
        userId: user.id, action: "register", method: "email", success: true,
        visitorId: dto.visitorId, sessionId: dto.sessionId, locale: dto.locale,
      });
      return session;
    } catch (error) {
      await this.growth?.recordAccountEvent({
        action: "register", method: "email", success: false,
        failureReason: error instanceof Error ? error.message : "unknown",
        visitorId: dto.visitorId, sessionId: dto.sessionId, locale: dto.locale,
      });
      throw error;
    }
  }

  async resetPassword(
    emailInput: string,
    code: string,
    newPassword: string,
  ): Promise<void> {
    const email = emailInput.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new BadRequestException("CODE_INVALID");

    await this.emailCodes.verify(email, "reset", code);
    const password = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    // Resetting a password signs out every device that held an older cookie.
    await this.prisma.user.update({
      where: { id: user.id },
      data: { password, sessionVersion: { increment: 1 } },
    });
  }

  async login(dto: LoginDto): Promise<SessionResult> {
    try {
      const email = dto.email.trim().toLowerCase();
      const user = await this.prisma.user.findUnique({ where: { email } });
      const passwordMatches = await bcrypt.compare(
        dto.password,
        user?.password ?? DUMMY_PASSWORD_HASH,
      );

      if (!user?.password || !passwordMatches) {
        throw new UnauthorizedException("INVALID_CREDENTIALS");
      }

      const signedIn = await this.prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });
      const session = await this.issueSession(signedIn);
      await this.growth?.recordAccountEvent({
        userId: user.id, action: "login", method: "email", success: true,
        visitorId: dto.visitorId, sessionId: dto.sessionId, locale: dto.locale,
      });
      return session;
    } catch (error) {
      await this.growth?.recordAccountEvent({
        action: "login", method: "email", success: false,
        failureReason: error instanceof Error ? error.message : "unknown",
        visitorId: dto.visitorId, sessionId: dto.sessionId, locale: dto.locale,
      });
      throw error;
    }
  }

  async me(userId: string): Promise<PublicUser> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException("UNAUTHENTICATED");
    }
    return this.toPublicUser(user);
  }

  async loginWithGithub(
    code: string,
    tracking?: { visitorId?: string; sessionId?: string; locale?: string },
  ): Promise<SessionResult> {
    const profile = await this.fetchGithubProfile(code);
    if (!profile.email) {
      throw new BadRequestException("GITHUB_EMAIL_UNAVAILABLE");
    }

    let user = await this.prisma.user.findUnique({
      where: { githubId: profile.id },
    });

    if (user) {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          name: user.name ?? profile.name,
          ...(isCustomAvatar(user.avatarUrl) ? {} : { avatarUrl: profile.avatarUrl }),
        },
      });
      const session = await this.issueSession(user);
      await this.growth?.recordAccountEvent({
        userId: user.id, action: "login", method: "github", success: true,
        visitorId: tracking?.visitorId, sessionId: tracking?.sessionId, locale: tracking?.locale,
      });
      return session;
    }

    const byEmail = await this.prisma.user.findUnique({
      where: { email: profile.email },
    });

    if (byEmail) {
      // 本地注册不验证邮箱归属，不能凭 GitHub 返回的同名邮箱接管已有账号。
      // 已有账号必须先登录，再在账号设置中主动关联 GitHub。
      if (byEmail.githubId) {
        throw new ConflictException("GITHUB_ALREADY_LINKED");
      }
      throw new ConflictException("GITHUB_LINK_REQUIRED");
    }

    let created = false;
    try {
      user = await this.prisma.user.create({
        data: {
          email: profile.email,
          githubId: profile.id,
          name: profile.name,
          avatarUrl: profile.avatarUrl,
        },
      });
      created = true;
    } catch (error) {
      if (!isUniqueConstraintError(error)) {
        throw error;
      }
      // 并发注册时另一请求可能已经创建；以 githubId 为准重新取一次。
      user = await this.prisma.user.findUnique({
        where: { githubId: profile.id },
      });
      if (!user) {
        const existingEmail = await this.prisma.user.findUnique({
          where: { email: profile.email },
        });
        if (existingEmail) {
          throw new ConflictException(
            existingEmail.githubId
              ? "GITHUB_ALREADY_LINKED"
              : "GITHUB_LINK_REQUIRED",
          );
        }
        throw new ConflictException("GITHUB_LINK_FAILED");
      }
    }

    const session = await this.issueSession(user);
    await this.growth?.recordAccountEvent({
      userId: user.id, action: created ? "register" : "login", method: "github", success: true,
      visitorId: tracking?.visitorId, sessionId: tracking?.sessionId, locale: tracking?.locale,
    });
    return session;
  }

  async linkGithub(userId: string, code: string): Promise<PublicUser> {
    const profile = await this.fetchGithubProfile(code, false);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException("UNAUTHENTICATED");

    if (user.githubId) {
      if (user.githubId === profile.id) return this.toPublicUser(user);
      throw new ConflictException("GITHUB_ALREADY_LINKED");
    }

    const linked = await this.prisma.user.findUnique({
      where: { githubId: profile.id },
    });
    if (linked && linked.id !== user.id) {
      throw new ConflictException("GITHUB_ALREADY_LINKED");
    }

    try {
      const updated = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          githubId: profile.id,
          name: user.name ?? profile.name,
          ...(isCustomAvatar(user.avatarUrl) ? {} : { avatarUrl: profile.avatarUrl }),
        },
      });
      return this.toPublicUser(updated);
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictException("GITHUB_ALREADY_LINKED");
      }
      throw error;
    }
  }

  async sessionUserId(request: Request): Promise<string | null> {
    const session = await readVerifiedSession(request, this.jwt, this.prisma);
    return session?.userId ?? null;
  }

  async changePassword(
    userId: string,
    currentPassword: string | undefined,
    newPassword: string,
  ): Promise<SessionResult> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException("UNAUTHENTICATED");

    await this.assertPassword(user, currentPassword);

    const password = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    // Incrementing sessionVersion invalidates every older cookie immediately.
    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: { password, sessionVersion: { increment: 1 } },
    });
    return this.issueSession(updated);
  }

  async updateProfile(
    userId: string,
    input: { name?: string | null },
  ): Promise<PublicUser> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException("UNAUTHENTICATED");
    if (input.name === undefined) return this.toPublicUser(user);
    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: { name: input.name?.trim() || null },
    });
    return this.toPublicUser(updated);
  }

  async setAvatar(userId: string, image: string): Promise<PublicUser> {
    const avatarUrl = normalizeAvatar(image);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException("UNAUTHENTICATED");
    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: { avatarUrl },
    });
    return this.toPublicUser(updated);
  }

  async removeAvatar(userId: string): Promise<PublicUser> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException("UNAUTHENTICATED");
    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: { avatarUrl: null },
    });
    return this.toPublicUser(updated);
  }

  async logoutOtherSessions(userId: string): Promise<SessionResult> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException("UNAUTHENTICATED");
    // The caller gets a fresh cookie; every older cookie (including other devices) stops working.
    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: { sessionVersion: { increment: 1 } },
    });
    return this.issueSession(updated);
  }

  async sendChangeEmailCode(
    userId: string,
    newEmailInput: string,
    currentPassword?: string,
  ): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException("UNAUTHENTICATED");
    await this.assertPassword(user, currentPassword);

    const email = newEmailInput.trim().toLowerCase();
    if (email === user.email) {
      throw new BadRequestException("EMAIL_UNCHANGED");
    }
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException("EMAIL_TAKEN");

    const now = Date.now();
    const last = this.emailChangeCooldown.get(user.id) ?? 0;
    if (now - last < EMAIL_CHANGE_COOLDOWN_MS) {
      throw new HttpException("CODE_TOO_FREQUENT", HttpStatus.TOO_MANY_REQUESTS);
    }
    this.emailChangeCooldown.set(user.id, now);
    if (this.emailChangeCooldown.size > 10_000) {
      for (const [key, time] of this.emailChangeCooldown) {
        if (now - time >= EMAIL_CHANGE_COOLDOWN_MS) this.emailChangeCooldown.delete(key);
      }
    }
    try {
      await this.emailCodes.send(email, "change_email");
    } catch (error) {
      if (this.emailChangeCooldown.get(user.id) === now) {
        this.emailChangeCooldown.delete(user.id);
      }
      throw error;
    }
  }

  async changeEmail(
    userId: string,
    newEmailInput: string,
    code: string,
    currentPassword?: string,
  ): Promise<SessionResult> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException("UNAUTHENTICATED");
    await this.assertPassword(user, currentPassword);

    const email = newEmailInput.trim().toLowerCase();
    if (email === user.email) {
      throw new BadRequestException("EMAIL_UNCHANGED");
    }
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException("EMAIL_TAKEN");

    await this.emailCodes.verify(email, "change_email", code);
    let updated: User;
    try {
      updated = await this.prisma.user.update({
        where: { id: user.id },
        data: { email, sessionVersion: { increment: 1 } },
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictException("EMAIL_TAKEN");
      }
      throw error;
    }

    try {
      await this.mail.sendEmailChangedNotice(user.email, email);
    } catch (error) {
      this.logger.warn(
        `Email change notice failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    return this.issueSession(updated);
  }

  async sendDeleteAccountCode(
    userId: string,
    currentPassword?: string,
  ): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException("UNAUTHENTICATED");
    await this.assertPassword(user, currentPassword);
    await this.emailCodes.send(user.email, "delete_account");
  }

  async deleteAccount(
    userId: string,
    code: string,
    currentPassword?: string,
  ): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException("UNAUTHENTICATED");
    await this.assertPassword(user, currentPassword);
    await this.emailCodes.verify(user.email, "delete_account", code);
    await this.removeAccount(user);
  }

  private async assertPassword(
    user: User,
    currentPassword: string | undefined,
  ): Promise<void> {
    if (!user.password) return;
    if (!currentPassword) {
      throw new BadRequestException("CURRENT_PASSWORD_REQUIRED");
    }
    const matches = await bcrypt.compare(currentPassword, user.password);
    if (!matches) throw new UnauthorizedException("INVALID_CURRENT_PASSWORD");
  }

  private async removeAccount(user: User): Promise<void> {
    const userMarker = this.growth?.userMarker(user.id) ?? null;
    await this.prisma.$transaction(
      async (tx) => {
        await tx.effect.updateMany({
          where: { authorId: user.id },
          data: { authorId: null },
        });
        await tx.effectFavorite.deleteMany({ where: { userId: user.id } });
        await tx.effectLike.deleteMany({ where: { userId: user.id } });
        if (userMarker) {
          await tx.userAttribution.deleteMany({ where: { userMarker } });
          await tx.accountEvent.deleteMany({ where: { userMarker } });
          await tx.usageEvent.updateMany({
            where: { userMarker },
            data: { userMarker: null },
          });
          await tx.pageViewEvent.updateMany({
            where: { userMarker },
            data: { userMarker: null },
          });
          await tx.growthEvent.updateMany({
            where: { userMarker },
            data: { userMarker: null },
          });
          await tx.visitSession.updateMany({
            where: { userMarker },
            data: { userMarker: null },
          });
        }
        await tx.emailCode.deleteMany({ where: { email: user.email } });
        await tx.user.delete({ where: { id: user.id } });
      },
      { timeout: 15_000 },
    );
  }

  async issueSession(user: User): Promise<SessionResult> {
    const token = await this.jwt.signAsync({ sub: user.id, sv: user.sessionVersion ?? 0 });
    return { token, user: this.toPublicUser(user) };
  }

  private toPublicUser(user: User): PublicUser {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      hasPassword: Boolean(user.password),
      github: Boolean(user.githubId),
      isAdmin: Boolean(user.isAdmin),
    };
  }

  private getGithubCredentials(): { clientId: string; clientSecret: string } {
    const clientId = this.config.get<string>("GITHUB_CLIENT_ID");
    const clientSecret = this.config.get<string>("GITHUB_CLIENT_SECRET");
    if (!clientId || !clientSecret) {
      throw new BadRequestException("GITHUB_NOT_CONFIGURED");
    }
    return { clientId, clientSecret };
  }

  private async fetchGithubProfile(
    code: string,
    requireEmail = true,
  ): Promise<GithubProfile> {
    const { clientId, clientSecret } = this.getGithubCredentials();

    const tokenResponse = await fetch(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "FeelCurve",
        },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          code,
        }),
      },
    );

    if (!tokenResponse.ok) {
      throw new BadRequestException("GITHUB_TOKEN_EXCHANGE_FAILED");
    }

    const tokenData = (await tokenResponse.json()) as GithubTokenResponse;
    if (!tokenData.access_token) {
      throw new BadRequestException(
        tokenData.error ?? "GITHUB_TOKEN_EXCHANGE_FAILED",
      );
    }

    const headers = {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${tokenData.access_token}`,
      "User-Agent": "FeelCurve",
      "X-GitHub-Api-Version": "2022-11-28",
    };

    const userResponse = await fetch("https://api.github.com/user", {
      headers,
    });
    if (!userResponse.ok) {
      throw new BadRequestException("GITHUB_USER_FETCH_FAILED");
    }
    const githubUser = (await userResponse.json()) as GithubUserResponse;

    let email: string | null = null;
    if (requireEmail) {
      try {
        const emailsResponse = await fetch(
          "https://api.github.com/user/emails",
          { headers },
        );
        if (emailsResponse.ok) {
          const emails = (await emailsResponse.json()) as GithubEmail[];
          if (Array.isArray(emails)) {
            const verified = emails.filter((item) => item.verified);
            email =
              verified.find((item) => item.primary)?.email ??
              verified[0]?.email ??
              null;
          }
        }
      } catch (error) {
        this.logger.warn(
          `GitHub email lookup failed: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }

    // 只接受 GitHub 验证过的邮箱，避免用未验证地址关联本地账号。

    return {
      id: String(githubUser.id),
      login: githubUser.login,
      name: githubUser.name ?? githubUser.login,
      avatarUrl: githubUser.avatar_url,
      email: email ? email.trim().toLowerCase() : null,
    };
  }
}
