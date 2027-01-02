export function isSharingEnabled(): boolean {
  const raw = (process.env.FEATURE_SHARING ?? "true").trim().toLowerCase();
  return !["0", "false", "off", "disabled", "no"].includes(raw);
}

export function isCommunityEnabled(): boolean {
  const raw = (process.env.FEATURE_COMMUNITY ?? "true").trim().toLowerCase();
  return !["0", "false", "off", "disabled", "no"].includes(raw);
}

export function communityFeatures() {
  return {
    sharing: isSharingEnabled(),
    community: isCommunityEnabled(),
  };
}
