import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const MANIFEST_PATH = path.resolve(__dirname, "../../../apps/web/public/assets/sketchfab/sketchfab_asset_manifest.json");
const BATCH_STATUS_PATH = path.resolve(__dirname, "../../../apps/web/public/assets/sketchfab/phase13t_batch_status.json");

describe("Phase 13T — Sketchfab 1,500-Model Manifest & 15-Batch Integrity", () => {
  it("contains exactly 1,500 unique UIDs split evenly into 15 batches of 100", () => {
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
    expect(manifest.assets).toHaveLength(1500);
    expect(manifest.targetTotal).toBe(1500);

    const uids = new Set<string>();
    const perBatch = new Map<number, number>();
    for (const a of manifest.assets) {
      expect(a.sketchfabUid).toBeTruthy();
      expect(uids.has(a.sketchfabUid), `duplicate UID ${a.sketchfabUid}`).toBe(false);
      uids.add(a.sketchfabUid);
      expect(a.originalModelUrl).toMatch(/^https:\/\/sketchfab\.com\//);
      expect(a.batchNumber).toBeGreaterThanOrEqual(1);
      expect(a.batchNumber).toBeLessThanOrEqual(15);
      perBatch.set(a.batchNumber, (perBatch.get(a.batchNumber) ?? 0) + 1);
    }

    expect(uids.size).toBe(1500);
    expect(perBatch.size).toBe(15);
    for (let b = 1; b <= 15; b++) {
      expect(perBatch.get(b), `batch ${b} size`).toBe(100);
    }
  });

  it("tracks all 15 batches honestly in phase13t_batch_status.json", () => {
    const status = JSON.parse(fs.readFileSync(BATCH_STATUS_PATH, "utf8"));
    expect(status.batches).toHaveLength(15);
    expect(status.totals.curatedTotal).toBe(1500);
    expect(status.totals.duplicateUids).toBe(0);
    expect(status.totals.invalidGlbs).toBe(0);
    const sumTarget = status.batches.reduce((s: number, b: { target: number }) => s + b.target, 0);
    expect(sumTarget).toBe(1500);
  });
});
