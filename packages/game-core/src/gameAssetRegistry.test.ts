import { describe, expect, it } from "vitest";
import {
  ASSET_QUALITY_BUDGETS,
  ENVIRONMENT_ASSET_BUDGETS,
  PHASE13V_LEDGER_SUMMARY,
} from "./gameAssetRegistry";

describe("Phase 13V — Central Game-Wide Asset System & Ledger Integrity", () => {
  it("defines strictly increasing Low / Medium / High / Ultra quality budgets", () => {
    expect(ASSET_QUALITY_BUDGETS.low.maxDrawCalls).toBeLessThan(ASSET_QUALITY_BUDGETS.medium.maxDrawCalls);
    expect(ASSET_QUALITY_BUDGETS.medium.maxDrawCalls).toBeLessThan(ASSET_QUALITY_BUDGETS.high.maxDrawCalls);
    expect(ASSET_QUALITY_BUDGETS.high.maxDrawCalls).toBeLessThan(ASSET_QUALITY_BUDGETS.ultra.maxDrawCalls);
    expect(ASSET_QUALITY_BUDGETS.ultra.maxActivePromotedModels).toBe(42);
  });

  it("accounts for all 1,036 / 1,036 validated downloaded Sketchfab GLBs with zero gaps", () => {
    const classSum = Object.values(PHASE13V_LEDGER_SUMMARY.classifications).reduce((a, b) => a + b, 0);
    expect(classSum).toBe(PHASE13V_LEDGER_SUMMARY.downloadedAndValidated);
    expect(classSum).toBe(1036);

    const envSum = Object.values(PHASE13V_LEDGER_SUMMARY.byEnvironment).reduce((a, b) => a + b, 0);
    expect(envSum).toBe(1036);

    expect(PHASE13V_LEDGER_SUMMARY.invalidGlbs).toBe(0);
    expect(PHASE13V_LEDGER_SUMMARY.duplicateSha256).toBe(0);
    expect(PHASE13V_LEDGER_SUMMARY.promotedToGitHubPages).toBe(42);
  });

  it("configures positive streaming budgets for all five core game environments", () => {
    const envs = Object.keys(ENVIRONMENT_ASSET_BUDGETS);
    expect(envs).toEqual(["earth", "moon", "launch", "hq", "interiors"]);
    for (const cfg of Object.values(ENVIRONMENT_ASSET_BUDGETS)) {
      expect(cfg.route.startsWith("/")).toBe(true);
      expect(cfg.maxConcurrentGlbs).toBeGreaterThan(0);
    }
  });
});
