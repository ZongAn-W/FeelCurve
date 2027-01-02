export function isAssetsEnabled(): boolean {
  const raw = (process.env.FEATURE_ASSETS ?? "true").trim().toLowerCase();
  return !["0", "false", "off", "disabled", "no"].includes(raw);
}
