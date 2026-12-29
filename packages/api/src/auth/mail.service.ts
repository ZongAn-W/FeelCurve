import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createHmac, randomUUID } from "node:crypto";

export type EmailCodePurpose = "register" | "reset";

function percentEncode(value: string): string {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly config: ConfigService) {}

  async sendVerificationCode(
    email: string,
    code: string,
    purpose: EmailCodePurpose,
  ): Promise<void> {
    const fallback = process.env.NODE_ENV === "production" ? "aliyun" : "log";
    const provider = (this.config.get<string>("MAIL_PROVIDER") ?? fallback)
      .trim()
      .toLowerCase();

    if (provider === "log") {
      this.logger.log(`[mail:log] ${purpose} code for ${email}: ${code}`);
      return;
    }
    if (provider !== "aliyun") {
      this.logger.error(`Unsupported MAIL_PROVIDER: ${provider}`);
      throw new ServiceUnavailableException("CODE_SEND_FAILED");
    }

    await this.sendWithAliyun(email, code, purpose);
  }

  private async sendWithAliyun(
    email: string,
    code: string,
    purpose: EmailCodePurpose,
  ): Promise<void> {
    const accessKeyId = this.config
      .get<string>("ALIYUN_DM_ACCESS_KEY_ID")
      ?.trim();
    const accessKeySecret = this.config
      .get<string>("ALIYUN_DM_ACCESS_KEY_SECRET")
      ?.trim();
    const fromEmail = this.config.get<string>("MAIL_FROM_EMAIL")?.trim();
    if (!accessKeyId || !accessKeySecret || !fromEmail) {
      this.logger.error(
        "DirectMail is not configured: set ALIYUN_DM_ACCESS_KEY_ID, ALIYUN_DM_ACCESS_KEY_SECRET and MAIL_FROM_EMAIL",
      );
      throw new ServiceUnavailableException("CODE_SEND_FAILED");
    }

    const fromAlias = Array.from(
      this.config.get<string>("MAIL_FROM_NAME")?.trim() || "FeelCurve",
    )
      .slice(0, 14)
      .join("");
    const endpoint =
      this.config.get<string>("ALIYUN_DM_ENDPOINT")?.trim() ||
      "https://dm.aliyuncs.com/";
    const subject =
      purpose === "reset"
        ? "FeelCurve 重置密码验证码 / Reset your password"
        : "FeelCurve 注册验证码 / Verify your email";
    const params: Record<string, string> = {
      Action: "SingleSendMail",
      Version: "2015-11-23",
      Format: "JSON",
      AccessKeyId: accessKeyId,
      SignatureMethod: "HMAC-SHA1",
      SignatureVersion: "1.0",
      SignatureNonce: randomUUID(),
      Timestamp: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
      AccountName: fromEmail,
      AddressType: "1",
      ReplyToAddress: "false",
      ToAddress: email,
      Subject: subject,
      TextBody: this.verificationBody(code, purpose),
      FromAlias: fromAlias,
      ClickTrace: "0",
    };

    const canonicalizedQuery = Object.keys(params)
      .sort()
      .map((key) => `${percentEncode(key)}=${percentEncode(params[key])}`)
      .join("&");
    const stringToSign = `POST&${percentEncode("/")}&${percentEncode(canonicalizedQuery)}`;
    const signature = createHmac("sha1", `${accessKeySecret}&`)
      .update(stringToSign)
      .digest("base64");
    const signedQuery = `${canonicalizedQuery}&Signature=${percentEncode(signature)}`;

    let response: Awaited<ReturnType<typeof fetch>>;
    try {
      const url = new URL(endpoint);
      url.search = signedQuery;
      response = await fetch(url, {
        method: "POST",
        signal: AbortSignal.timeout(10_000),
      });
    } catch (error) {
      this.logger.error(
        `DirectMail request failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      throw new ServiceUnavailableException("CODE_SEND_FAILED");
    }

    let payload: { Code?: string; Message?: string } | null = null;
    try {
      payload = (await response.json()) as { Code?: string; Message?: string };
    } catch {
      payload = null;
    }

    if (!response.ok || payload?.Code) {
      this.logger.error(
        `DirectMail rejected the message: ${payload?.Code ?? response.status} ${payload?.Message ?? ""}`.trim(),
      );
      throw new ServiceUnavailableException("CODE_SEND_FAILED");
    }
  }

  private verificationBody(code: string, purpose: EmailCodePurpose): string {
    const intro =
      purpose === "reset"
        ? "你正在重置 FeelCurve 账号密码。"
        : "你正在注册 FeelCurve 账号。";
    const introEn =
      purpose === "reset"
        ? "You are resetting the password for your FeelCurve account."
        : "You are creating a FeelCurve account.";
    return [
      intro,
      "",
      `你的验证码是：${code}`,
      "验证码 10 分钟内有效。如果不是你本人操作，可以忽略这封邮件。",
      "",
      introEn,
      "",
      `Your verification code is: ${code}`,
      "It expires in 10 minutes. If you did not request this, you can ignore this email.",
    ].join("\n");
  }
}
