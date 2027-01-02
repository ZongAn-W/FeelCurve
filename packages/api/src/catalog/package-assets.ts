import { createHash, randomUUID } from "node:crypto";
import { lstat, mkdir, open, readFile, realpath, rename, rm } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";

const digestPattern = /^[a-f0-9]{64}$/;

export function catalogStorage() {
  return resolve(
    process.env.CATALOG_DIR ??
      (process.env.NODE_ENV === "production" ? "/opt/feelcurve-data/catalog" : "catalog-data"),
  );
}

export function catalogPublicRoot() {
  return resolve(process.env.CATALOG_PUBLIC_DIR ?? join(catalogStorage(), "public"));
}

async function verifyExisting(path: string, digest: string) {
  const info = await lstat(path).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  if (!info) return false;
  if (!info.isFile() || info.isSymbolicLink()) throw Error("PUBLIC_ASSET_SYMLINK");
  const existing = await readFile(path);
  if (createHash("sha256").update(existing).digest("hex") !== digest)
    throw Error("PUBLIC_ASSET_DIGEST_MISMATCH");
  return true;
}

async function safeDirectory(path: string) {
  try {
    const info = await lstat(path);
    if (!info.isDirectory() || info.isSymbolicLink()) throw Error("PUBLIC_ASSET_SYMLINK");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    await mkdir(path, { recursive: true, mode: 0o755 });
  }
  if ((await realpath(path)) !== resolve(path)) throw Error("PUBLIC_ASSET_SYMLINK");
}

/**
 * Write a public file under its SHA-256 name. The target is always derived
 * locally from validated bytes; callers cannot supply a path or filename.
 */
export async function writeImmutablePublic(
  root: string,
  extension: "js" | "css" | "svg",
  content: string,
): Promise<{ digest: string; bytes: number }> {
  const data = Buffer.from(content, "utf8");
  const digest = createHash("sha256").update(data).digest("hex");
  await safeDirectory(root);
  const target = join(root, `${digest}.${extension}`);
  if (resolve(target) !== join(root, `${digest}.${extension}`)) throw Error("PUBLIC_ASSET_PATH");
  if (await verifyExisting(target, digest)) return { digest, bytes: data.length };
  const temporary = join(root, `.tmp-${digest}-${randomUUID()}`);
  const handle = await open(temporary, "wx", 0o644);
  try {
    await handle.writeFile(data);
    await handle.sync();
  } finally {
    await handle.close();
  }
  try {
    await rename(temporary, target);
  } catch (error) {
    await rm(temporary, { force: true });
    // Two workers may publish the same bytes at once. Windows rejects the
    // second rename when the target exists; that is a successful content-
    // addressed publish as long as the existing bytes match the digest.
    if (await verifyExisting(target, digest)) return { digest, bytes: data.length };
    throw error;
  }
  return { digest, bytes: data.length };
}

/** Resolve a public asset name without accepting user-separated path parts. */
export async function publicAssetPath(name: string) {
  const match = /^([a-f0-9]{64})\.(js|css|svg)$/.exec(name);
  if (!match) return null;
  const root = catalogPublicRoot();
  const path = join(root, name);
  if (!path.startsWith(root + sep)) return null;
  await safeDirectory(root);
  const info = await lstat(path).catch(() => null);
  if (!info || !info.isFile() || info.isSymbolicLink()) return null;
  if ((await realpath(dirname(path))) !== root) return null;
  return { path, digest: match[1], extension: match[2] as "js" | "css" | "svg" };
}

/**
 * A deterministic cover generated from the package digest. It contains no
 * user-provided markup, script, external URL or text, so the API can create it
 * without running uploaded code or launching a browser.
 */
export function packageCoverSvg(seed: string) {
  const hex = createHash("sha256").update(seed + ":cover").digest("hex");
  const byte = (offset: number) => parseInt(hex.slice(offset, offset + 2), 16);
  const hue = (byte(0) + byte(2)) % 360;
  const other = (hue + 50 + (byte(4) % 110)) % 360;
  const x = 24 + (byte(6) % 52);
  const y = 20 + (byte(8) % 58);
  const r = 18 + (byte(10) % 20);
  const angle = byte(12) % 180;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100" width="160" height="100">` +
    `<defs><linearGradient id="g" gradientTransform="rotate(${angle} .5 .5)">` +
    `<stop stop-color="hsl(${hue} 68% 28%)"/><stop offset="1" stop-color="hsl(${other} 72% 52%)"/>` +
    `</linearGradient><radialGradient id="r"><stop stop-color="hsl(${other} 94% 82%)" stop-opacity=".9"/>` +
    `<stop offset="1" stop-color="hsl(${other} 94% 70%)" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="160" height="100" rx="14" fill="url(#g)"/>` +
    `<path d="M0 ${70 + (byte(14) % 20)} Q 45 ${20 + (byte(16) % 50)} 92 ${60 + (byte(18) % 28)} T 160 ${42 + (byte(20) % 30)} V100 H0Z" fill="hsl(${hue} 70% 16%)" opacity=".28"/>` +
    `<circle cx="${x * 2.4}" cy="${y}" r="${r}" fill="url(#r)"/>` +
    `<circle cx="${160 - x}" cy="${y + 8}" r="${Math.max(7, 20 - byte(22) % 12)}" fill="hsl(${hue} 84% 76%)" opacity=".24"/>` +
    `</svg>`
  );
}

export async function verifyPublicAssets(
  jsDigest: string,
  cssDigest: string,
) {
  if (!digestPattern.test(jsDigest) || !digestPattern.test(cssDigest)) return false;
  const [js, css] = await Promise.all([
    publicAssetPath(`${jsDigest}.js`),
    publicAssetPath(`${cssDigest}.css`),
  ]);
  if (!js || !css) return false;
  for (const [file, expected] of [[js.path, jsDigest], [css.path, cssDigest]] as const) {
    const bytes = await readFile(file);
    if (createHash("sha256").update(bytes).digest("hex") !== expected) return false;
  }
  return true;
}
