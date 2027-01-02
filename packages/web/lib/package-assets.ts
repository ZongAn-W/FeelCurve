const assetName = /^[a-f0-9]{64}\.(js|css|svg)$/;

/**
 * Public package bytes live under immutable, content-addressed names. The
 * default keeps local development self-contained; deployments can point this
 * at a static server or object-storage CDN without changing package records.
 */
export function packageAssetUrl(name: string, base = process.env.NEXT_PUBLIC_PACKAGE_ASSET_BASE_URL) {
  if (!assetName.test(name)) throw Error("INVALID_PACKAGE_ASSET_NAME");
  const prefix = (base?.trim() || "/api/effects/catalog/assets").replace(/\/+$/, "");
  return prefix + "/" + name;
}
