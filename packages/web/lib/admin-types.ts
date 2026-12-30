export type RangeInfo = {
  preset: string; fromDay: number; toDay: number; from: string; to: string; days: number; isAll: boolean;
  prevFromDay: number | null; prevToDay: number | null;
};

export type Starts = {
  usageDetailStartAt: string | null; pageViewDetailStartAt: string | null; mcpCallDetailStartAt: string | null;
  trackingStartAt: string | null; registeredSince: string | null;
};

export type Metrics = {
  pv: number; uv: number; rawUsage: number; effectiveUsage: number; webRaw: number; webEffective: number;
  mcpRaw: number; mcpEffective: number; newUsers: number; favoritesAdded: number; likesAdded: number;
};

export type OverviewResponse = {
  range: RangeInfo;
  today: Metrics & { day: number };
  metrics: Metrics;
  previous: Metrics | null;
  cumulative: { webRaw: number; webEffective: number; mcpRaw: number; mcpEffective: number; rawUsage: number; effectiveUsage: number; users: number; favorites: number; likes: number; effects: number };
  legacy: { webRaw: number; webEffective: number; mcpRaw: number; mcpEffective: number };
  starts: Starts;
  timezone: string;
  updatedAt: string;
};

export type TrendBucket = {
  key: string; startDay: number; label: string; status: "uncollected" | "partial" | "collected";
  pv: number; uv: number; rawUsage: number; effectiveUsage: number; webCopies: number; webEffective: number;
  mcpGets: number; mcpEffective: number; newUsers: number;
};
export type TrendTotals = {
  pv: number; uv: number; rawUsage: number; effectiveUsage: number; webCopies: number; webEffective: number;
  mcpGets: number; mcpEffective: number; newUsers: number;
};
export type TrendsResponse = {
  range: RangeInfo; granularity: "hour" | "day" | "week" | "month"; trackingStartAt: string | null;
  buckets: TrendBucket[]; totals: TrendTotals; updatedAt: string;
};

export type EffectRow = {
  slug: string; detailPv: number; detailUv: number; webRaw: number; webEffective: number; webRepeats: number;
  mcpRaw: number; mcpEffective: number; mcpRepeats: number; totalRaw: number; totalEffective: number; repeats: number;
  favorites: number; likes: number; webConversion: number | null; lastUsedAt: string | null; growth: number; growthPct: number | null;
  legacy?: { webRaw: number; webEffective: number; mcpRaw: number; mcpEffective: number };
};
export type RankingItem = { slug: string; value: number };
export type EffectListResponse = {
  range: RangeInfo; rows: EffectRow[]; total: number; page: number; pageSize: number;
  rankings: {
    most_used: RankingItem[]; most_web: RankingItem[]; most_mcp: RankingItem[]; most_viewed: RankingItem[];
    most_favorited: RankingItem[]; most_liked: RankingItem[]; highest_conversion: RankingItem[]; fastest_growth: RankingItem[];
    high_views_low_usage: RankingItem[]; long_unused: RankingItem[];
  };
  source: "all" | "web" | "mcp"; minima: { conversionVisitors: number }; legacyNote: string | null;
  trackingStartAt: string | null; updatedAt: string;
};

export type RecentUsage = {
  id: string; occurredAt: string; source: string; surface: string | null; client: string | null; stack: string; variant: string;
  lang: string; country: string | null; region: string | null; city?: string | null; effective: boolean; dedupReason: string;
  authenticated: boolean; slug?: string;
};
export type EffectDetailResponse = {
  slug: string; range: RangeInfo; row: EffectRow;
  series: { day: string; webRaw: number; webEffective: number; mcpRaw: number; mcpEffective: number }[];
  sources: { source: string; key: string; raw: number; effective: number }[];
  stacks: { stack: string; webRaw: number; webEffective: number; mcpRaw: number; mcpEffective: number }[];
  variants: { variant: string; raw: number; effective: number }[];
  langs: { lang: string; raw: number; effective: number }[];
  countries: { country: string | null; raw: number; effective: number }[];
  regions: { country: string | null; region: string | null; raw: number; effective: number }[];
  hourly: { hour: number; raw: number; effective: number }[];
  recent: RecentUsage[];
  legacyBreakdown: { slug: string; source: string; stack: string; variant: string; lang: string; client: string | null; raw: number; effective: number }[];
  trackingStartAt: string | null; legacyNote: string | null; updatedAt: string;
};

