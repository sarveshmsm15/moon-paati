import { describe, expect, it } from "vitest";
import {
  ASSET_CDN_BUNDLES,
  createInitialMoonBatch51State,
  HOSTING_ENVIRONMENTS,
  invalidateCdnBundles,
  resolveSaveConflictSafe,
  selectHostingEnvironment,
  setAccountPrivacyMode,
  validateApiRequestCount,
} from "./phase14_251_255";

describe("Batch 51 (Phases 251–255): Hosting Architecture, CDN, API, Auth & Cloud Save", () => {
  it("keeps GitHub Pages production config free-tier and excludes 15.69 GB raw assets", () => {
    expect(HOSTING_ENVIRONMENTS.production.paidServicesUsed).toBe(false);
    expect(HOSTING_ENVIRONMENTS.production.staticHost).toContain("github.io/moon-paati");
    expect(ASSET_CDN_BUNDLES.every((b) => b.rawLibraryExcluded)).toBe(true);

    let state = createInitialMoonBatch51State();
    state = selectHostingEnvironment(state, "testing");
    state = invalidateCdnBundles(state);
    expect(state.activeEnv).toBe("testing");
    expect(state.bundleCacheGeneration).toBe(2);
  });

  it("validates API rate limits, protects offline auth, and never overwrites newer local saves", () => {
    let state = createInitialMoonBatch51State();
    const okReq = validateApiRequestCount(state, 10, 60);
    expect(okReq.allowed).toBe(true);
    const blockedReq = validateApiRequestCount(okReq.next, 61, 60);
    expect(blockedReq.allowed).toBe(false);

    state = setAccountPrivacyMode(okReq.next, "optional-cloud");
    expect(state.offlinePlaySupported).toBe(true);
    expect(state.credentialsInClient).toBe(false);

    state = resolveSaveConflictSafe(state);
    expect(state.lastConflictResolution).toBe("kept-local");
    expect(state.cloudSave.campaignComponents).toBe(500);
  });
});
