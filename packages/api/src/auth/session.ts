import type { JwtService } from "@nestjs/jwt";
import type { Request } from "express";
import { SESSION_COOKIE } from "./auth.constants";

interface SessionPayload {
  sub?: string;
}

/** Reads the session cookie without throwing, for endpoints that work for guests too. */
export async function readSessionUserId(
  request: Request,
  jwt: JwtService,
): Promise<string | null> {
  const token = request.cookies?.[SESSION_COOKIE] as string | undefined;
  if (!token) return null;

  try {
    const payload = await jwt.verifyAsync<SessionPayload>(token);
    return payload.sub || null;
  } catch {
    return null;
  }
}
