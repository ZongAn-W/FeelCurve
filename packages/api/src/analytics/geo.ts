import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { isIP } from "node:net";
// The package exposes the Node loader through an export map that classic Node module resolution does not read.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { IP2Region } = require("ip2region/node") as {
  IP2Region: { open(options?: unknown): Promise<GeoReader> };
};

interface GeoReader {
  lookup(address: string): {
    country?: { code?: string; name?: string } | null;
    subdivisions?: { name?: string }[] | null;
    city?: { name?: string } | null;
  } | null;
}

export interface GeoInfo {
  country: string | null;
  region: string | null;
  city: string | null;
}

export const UNKNOWN_GEO: GeoInfo = { country: null, region: null, city: null };

function publicIPv4(ip: string): boolean {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  const [a, b, c] = parts;
  if (a === 0 || a === 10 || a === 127 || a >= 224) return false;
  if (a === 100 && b >= 64 && b <= 127) return false;
  if (a === 169 && b === 254) return false;
  if (a === 172 && b >= 16 && b <= 31) return false;
  if (a === 192 && b === 168) return false;
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return false;
  if (a === 198 && (b === 18 || b === 19 || b === 51)) return false;
  if (a === 203 && b === 0 && c === 113) return false;
  return true;
}

/** Drops loopback, LAN, link-local, documentation, benchmark and multicast ranges. */
export function normalizePublicAddress(raw: string): string | null {
  let address = raw.trim();
  if (address.startsWith("[") && address.endsWith("]")) address = address.slice(1, -1);
  const zone = address.indexOf("%");
  if (zone > 0) address = address.slice(0, zone);
  if (!address) return null;
  const lower = address.toLowerCase();
  if (lower.startsWith("::ffff:")) {
    const mapped = lower.slice(7);
    return isIP(mapped) === 4 && publicIPv4(mapped) ? mapped : null;
  }
  const family = isIP(address);
  if (family === 4) return publicIPv4(address) ? address : null;
  if (family !== 6) return null;
  if (lower === "::" || lower === "::1") return null;
  const first = parseInt(lower.split(":")[0] || "0", 16);
  if (Number.isNaN(first)) return null;
  if ((first & 0xfe00) === 0xfc00) return null; // unique local fc00::/7
  if ((first & 0xffc0) === 0xfe80) return null; // link local fe80::/10
  if ((first & 0xff00) === 0xff00) return null; // multicast
  if (lower.startsWith("2001:db8:")) return null; // documentation
  if (lower.startsWith("2001:10:") || lower.startsWith("2001:20:")) return null;
  if (lower.startsWith("64:ff9b:1:")) return null;
  return lower;
}

/** Offline ip2region lookup in process memory. Raw IPs are never persisted or returned. */
@Injectable()
export class GeoService implements OnModuleInit {
  private readonly logger = new Logger(GeoService.name);
  private reader: GeoReader | null = null;
  private loading: Promise<void> | null = null;

  onModuleInit(): void {
    // Warm up in the background so API startup is not blocked by file reads.
    void this.ensureLoaded();
  }

  private ensureLoaded(): Promise<void> {
    if (this.reader) return Promise.resolve();
    if (!this.loading) {
      const loading = IP2Region.open()
        .then((reader: GeoReader) => { this.reader = reader; })
        .catch((error: unknown) => {
          this.logger.error("Geo database failed to load; regions stay unknown", error instanceof Error ? error.message : undefined);
        })
        .finally(() => { this.loading = null; });
      this.loading = loading;
      return loading;
    }
    return this.loading as Promise<void>;
  }

  lookup(raw: string | null | undefined): GeoInfo {
    if (!raw) return UNKNOWN_GEO;
    const address = normalizePublicAddress(raw);
    if (!address || !this.reader) return UNKNOWN_GEO;
    try {
      const result = this.reader.lookup(address);
      if (!result) return UNKNOWN_GEO;
      const code = result.country?.code?.toUpperCase();
      const countryName = result.country?.name;
      if (!code || code === "0" || !countryName || countryName === "Reserved" || countryName === "保留") {
        return UNKNOWN_GEO;
      }
      const country = countryName === "中国" ? "CN" : code;
      const regionRaw = result.subdivisions?.[0]?.name?.trim() || null;
      const cityRaw = result.city?.name?.trim() || null;
      const region = regionRaw ? regionRaw.slice(0, 80) : null;
      const city = cityRaw && cityRaw !== regionRaw ? cityRaw.slice(0, 80) : null;
      return { country, region, city };
    } catch {
      return UNKNOWN_GEO;
    }
  }
}