export type UsageRow = {
  id: string; occurredAt: string; day: number; slug: string; source: "web" | "mcp"; surface: string | null; client: string | null;
  stack: string; variant: string; lang: string; country: string | null; region: string | null; city: string | null;
  deviceType: string; browser: string | null; os: string | null; authenticated: boolean; effective: boolean; dedupReason: string;
};
export type UsageResponse = {
  range: RangeInfo; rows: UsageRow[]; total: number; page: number; pageSize: number; totalPages: number;
  summary: { raw: number; effective: number; duplicates: number }; updatedAt: string;
};

export type PageRow = {
  path: string; pageType: string; effectSlug: string | null; pv: number; uv: number; sessions: number;
  viewsPerVisitor: number | null; avgEngagedMs: number | null; engagedMs: number; bounceRate: number | null;
  entries: number; exits: number; webCopies: number | null; conversion: number | null; lastVisitAt: string | null;
};
export type PageListResponse = {
  range: RangeInfo; rows: PageRow[]; total: number; page: number; pageSize: number;
  definitions: Record<string, string>; trackingStartAt: string | null; pageViewDetailStartAt: string | null; updatedAt: string;
};
export type KeyPvUv = { key: string; pv: number; uv: number };
export type PageDetailResponse = {
  path: string; range: RangeInfo; row: PageRow;
  series: { day: string; dayNumber: number; pv: number; uv: number; status: "collected" | "uncollected" }[];
  sources: KeyPvUv[]; countries: KeyPvUv[]; regions: { country: string; key: string; pv: number; uv: number }[];
  devices: KeyPvUv[]; browsers: KeyPvUv[]; entryPages: { key: string; pv: number }[]; nextPages: { key: string; pv: number }[];
  relatedUsage: null | {
    scope: "effect" | "hero"; slug: string | null; raw: number; effective: number;
    surfaces: { key: string; raw: number; effective: number }[];
    stacks: { key: string; raw: number; effective: number }[];
    variants: { key: string; raw: number; effective: number }[];
    langs: { key: string; raw: number; effective: number }[];
    recent: RecentUsage[];
  };
  trackingStartAt: string | null; pageViewDetailStartAt: string | null; updatedAt: string;
};

export type RegionEffect = { slug: string; raw: number; effective: number };
export type RegionCountry = {
  country: string; pv: number; uv: number; rawUsage: number; effectiveUsage: number; webRaw: number; webEffective: number;
  mcpRaw: number; mcpEffective: number; webShare: number | null; topEffects: RegionEffect[];
};
export type RegionsResponse = {
  range: RangeInfo; source: "all" | "web" | "mcp";
  countries: RegionCountry[];
  chinaProvinces: { region: string; pv: number; uv: number; rawUsage: number; effectiveUsage: number; webRaw: number; mcpRaw: number; topEffects: RegionEffect[] }[];
  cities: { country: string; region: string | null; city: string | null; pv: number; uv: number; rawUsage: number; effectiveUsage: number }[];
  totals: { pv: number; uv: number; webRaw: number; webEffective: number; mcpRaw: number; mcpEffective: number; rawUsage: number; effectiveUsage: number };
  trackingStartAt: string | null; updatedAt: string;
};

