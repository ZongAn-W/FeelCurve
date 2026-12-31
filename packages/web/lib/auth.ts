import { growthQueryString, growthTracking } from "./growth";

export type AuthUser = {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  hasPassword: boolean;
  github: boolean;
  isAdmin: boolean;
};

type AuthErrorBody = {
  message?: string | string[];
};

export const API_ORIGIN = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"
).replace(/\/+$/, "");

const AUTH_BASE = API_ORIGIN + "/api/auth";

export class AuthApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string) {
    super(code);
    this.name = "AuthApiError";
    this.status = status;
    this.code = code;
  }
}

export async function readError(response: Response): Promise<AuthApiError> {
  let code = "REQUEST_FAILED";
  try {
    const body = (await response.json()) as AuthErrorBody;
    if (Array.isArray(body.message)) {
      code = body.message[0] ?? code;
    } else if (typeof body.message === "string") {
      code = body.message;
    }
  } catch {
    // Keep the generic code when the response is not JSON.
  }
  return new AuthApiError(response.status, code);
}

async function requestUser(
  path: string,
  init: RequestInit,
): Promise<AuthUser> {
  const response = await fetch(AUTH_BASE + path, {
    ...init,
    credentials: "include",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw await readError(response);
  }

  const body = (await response.json()) as { user: AuthUser };
  return body.user;
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const response = await fetch(AUTH_BASE + "/me", {
    credentials: "include",
    cache: "no-store",
  });

  if (response.status === 401) return null;
  if (!response.ok) throw await readError(response);

  const body = (await response.json()) as { user: AuthUser };
  return body.user;
}

export async function loginUser(
  email: string,
  password: string,
): Promise<AuthUser> {
  const { visitorId, sessionId, locale } = growthTracking();
  return requestUser("/login", {
    method: "POST",
    body: JSON.stringify({ email, password, visitorId, sessionId, locale }),
  });
}

export async function registerUser(input: {
  email: string;
  password: string;
  name?: string;
  code: string;
}): Promise<AuthUser> {
  const { visitorId, sessionId, locale } = growthTracking();
  return requestUser("/register", {
    method: "POST",
    body: JSON.stringify({ ...input, visitorId, sessionId, locale }),
  });
}

async function postAuthAction(
  path: string,
  body: Record<string, string | undefined>,
): Promise<void> {
  const response = await fetch(AUTH_BASE + path, {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw await readError(response);
  }
}

export async function sendRegisterCode(email: string): Promise<void> {
  await postAuthAction("/register/code", { email });
}

export async function sendPasswordResetCode(email: string): Promise<void> {
  await postAuthAction("/password/forgot", { email });
}

export async function resetPassword(input: {
  email: string;
  code: string;
  newPassword: string;
}): Promise<void> {
  await postAuthAction("/password/reset", input);
}

export function isPlausibleEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function logoutUser(): Promise<void> {
  const response = await fetch(AUTH_BASE + "/logout", {
    method: "POST",
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw await readError(response);
  }
}

export function githubLoginUrl(nextPath: string): string {
  const next = nextPath.startsWith("/") ? nextPath : "/";
  return AUTH_BASE + "/github?next=" + encodeURIComponent(next) + "&" + growthQueryString();
}

export function githubLinkUrl(nextPath: string): string {
  const next = nextPath.startsWith("/") ? nextPath : "/account";
  return AUTH_BASE + "/github/link?next=" + encodeURIComponent(next);
}

export async function updatePassword(input: {
  currentPassword?: string;
  newPassword: string;
}): Promise<AuthUser> {
  return requestUser("/password", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateProfile(input: {
  name: string | null;
}): Promise<AuthUser> {
  return requestUser("/profile", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export async function updateAvatar(image: string): Promise<AuthUser> {
  return requestUser("/avatar", {
    method: "POST",
    body: JSON.stringify({ image }),
  });
}

export async function removeAvatar(): Promise<AuthUser> {
  return requestUser("/avatar", { method: "DELETE" });
}

export async function logoutOtherSessions(): Promise<AuthUser> {
  return requestUser("/logout-others", { method: "POST" });
}

export async function sendChangeEmailCode(input: {
  email: string;
  currentPassword?: string;
}): Promise<void> {
  await postAuthAction("/email/code", input);
}

export async function changeEmail(input: {
  email: string;
  code: string;
  currentPassword?: string;
}): Promise<AuthUser> {
  return requestUser("/email", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function sendDeleteAccountCode(
  currentPassword?: string,
): Promise<void> {
  await postAuthAction(
    "/delete/code",
    currentPassword ? { currentPassword } : {},
  );
}

export async function deleteAccount(input: {
  code: string;
  currentPassword?: string;
}): Promise<void> {
  const response = await fetch(AUTH_BASE + "/delete", {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(
      input.currentPassword
        ? { code: input.code, currentPassword: input.currentPassword }
        : { code: input.code },
    ),
  });

  if (!response.ok) {
    throw await readError(response);
  }
}
