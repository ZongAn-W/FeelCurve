import type { Dictionary } from "@/lib/i18n";

export type AccountFeedback = {
  kind: "success" | "error";
  code: string;
};

export function accountFeedbackText(
  code: string,
  account: Dictionary["account"],
  auth: Dictionary["auth"],
): string {
  switch (code) {
    case "PASSWORD_SET":
      return account.passwordSet;
    case "PASSWORD_CHANGED":
      return account.passwordChanged;
    case "CURRENT_PASSWORD_REQUIRED":
      return account.currentRequired;
    case "INVALID_CURRENT_PASSWORD":
      return account.currentInvalid;
    case "WEAK_PASSWORD":
      return account.passwordMin;
    case "PASSWORD_TOO_LONG":
      return account.passwordTooLong;
    case "PASSWORD_MISMATCH":
      return account.passwordMismatch;
    case "SESSION_EXPIRED":
      return account.sessionExpired;
    case "NAME_SAVED":
      return account.nameSaved;
    case "NAME_TOO_LONG":
      return account.nameTooLong;
    case "AVATAR_SAVED":
      return account.avatarSaved;
    case "AVATAR_REMOVED":
      return account.avatarRemoved;
    case "AVATAR_TOO_LARGE":
      return account.avatarTooLarge;
    case "AVATAR_INVALID_TYPE":
      return account.avatarInvalidType;
    case "AVATAR_INVALID":
      return account.avatarInvalid;
    case "SESSIONS_SIGNED_OUT":
      return account.othersSignedOut;
    case "EMAIL_CODE_SENT":
      return account.emailCodeSent;
    case "EMAIL_CHANGED":
      return account.emailChanged;
    case "EMAIL_UNCHANGED":
      return account.emailUnchanged;
    case "EMAIL_TAKEN":
      return account.emailTaken;
    case "INVALID_EMAIL":
      return account.emailInvalid;
    case "CODE_INVALID":
      return account.codeInvalid;
    case "CODE_EXPIRED":
      return account.codeExpired;
    case "CODE_TOO_FREQUENT":
      return account.codeTooFrequent;
    case "CODE_RATE_LIMITED":
      return account.codeRateLimited;
    case "CODE_TOO_MANY_ATTEMPTS":
      return account.codeTooManyAttempts;
    case "DELETE_CODE_SENT":
      return account.deleteCodeSent;
    case "DELETE_CONFIRM_REQUIRED":
      return account.deleteConfirmRequired;
    case "NETWORK":
      return auth.errorNetwork;
    default:
      return auth.errorGeneric;
  }
}