export type ToolStats = { calls: number; success: number; failure: number; successRate: number | null };
export type McpClientRow = { client: string; calls: number; success: number; failure: number; successRate: number | null; promptGets: number; promptEffective: number };
export type McpVersionRow = { client: string; version: string; calls: number; success: number; failure: number; successRate: number | null; handshakes: number };
export type McpSearchStats = {
  successCalls: number; tracked: number; untracked: number; withResults: number; zeroResults: number; zeroResultRate: number | null;
  totalResults: number; avgResults: number | null; maxResults: number | null; detailCalls: number; searchToDetailRate: number | null;
};
export type McpRecent = { id: string; occurredAt: string; tool: string; client: string; success: boolean; errorCategory: string | null; durationMs: number | null; slug: string | null; resultCount: number | null; clientVersion: string | null };
export type McpResponse = {
  range: RangeInfo;
  calls: {
    totalToolCalls: number; successCalls: number; failureCalls: number; successRate: number | null;
    searchEffects: ToolStats; getEffect: ToolStats; getEffectPrompt: ToolStats;
    protocol: { initialize: number; toolsList: number; other: number; total: number }; totalIncludingProtocol: number;
  };
  search: McpSearchStats;
  prompts: { raw: number; effective: number; repeats: number };
  latency: { avgDurationMs: number | null; p95DurationMs: number | null; samples: number; scope: string };
  clients: McpClientRow[];
  clientVersions: McpVersionRow[];
  setupPage: { path: string; pv: number; uv: number };
  stacks: { key: string; raw: number; effective: number }[];
  variants: { key: string; raw: number; effective: number }[];
  langs: { key: string; raw: number; effective: number }[];
  topEffects: { slug: string; raw: number; effective: number }[];
  regions: { country: string | null; region: string | null; raw: number; effective: number }[];
  series: { day: string; toolCalls: number; toolSuccess: number; toolFailure: number; protocolCalls: number; searchCalls: number; searchTracked: number; zeroResultSearches: number; getEffectCalls: number; getPromptCalls: number; promptRaw: number; promptEffective: number }[];
  recent: McpRecent[];
  trackingStartAt: string | null; usageTrackingStartAt: string | null; updatedAt: string;
};

export type AuthSplit = { raw: number; effective: number };
export type UsersResponse = {
  range: RangeInfo;
  totals: {
    totalUsers: number; newToday: number; new7d: number; new30d: number; rangeNewUsers: number; prevRangeNewUsers: number | null;
    github: number; emailOnly: number; githubRatio: number | null; emailRatio: number | null; favorites: number; likes: number;
  };
  providers: { github: number; email: number; githubRatio: number | null; emailRatio: number | null };
  usageByAuth: { authenticated: AuthSplit; guest: AuthSplit; authenticatedRatio: number | null; guestRatio: number | null };
  webUsageByAuth: { authenticated: AuthSplit; guest: AuthSplit; authenticatedRatio: number | null; guestRatio: number | null };
  series: { day: string; dayNumber: number; newUsers: number; activeUsers: number; favoritesAdded: number; likesAdded: number }[];
  registeredSince: string | null; trackingStartAt: string | null;
  updatedAt: string;
};

export type RealtimeResponse = {
  activeVisitors5m: number; pv30m: number; webCopies30m: number; mcpGets30m: number; recent: RecentUsage[]; generatedAt: string;
};

export type SystemResponse = {
  starts: Starts;
  counts: { usageEvents: number; pageViewEvents: number; mcpCallEvents: number; visitSessions: number };
  oldest: { usageEvent: string | null; pageViewEvent: string | null; mcpCallEvent: string | null };
  retention: {
    usageDetailDays: number; pageViewDetailDays: number; mcpCallDetailDays: number; sessionDays: number;
    dailyAggregates: string; pendingPrune: { usageEvents: number; pageViewEvents: number; mcpCallEvents: number };
    automaticPrune: boolean; maintenance: string;
  };
  database: { sizeBytes: number }; updatedAt: string;
};

export type StacksResponse = {
  range: RangeInfo; source: "all" | "web" | "mcp"; slug: string | null;
  stacks: { stack: string; webRaw: number; webEffective: number; mcpRaw: number; mcpEffective: number; raw: number; effective: number }[];
  variants: { variant: string; raw: number; effective: number }[];
  langs: { lang: string; raw: number; effective: number }[];
  combos: { source: string; stack: string; variant: string; lang: string; raw: number; effective: number }[];
  trackingStartAt: string | null; updatedAt: string;
};
