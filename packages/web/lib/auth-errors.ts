import type { Dictionary } from "./i18n";

export const AUTH_ERROR_KEY_BY_CODE: Record<string, keyof Dictionary["auth"]> = {
  INVALID_CREDENTIALS: "errorInvalidCredentials",
  TOO_MANY_ATTEMPTS: "errorTooManyAttempts",
  EMAIL_TAKEN: "errorEmailTaken",
  WEAK_PASSWORD: "errorWeakPassword",
  PASSWORD_TOO_LONG: "errorPasswordTooLong",
  INVALID_EMAIL: "errorInvalidEmail",
  NAME_TOO_LONG: "errorNameTooLong",
  CODE_INVALID: "errorCodeInvalid",
  CODE_EXPIRED: "errorCodeExpired",
  CODE_TOO_FREQUENT: "errorCodeTooFrequent",
  CODE_RATE_LIMITED: "errorCodeRateLimited",
  CODE_TOO_MANY_ATTEMPTS: "errorCodeTooFrequent",
  CODE_SEND_FAILED: "errorCodeSendFailed",
  github_config: "errorGithubConfig",
  github_denied: "errorGithubDenied",
  github_state: "errorGithubState",
  github_email: "errorGithubEmail",
  github_linked: "errorGithubLinked",
  github_link_required: "errorGithubLinkRequired",
  github_failed: "errorGithubFailed",
};

export function translateAuthError(
  code: string | null | undefined,
  auth: Dictionary["auth"],
): string | null {
  if (!code) return null;
  const key = AUTH_ERROR_KEY_BY_CODE[code];
  return key ? auth[key] : auth.errorGeneric;
}
