import { Injectable } from "@nestjs/common";

interface Entry { failures: number; windowStart: number; blockedUntil: number }

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ACCOUNT_FAILURES = 5;
const MAX_ADDRESS_FAILURES = 30;
const MAX_ENTRIES = 5000;

/** In-memory login failure limiter. One API process, bounded memory, no persisted identity. */
@Injectable()
export class LoginThrottleService {
  private readonly entries = new Map<string, Entry>();

  private get(key: string, now: number): Entry | undefined {
    const entry = this.entries.get(key);
    if (!entry) return undefined;
    if (entry.blockedUntil > now) return entry;
    if (now - entry.windowStart > WINDOW_MS) {
      this.entries.delete(key);
      return undefined;
    }
    return entry;
  }

  retryAfterSeconds(keys: string[]): number {
    const now = Date.now();
    let wait = 0;
    for (const key of keys) {
      const entry = this.get(key, now);
      if (entry && entry.blockedUntil > now) wait = Math.max(wait, entry.blockedUntil - now);
    }
    return Math.ceil(wait / 1000);
  }

  fail(keys: string[], accountKey: string): void {
    const now = Date.now();
    if (this.entries.size >= MAX_ENTRIES) {
      const oldest = this.entries.keys().next().value;
      if (oldest !== undefined) this.entries.delete(oldest);
    }
    for (const key of keys) {
      const current = this.get(key, now);
      const entry = current ?? { failures: 0, windowStart: now, blockedUntil: 0 };
      entry.failures += 1;
      const limit = key.startsWith("account:") ? MAX_ACCOUNT_FAILURES
        : key.startsWith("email:") ? MAX_ADDRESS_FAILURES / 2 + 5
        : MAX_ADDRESS_FAILURES;
      if (entry.failures >= limit) entry.blockedUntil = now + WINDOW_MS;
      this.entries.set(key, entry);
    }
  }

  reset(keys: string[]): void {
    for (const key of keys) this.entries.delete(key);
  }
}
