import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Logger,
  Optional,
  Patch,
  Post,
  UnauthorizedException,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { CookieOptions, Request, Response } from "express";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { isUUID } from "class-validator";
import {
  OAUTH_STATE_COOKIE,
  OAUTH_STATE_COOKIE_PATH,
  OAUTH_STATE_MAX_AGE_MS,
  SESSION_COOKIE,
  SESSION_MAX_AGE_MS,
} from "./auth.constants";
import { AuthGuard } from "./auth.guard";
import { AuthService } from "./auth.service";
import { CurrentUserId } from "./current-user.decorator";
import { AvatarDto } from "./dto/avatar.dto";
import {
  ChangeEmailCodeDto,
  ChangeEmailDto,
} from "./dto/change-email.dto";
import {
  DeleteAccountCodeDto,
  DeleteAccountDto,
} from "./dto/delete-account.dto";
import { EmailOnlyDto } from "./dto/email-only.dto";
import { LoginDto } from "./dto/login.dto";
import { PasswordDto } from "./dto/password.dto";
import { RegisterDto } from "./dto/register.dto";
import { ResetPasswordDto } from "./dto/reset-password.dto";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { LoginThrottleService } from "./login-throttle";
import { GrowthService } from "../analytics/growth.service";

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return (
    leftBuffer.length === rightBuffer.length &&
    timingSafeEqual(leftBuffer, rightBuffer)
  );
}

function addressOf(request: Request): string {
  const peer = request.socket.remoteAddress ?? "unknown";
  const forwarded = request.get("x-real-ip");
  if (["::1", "127.0.0.1", "::ffff:127.0.0.1"].includes(peer) && forwarded && isIP(forwarded)) return forwarded;
  return peer;
}

type OAuthMode = "login" | "link";

