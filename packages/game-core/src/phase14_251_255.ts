export type HostingEnvId = "development" | "testing" | "production";
export type AccountPrivacyMode = "local-only" | "optional-cloud";

export interface HostingEnvConfig {
  env: HostingEnvId;
  staticHost: string;
  apiBaseUrl: string;
  paidServicesUsed: false;
}

export interface AssetCdnBundleDef {
  id: string;
  version: string;
  compression: "Draco + Brotli" | "WebP + Gzip";
  cacheControl: string;
  rawLibraryExcluded: true;
}

export interface ApiRoutePolicyDef {
  path: string;
  version: "v1";
  rateLimitPerMin: number;
  requiresAuth: boolean;
}

export interface VersionedSaveSnapshot {
  schemaVersion: number;
  updatedAtMs: number;
  campaignComponents: number;
  source: "local" | "cloud";
}

export const HOSTING_ENVIRONMENTS: Record<HostingEnvId, HostingEnvConfig> = {
  development: {
    env: "development",
    staticHost: "http://localhost:3000",
    apiBaseUrl: "http://localhost:3000/api",
    paidServicesUsed: false,
  },
  testing: {
    env: "testing",
    staticHost: "http://127.0.0.1:3000",
    apiBaseUrl: "http://127.0.0.1:3000/api",
    paidServicesUsed: false,
  },
  production: {
    env: "production",
    staticHost: "https://sarveshmsm15.github.io/moon-paati/",
    apiBaseUrl: "https://sarveshmsm15.github.io/moon-paati/api",
    paidServicesUsed: false,
  },
};

export const ASSET_CDN_BUNDLES: readonly AssetCdnBundleDef[] = [
  {
    id: "core-world-glb",
    version: "v14.2.0",
    compression: "Draco + Brotli",
    cacheControl: "public, max-age=31536000, immutable",
    rawLibraryExcluded: true,
  },
  {
    id: "earth-regions-tex",
    version: "v14.2.0",
    compression: "WebP + Gzip",
    cacheControl: "public, max-age=604800, stale-while-revalidate=86400",
    rawLibraryExcluded: true,
  },
];

export const API_ROUTE_POLICIES: readonly ApiRoutePolicyDef[] = [
  { path: "/api/auth/me", version: "v1", rateLimitPerMin: 60, requiresAuth: false },
  { path: "/api/game/collect", version: "v1", rateLimitPerMin: 120, requiresAuth: true },
  { path: "/api/leaderboard", version: "v1", rateLimitPerMin: 60, requiresAuth: false },
];

export interface MoonBatch51State {
  activeEnv: HostingEnvId;
  bundleCacheGeneration: number;
  apiValidatedRequests: number;
  offlinePlaySupported: true;
  credentialsInClient: false;
  accountPrivacy: AccountPrivacyMode;
  localSave: VersionedSaveSnapshot;
  cloudSave: VersionedSaveSnapshot;
  lastConflictResolution: "kept-local" | "restored-cloud" | "synced";
}

export function createInitialMoonBatch51State(): MoonBatch51State {
  return {
    activeEnv: "production",
    bundleCacheGeneration: 1,
    apiValidatedRequests: 0,
    offlinePlaySupported: true,
    credentialsInClient: false,
    accountPrivacy: "local-only",
    localSave: { schemaVersion: 14, updatedAtMs: 2000, campaignComponents: 500, source: "local" },
    cloudSave: { schemaVersion: 14, updatedAtMs: 1500, campaignComponents: 480, source: "cloud" },
    lastConflictResolution: "kept-local",
  };
}

export function selectHostingEnvironment(state: MoonBatch51State, env: HostingEnvId): MoonBatch51State {
  return { ...state, activeEnv: env };
}

export function invalidateCdnBundles(state: MoonBatch51State): MoonBatch51State {
  return { ...state, bundleCacheGeneration: state.bundleCacheGeneration + 1 };
}

export function validateApiRequestCount(state: MoonBatch51State, countInMinute: number, limitPerMin: number): {
  allowed: boolean;
  next: MoonBatch51State;
} {
  if (countInMinute > limitPerMin) {
    return { allowed: false, next: state };
  }
  return {
    allowed: true,
    next: { ...state, apiValidatedRequests: state.apiValidatedRequests + 1 },
  };
}

export function setAccountPrivacyMode(state: MoonBatch51State, mode: AccountPrivacyMode): MoonBatch51State {
  return { ...state, accountPrivacy: mode, credentialsInClient: false, offlinePlaySupported: true };
}

export function resolveSaveConflictSafe(state: MoonBatch51State): MoonBatch51State {
  if (state.localSave.updatedAtMs >= state.cloudSave.updatedAtMs) {
    return {
      ...state,
      cloudSave: { ...state.localSave, source: "cloud" },
      lastConflictResolution: "kept-local",
    };
  }
  return {
    ...state,
    localSave: { ...state.cloudSave, source: "local" },
    lastConflictResolution: "restored-cloud",
  };
}
