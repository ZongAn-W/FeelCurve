import type { JwtService } from "@nestjs/jwt";
import type { PrismaService } from "../prisma/prisma.service";
import type { Request } from "express";
import { SESSION_COOKIE } from "./auth.constants";

export interface SessionPayload {
  sub?: string;
  sv?: number;
}

export interface VerifiedSession {
  userId: string;
  user: { id: string; isAdmin: boolean; sessionVersion: number };
}

/** Verifies the cookie signature only. Used where a DB lookup is not needed. */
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

/** Verifies signature, user existence, and session version against the current database row. */
export async function readVerifiedSession(
  request: Request,
  jwt: JwtService,
  prisma: PrismaService,
): Promise<VerifiedSession | null> {
  const token = request.cookies?.[SESSION_COOKIE] as string | undefined;
  if (!token) return null;
  let payload: SessionPayload;
  try {
    payload = await jwt.verifyAsync<SessionPayload>(token);
  } catch {
    return null;
  }
  if (!payload.sub) return null;
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, isAdmin: true, sessionVersion: true },
  });
  if (!user) return null;
  // Tokens issued before sessionVersion existed carry no sv and count as version 0.
  const version = Number.isInteger(payload.sv) ? (payload.sv as number) : 0;
  if (version !== (user.sessionVersion ?? 0)) return null;
  return { userId: user.id, user };
}
