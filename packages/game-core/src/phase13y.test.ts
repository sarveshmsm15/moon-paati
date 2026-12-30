import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { INDIA_REGIONS_36 } from "./indiaWorld";
import { REGIONAL_EXPEDITIONS_36 } from "./phase13n";
import {
  AssetLoadTracker,
  PHASE13Y_PROTECTED_ZONES,
  computeSafeModelScale,
  hashString13Y,
  isPlacementProtectedClear,
  scoreAssetForArchetype,
  validatePhase13YPlacements,
  type Phase13YIntegrationRecord,
  type Phase13YPlacementDef,
} from "./phase13yAssets";

const AUDIT_PATH = path.resolve(__dirname, "../../../apps/web/public/assets/sketchfab/phase13y_asset_audit.json");
const INTEGRATION_PATH = path.resolve(__dirname, "../../../apps/web/public/assets/sketchfab/phase13y_asset_integration.json");
const PLACEMENTS_PATH = path.resolve(__dirname, "../../../apps/web/public/assets/sketchfab/phase13y_world_placements.json");
const PUBLIC_DIR = path.resolve(__dirname, "../../../apps/web/public");

describe("Phase 13Y — Complete 1,036 GLB Audit, Integration Ledger, Placements & Streaming", () => {
  it("audits all 1,036 source GLBs once with zero duplicates and valid GLB2 headers", () => {
    const audit = JSON.parse(fs.readFileSync(AUDIT_PATH, "utf8"));
    expect(audit.totals.sourceGlbsDiscovered).toBe(1036);
    expect(audit.assets).toHaveLength(1036);
    expect(audit.totals.invalidGlbs).toBe(0);
    expect(audit.totals.duplicateSha256).toBe(0);

    const ids = new Set<string>();
    const shas = new Set<string>();
    for (const a of audit.assets) {
      expect(ids.has(a.assetId)).toBe(false);
      expect(shas.has(a.sha256)).toBe(false);
      ids.add(a.assetId);
      shas.add(a.sha256);
      expect(a.glbValid).toBe(true);
      expect(a.licenseVerified).toBe(true);
    }
  });

  it("accounts for 1,036 / 1,036 assets in phase13y_asset_integration.json with zero unexplained gaps", () => {
    const ledger = JSON.parse(fs.readFileSync(INTEGRATION_PATH, "utf8"));
    expect(ledger.totalSourceAssets).toBe(1036);
    const assets: Phase13YIntegrationRecord[] = ledger.assets;
    expect(assets).toHaveLength(1036);

    const ids = new Set<string>();
    for (const a of assets) {
      expect(ids.has(a.assetId)).toBe(false);
      ids.add(a.assetId);
      expect(a.source_verified).toBe(true);
      if (!a.deployed) {
        expect(a.blocked_reason, `missing blocked_reason for ${a.assetId}`).toBeTruthy();
      } else {
        expect(a.runtimeUrl, `missing runtimeUrl for deployed ${a.assetId}`).toBeTruthy();
        const diskPath = path.join(PUBLIC_DIR, a.runtimeUrl!.replace(/^\//, ""));
        expect(fs.existsSync(diskPath), `missing deployed GLB on disk: ${diskPath}`).toBe(true);
        const bytes = fs.statSync(diskPath).size;
        expect(bytes).toBeGreaterThan(500);
        expect(bytes).toBeLessThan(95 * 1024 * 1024);
      }
    }

    // Deployed + rejected/blocked + pending must reconcile exactly to 1,036
    expect(ledger.counts.deployed + ledger.counts.rejected_or_blocked + ledger.counts.pending).toBe(1036);
    // Respect GitHub Pages 1 GB safety limit
    expect(ledger.estimatedTotalPublishedMB).toBeLessThan(960);
  });

  it("validates all world placements against valid asset IDs, 36 regions, 72 sites, and protected zones", () => {
    const ledger = JSON.parse(fs.readFileSync(INTEGRATION_PATH, "utf8"));
    const plFile = JSON.parse(fs.readFileSync(PLACEMENTS_PATH, "utf8"));
    const placements: Phase13YPlacementDef[] = plFile.placements;

    expect(plFile.regionsCovered).toBe(36);
    expect(plFile.resourceSitesDressed).toBe(72);
    expect(placements.length).toBeGreaterThan(800);

    const validAssetIds = new Set<string>(
      (ledger.assets as Phase13YIntegrationRecord[]).filter((a) => a.runtimeUrl).map((a) => a.assetId)
    );
    const validRegionIds = new Set<string>([
      ...INDIA_REGIONS_36.map((r) => r.id),
      "chennai_adyar",
      "chennai_school",
      "chennai_mylapore",
      "chennai_tnagar",
      "chennai_egmore",
      "chennai_central",
    ]);
    const validSiteIds = new Set<string>(
      REGIONAL_EXPEDITIONS_36.flatMap((e) => e.sites.map((s) => s.id))
    );

    const check = validatePhase13YPlacements(placements, validAssetIds, validRegionIds, validSiteIds);
    expect(check.errors.slice(0, 10)).toEqual([]);
    expect(check.ok).toBe(true);

    // Every single one of the 36 Indian regions must have real placements
    for (const r of INDIA_REGIONS_36) {
      expect(plFile.byZoneCount[r.id] || 0, `region ${r.id} has no placements`).toBeGreaterThan(0);
    }

    // Protected story zones must reject overlapping placements
    expect(
      isPlacementProtectedClear(
        { environment: "earth", zoneId: "chennai", position: [-102, 0, -34] },
        PHASE13Y_PROTECTED_ZONES
      ).clear
    ).toBe(false);
    expect(
      isPlacementProtectedClear(
        { environment: "earth", zoneId: "tn", position: [-24, 0, 4] },
        PHASE13Y_PROTECTED_ZONES
      ).clear
    ).toBe(false);
  });

  it("auto-scales unnormalized extreme assets, scores biomes deterministically, and tracks real load telemetry", () => {
    const giantRockScale = computeSafeModelScale([555.28, 274.32, 279.11], "rock_terrain", 1.0);
    expect(giantRockScale).toBeLessThan(0.02);
    expect(giantRockScale * 555.28).toBeCloseTo(3.2, 1);

    expect(hashString13Y("tn_test")).toBe(hashString13Y("tn_test"));
    expect(
      scoreAssetForArchetype("Coconut Palm Tree", "trees_vegetation", "flora", "coastal")
    ).toBeGreaterThan(
      scoreAssetForArchetype("Coconut Palm Tree", "trees_vegetation", "flora", "desert")
    );

    const tracker = new AssetLoadTracker();
    tracker.setEnvironment("moon:lunar_central");
    tracker.registerExpected(["/a.glb", "/b.glb"]);
    expect(tracker.snapshot().progressPct).toBe(0);
    tracker.markLoading("/a.glb");
    tracker.markLoaded("/a.glb");
    expect(tracker.snapshot().loaded).toBe(1);
    expect(tracker.snapshot().progressPct).toBe(50);
    tracker.markFailed("/b.glb");
    expect(tracker.snapshot().failed).toBe(1);
    expect(tracker.snapshot().progressPct).toBe(100);
  });
});