function sanitizeNext(next: unknown, fallback = "/"): string {
  if (typeof next !== "string") return fallback;
  if (
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(next)
  ) {
    return fallback;
  }
  try {
    const parsed = new URL(next, "https://feelcurve.invalid");
    if (parsed.origin !== "https://feelcurve.invalid") return fallback;
    const path = parsed.pathname;
    if (
      path === "/api" ||
      path.startsWith("/api/") ||
      path.startsWith("/auth/") ||
      ["/login", "/register", "/forgot-password"].some(
        (loop) => path === loop || path.startsWith(`${loop}/`),
      )
    ) {
      return fallback;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

function readOAuthState(state: string | undefined): {
  mode: OAuthMode;
  next: string;
  visitorId?: string;
  sessionId?: string;
  locale?: string;
} {
  if (!state) return { mode: "login", next: "/" };
  try {
    const parsed = JSON.parse(
      Buffer.from(state, "base64url").toString("utf8"),
    ) as { next?: unknown; mode?: unknown; visitorId?: unknown; sessionId?: unknown; locale?: unknown };
    const mode: OAuthMode = parsed.mode === "link" ? "link" : "login";
    const tracking = trackingOf(parsed);
    return {
      mode,
      next: sanitizeNext(parsed.next, mode === "link" ? "/account" : "/"),
      ...tracking,
    };
  } catch {
    return { mode: "login", next: "/" };
  }
}

function trackingOf(source: { visitorId?: unknown; sessionId?: unknown; locale?: unknown }): {
  visitorId?: string;
  sessionId?: string;
  locale?: string;
} {
  const visitorId = typeof source.visitorId === "string" && isUUID(source.visitorId, "4")
    ? source.visitorId.toLowerCase()
    : undefined;
  const sessionId = typeof source.sessionId === "string" && isUUID(source.sessionId, "4")
    ? source.sessionId.toLowerCase()
    : undefined;
  const locale = source.locale === "zh" || source.locale === "en" ? source.locale : undefined;
  return { visitorId, sessionId, locale };
}

@Controller("auth")
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
    private readonly throttle: LoginThrottleService,
    @Optional() private readonly growth?: GrowthService,
  ) {}

  @Post("register")
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const session = await this.auth.register(dto);
    this.setSessionCookie(response, session.token);
    return { user: session.user };
  }

  @Post("register/code")
  @HttpCode(HttpStatus.OK)
  async registerCode(@Body() dto: EmailOnlyDto) {
    await this.auth.sendRegisterCode(dto.email);
    return { ok: true };
  }

  @Post("password/forgot")
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body() dto: EmailOnlyDto) {
    await this.auth.sendPasswordResetCode(dto.email);
    return { ok: true };
  }

  @Post("password/reset")
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() dto: ResetPasswordDto) {
    await this.auth.resetPassword(dto.email, dto.code, dto.newPassword);
    return { ok: true };
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const address = addressOf(request);
    const email = dto.email.trim().toLowerCase();
    const keys = [`ip:${address}`, `account:${address}:${email}`, `email:${email}`];
    const wait = this.throttle.retryAfterSeconds(keys);
    if (wait > 0) {
      response.setHeader("Retry-After", String(wait));
      await this.growth?.recordAccountEvent({
        action: "login", method: "email", success: false, failureReason: "too_many_attempts",
        visitorId: dto.visitorId, sessionId: dto.sessionId, locale: dto.locale,
      });
      throw new HttpException("TOO_MANY_ATTEMPTS", HttpStatus.TOO_MANY_REQUESTS);
    }
    let session;
    try {
      session = await this.auth.login(dto);
    } catch (error) {
      if (error instanceof UnauthorizedException) this.throttle.fail(keys);
      throw error;
    }
    this.throttle.reset(keys);
    this.setSessionCookie(response, session.token);
    return { user: session.user };
  }

  @Post("password")
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async password(
    @CurrentUserId() userId: string,
    @Body() dto: PasswordDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const session = await this.auth.changePassword(userId, dto.currentPassword, dto.newPassword);
    this.setSessionCookie(response, session.token);
    return { user: session.user };
  }

  @Patch("profile")
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async profile(
    @CurrentUserId() userId: string,
    @Body() dto: UpdateProfileDto,
  ) {
    return { user: await this.auth.updateProfile(userId, dto) };
  }

  @Post("avatar")
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async avatar(
    @CurrentUserId() userId: string,
    @Body() dto: AvatarDto,
  ) {
    return { user: await this.auth.setAvatar(userId, dto.image) };
  }

  @Delete("avatar")
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async removeAvatar(@CurrentUserId() userId: string) {
    return { user: await this.auth.removeAvatar(userId) };
  }

  @Post("logout-others")
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async logoutOthers(
    @CurrentUserId() userId: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    const session = await this.auth.logoutOtherSessions(userId);
    this.setSessionCookie(response, session.token);
    return { user: session.user };
  }

  @Post("email/code")
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async changeEmailCode(
    @CurrentUserId() userId: string,
    @Body() dto: ChangeEmailCodeDto,
  ) {
    await this.auth.sendChangeEmailCode(userId, dto.email, dto.currentPassword);
    return { ok: true };
  }

  @Post("email")
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async changeEmail(
    @CurrentUserId() userId: string,
    @Body() dto: ChangeEmailDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const session = await this.auth.changeEmail(
      userId,
      dto.email,
      dto.code,
      dto.currentPassword,
    );
    this.setSessionCookie(response, session.token);
    return { user: session.user };
  }

  @Post("delete/code")
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async deleteAccountCode(
    @CurrentUserId() userId: string,
    @Body() dto: DeleteAccountCodeDto,
  ) {
    await this.auth.sendDeleteAccountCode(userId, dto.currentPassword);
    return { ok: true };
  }

  @Post("delete")
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async deleteAccount(
    @CurrentUserId() userId: string,
    @Body() dto: DeleteAccountDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.auth.deleteAccount(userId, dto.code, dto.currentPassword);
    response.clearCookie(SESSION_COOKIE, this.sessionCookieOptions());
    return { ok: true };
  }

  @Post("logout")
  @HttpCode(HttpStatus.OK)
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const userId = await this.auth.sessionUserId(request);
    if (userId) {
      await this.growth?.recordAccountEvent({
        userId, action: "logout", method: "session", success: true,
      });
    }
    response.clearCookie(SESSION_COOKIE, this.sessionCookieOptions());
    return { ok: true };
  }

  @Get("me")
  @UseGuards(AuthGuard)
  async me(@CurrentUserId() userId: string) {
    return { user: await this.auth.me(userId) };
  }

  @Get("github")
  github(
    @Query("next") next: string | undefined,
    @Query("visitorId") visitorId: string | undefined,
    @Query("sessionId") sessionId: string | undefined,
    @Query("locale") locale: string | undefined,
    @Res() response: Response,
  ) {
    this.startGithubFlow(response, "login", next, trackingOf({ visitorId, sessionId, locale }));
  }

  @Get("github/link")
  @UseGuards(AuthGuard)
  async githubLink(
    @CurrentUserId() userId: string,
    @Query("next") next: string | undefined,
    @Res() response: Response,
  ) {
    const user = await this.auth.me(userId);
    if (user.github) {
      response.redirect(this.webUrl("/account?error=github_already_linked"));
      return;
    }
    this.startGithubFlow(response, "link", next);
  }

  private startGithubFlow(
    response: Response,
    mode: OAuthMode,
    next: string | undefined,
    tracking?: { visitorId?: string; sessionId?: string; locale?: string },
  ): void {
    const clientId = this.config.get<string>("GITHUB_CLIENT_ID");
    const clientSecret = this.config.get<string>("GITHUB_CLIENT_SECRET");

    if (!clientId || !clientSecret) {
      response.redirect(
        this.webUrl(
          mode === "link"
            ? "/account?error=github_config"
            : "/login?error=github_config",
        ),
      );
      return;
    }

    const state = Buffer.from(
      JSON.stringify({
        nonce: randomBytes(16).toString("hex"),
        next: sanitizeNext(next, mode === "link" ? "/account" : "/"),
        mode,
        ...tracking,
      }),
    ).toString("base64url");

    response.cookie(OAUTH_STATE_COOKIE, state, {
      ...this.sessionCookieOptions(),
      path: OAUTH_STATE_COOKIE_PATH,
      maxAge: OAUTH_STATE_MAX_AGE_MS,
    });

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: this.callbackUrl(),
      scope: mode === "link" ? "read:user" : "read:user user:email",
      state,
      allow_signup: "true",
    });

    response.redirect(
      `https://github.com/login/oauth/authorize?${params.toString()}`,
    );
  }

  @Get("github/callback")
  async githubCallback(
    @Req() request: Request,
    @Res() response: Response,
    @Query("code") code?: string,
    @Query("state") state?: string,
    @Query("error") error?: string,
  ) {
    const storedState = request.cookies?.[OAUTH_STATE_COOKIE] as
      | string
      | undefined;
    response.clearCookie(OAUTH_STATE_COOKIE, {
      path: OAUTH_STATE_COOKIE_PATH,
    });
    const stateInfo = readOAuthState(storedState ?? state);
    const mode = stateInfo.mode;
    const errorRedirect = (code: string): void => {
      response.redirect(
        this.webUrl(
          mode === "link"
            ? `/account?error=${code}`
            : `/login?error=${code}`,
        ),
      );
    };

    if (error) {
      errorRedirect("github_denied");
      return;
    }

    if (
      !code ||
      !state ||
      !storedState ||
      !safeEqual(state, storedState)
    ) {
      errorRedirect("github_state");
      return;
    }

    const { mode: verifiedMode, next } = readOAuthState(state);

    if (verifiedMode === "link") {
      const userId = await this.auth.sessionUserId(request);
      if (!userId) {
        response.redirect(
          this.webUrl("/login?error=github_state&next=%2Faccount"),
        );
        return;
      }

      try {
        await this.auth.linkGithub(userId, code);
        response.redirect(
          this.webUrlWithQuery(next, "status", "github_linked"),
        );
      } catch (caught) {
        this.logger.warn(
          `GitHub link failed: ${
            caught instanceof Error ? caught.message : String(caught)
          }`,
        );
        let errorCode = "github_failed";
        if (caught instanceof ConflictException) {
          errorCode =
            caught.message === "GITHUB_ALREADY_LINKED"
              ? "github_linked"
              : "github_failed";
        } else if (caught instanceof UnauthorizedException) {
          errorCode = "github_state";
        }
        response.redirect(this.webUrl(`/account?error=${errorCode}`));
      }
      return;
    }

    try {
      const session = await this.auth.loginWithGithub(code, stateInfo);
      this.setSessionCookie(response, session.token);
      response.redirect(this.webUrl(next));
    } catch (caught) {
      this.logger.warn(
        `GitHub login failed: ${
          caught instanceof Error ? caught.message : String(caught)
        }`,
      );

      let errorCode = "github_failed";
      if (
        caught instanceof BadRequestException &&
        caught.message === "GITHUB_EMAIL_UNAVAILABLE"
      ) {
        errorCode = "github_email";
      } else if (caught instanceof ConflictException) {
        errorCode =
          caught.message === "GITHUB_LINK_REQUIRED"
            ? "github_link_required"
            : "github_linked";
      }

      await this.growth?.recordAccountEvent({
        action: "login", method: "github", success: false, failureReason: errorCode,
        visitorId: stateInfo.visitorId, sessionId: stateInfo.sessionId, locale: stateInfo.locale,
      });

      response.redirect(this.webUrl(`/login?error=${errorCode}`));
    }
  }

  private setSessionCookie(response: Response, token: string): void {
    response.cookie(SESSION_COOKIE, token, {
      ...this.sessionCookieOptions(),
      maxAge: SESSION_MAX_AGE_MS,
    });
  }

  private sessionCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    };
  }

  private callbackUrl(): string {
    const explicit = this.config.get<string>("GITHUB_CALLBACK_URL");
    if (explicit) return explicit;

    const apiBase = (
      this.config.get<string>("API_PUBLIC_URL") ?? "http://localhost:3001"
    ).replace(/\/+$/, "");
    return `${apiBase}/api/auth/github/callback`;
  }

  private webUrl(path: string): string {
    const base = (
      this.config.get<string>("WEB_APP_URL") ?? "http://localhost:3000"
    ).replace(/\/+$/, "");
    return `${base}${path.startsWith("/") ? path : `/${path}`}`;
  }

  private webUrlWithQuery(path: string, key: string, value: string): string {
    const url = new URL(this.webUrl(path));
    url.searchParams.set(key, value);
    return url.toString();
  }
}
