/**
 * PHASE 13V — CENTRAL GAME-WIDE ASSET SYSTEM & QUALITY PROFILES
 * Single source of truth for environment budgets, quality tiers,
 * and Phase 13V asset classification accounting.
 */

export type AssetQualityTier = "low" | "medium" | "high" | "ultra";
export type GameAssetEnvironment = "earth" | "moon" | "launch" | "hq" | "interiors";
export type AssetClassification =
  | "integrated_in_environment"
  | "interactive_gameplay_object"
  | "mission_or_spawn_pool"
  | "reusable_decorative"
  | "reserved_pending_optimization"
  | "rejected";

export interface QualityBudget {
  tier: AssetQualityTier;
  maxDrawCalls: number;
  maxTextureMB: number;
  maxActivePromotedModels: number;
  lodBias: number;
}

export const ASSET_QUALITY_BUDGETS: Record<AssetQualityTier, QualityBudget> = {
  low: { tier: "low", maxDrawCalls: 120, maxTextureMB: 128, maxActivePromotedModels: 6, lodBias: 0.6 },
  medium: { tier: "medium", maxDrawCalls: 240, maxTextureMB: 256, maxActivePromotedModels: 12, lodBias: 0.85 },
  high: { tier: "high", maxDrawCalls: 420, maxTextureMB: 512, maxActivePromotedModels: 24, lodBias: 1.0 },
  ultra: { tier: "ultra", maxDrawCalls: 650, maxTextureMB: 768, maxActivePromotedModels: 42, lodBias: 1.2 },
};

export const ENVIRONMENT_ASSET_BUDGETS: Record<GameAssetEnvironment, { route: string; label: string; maxConcurrentGlbs: number }> = {
  earth: { route: "/earth", label: "Earth & 36 Indian Regions", maxConcurrentGlbs: 28 },
  moon: { route: "/play", label: "Moon Settlement & 100km Atlas", maxConcurrentGlbs: 32 },
  launch: { route: "/campaign", label: "WILDARION Launch Complex", maxConcurrentGlbs: 18 },
  hq: { route: "/earth", label: "Wildarion Space HQ (District 7)", maxConcurrentGlbs: 22 },
  interiors: { route: "/earth", label: "City School, Mall & Interiors", maxConcurrentGlbs: 16 },
};

export const PHASE13V_LEDGER_SUMMARY = {
  curatedUids: 1500,
  existingBundledGlbs: 823,
  proceduralThreeDefs: 1120,
  downloadedAndValidated: 1036,
  invalidGlbs: 0,
  duplicateSha256: 0,
  promotedToGitHubPages: 42,
  promotedSizeMB: 6.68,
  classifications: {
    integrated_in_environment: 42,
    interactive_gameplay_object: 16,
    mission_or_spawn_pool: 20,
    reusable_decorative: 27,
    reserved_pending_optimization: 908,
    rejected: 23,
  } satisfies Record<AssetClassification, number>,
  byEnvironment: {
    earth: 566,
    moon: 161,
    hq: 116,
    interiors: 98,
    launch: 95,
  } satisfies Record<GameAssetEnvironment, number>,
} as const;
