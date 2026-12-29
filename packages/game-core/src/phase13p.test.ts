import { describe, expect, it } from "vitest";
import { INDIA_REGIONS_36 } from "./indiaWorld";
import { REGIONAL_EXPEDITIONS_36, TOTAL_REQUIRED_COMPONENTS } from "./phase13n";
import {
  DR_MITU_GAUTHAM_DIALOGUES,
  GAUTHAM_OFFICE_SCHEDULE,
  REGIONAL_WORLD_CATALOG_36,
  getGauthamScheduleEntry,
} from "./phase13p";

describe("Phase 13P — 36 Regional Worlds, Field Officers, HQ Schedule & Dialogues", () => {
  it("provides a complete playable world configuration for every single one of the 36 INDIA_REGIONS_36 IDs", () => {
    expect(INDIA_REGIONS_36).toHaveLength(36);
    const greetings = new Set<string>();
    const roadStyles = new Set<string>();
    const totalSites = new Set<string>();
    let quotaSum = 0;

    for (const reg of INDIA_REGIONS_36) {
      const cfg = REGIONAL_WORLD_CATALOG_36[reg.id];
      expect(cfg, `missing world config for ${reg.id}`).toBeDefined();
      expect(cfg.regionId).toBe(reg.id);
      expect(cfg.displayName).toBe(reg.name);
      expect(cfg.destinations).toHaveLength(3);
      expect(cfg.resourceSiteIds).toHaveLength(2);
      expect(cfg.optionalActivities).toHaveLength(2);
      expect(cfg.landmarkTitle.length).toBeGreaterThan(2);
      expect(cfg.landmarkFile.endsWith(".glb")).toBe(true);
      expect(cfg.secondaryBuildingFile.endsWith(".glb")).toBe(true);
      expect(cfg.tertiaryBuildingFile.endsWith(".glb")).toBe(true);
      expect(cfg.vegetationFile.endsWith(".glb")).toBe(true);
      expect(cfg.npcProfile.modelPath.startsWith("/models/")).toBe(true);
      expect(cfg.npcProfile.greeting).toContain(reg.name);

      greetings.add(cfg.npcProfile.greeting);
      roadStyles.add(cfg.roadStyle);
      for (const sid of cfg.resourceSiteIds) totalSites.add(sid);

      const exp = REGIONAL_EXPEDITIONS_36.find((e) => e.regionId === reg.id);
      expect(exp).toBeDefined();
      quotaSum += exp!.totalQuota;
    }

    expect(greetings.size).toBe(36);
    expect(roadStyles.size).toBeGreaterThanOrEqual(5);
    expect(totalSites.size).toBe(72);
    expect(quotaSum).toBe(TOTAL_REQUIRED_COMPONENTS);
  });

  it("covers all 24 hours with Gautham's PA office schedule and preserves valid HQ locations", () => {
    expect(GAUTHAM_OFFICE_SCHEDULE.length).toBeGreaterThanOrEqual(5);
    for (let h = 0; h < 24; h++) {
      const entry = getGauthamScheduleEntry(h);
      expect(entry.location.length).toBeGreaterThan(4);
      expect(entry.activity.length).toBeGreaterThan(10);
    }
  });

  it("provides progress-aware Dr. Mitu ↔ Gautham HQ dialogues preserving sibling canon", () => {
    expect(DR_MITU_GAUTHAM_DIALOGUES).toHaveLength(3);
    const completeLines = DR_MITU_GAUTHAM_DIALOGUES[2].lines.map((l) => l.text).join(" ");
    expect(completeLines.toLowerCase()).toContain("brother");
  });
});
