import { describe, expect, it } from "vitest";
import {
  BOT_VIPE_UPGRADES,
  BUSINESS_CATALOG,
  calculateLevelFromXp,
  canCookRecipe,
  createInitialAliens,
  ENTERABLE_INTERIORS,
  generateExpeditionSites,
  generateInfiniteMission,
  generateRoomCode,
  getZoneAtPosition,
  HOME_STYLES,
  isValidRoomCode,
  LIVING_NPCS,
  LUNAR_EVENTS,
  PARK_RIDES,
  PET_CATALOG,
  PLANETARY_DESTINATIONS,
  RECIPES,
  RESTAURANT_UPGRADES,
  STORY_CHAPTERS,
  WILDLIFE_PHOTO_TARGETS,
} from "./index";

describe("game-core", () => {
  it("computes player levels from XP", () => {
    expect(calculateLevelFromXp(0)).toBe(1);
    expect(calculateLevelFromXp(99)).toBe(1);
    expect(calculateLevelFromXp(100)).toBe(2);
    expect(calculateLevelFromXp(400)).toBe(3);
  });

  it("validates recipe ingredients accurately", () => {
    const dosa = RECIPES.find((r) => r.id === "lunar_masala_dosa")!;
    expect(canCookRecipe(dosa, { starlight_rice: 1, moon_curry_leaves: 1 }).ok).toBe(false);
    expect(canCookRecipe(dosa, { starlight_rice: 1, moon_curry_leaves: 1 }).missing).toEqual(["crater_onion"]);
    expect(
      canCookRecipe(dosa, { starlight_rice: 2, moon_curry_leaves: 1, crater_onion: 1 }).ok
    ).toBe(true);
  });

  it("generates and validates MP-XXXXXX room codes", () => {
    const code = generateRoomCode();
    expect(isValidRoomCode(code)).toBe(true);
    expect(isValidRoomCode("MP-12345")).toBe(false);
    expect(isValidRoomCode("INVALID")).toBe(false);
  });

  it("resolves lunar world zones and initializes 5 alien types", () => {
    expect(getZoneAtPosition(0, -7).id).toBe("kitchen");
    expect(getZoneAtPosition(18, -4).id).toBe("greenhouse");
    expect(getZoneAtPosition(-18, -4).id).toBe("supply_station");
    expect(getZoneAtPosition(18, 18).id).toBe("alien_territory");
    expect(getZoneAtPosition(0, 18).id).toBe("crater");

    const aliens = createInitialAliens();
    expect(aliens.length).toBeGreaterThanOrEqual(24);
    expect(new Set(aliens.map((a) => a.type)).size).toBe(5);
  });

  it("generates seeded infinite missions and defines living NPCs, events & upgrades", () => {
    const m1 = generateInfiniteMission(101);
    const m2 = generateInfiniteMission(101);
    const m3 = generateInfiniteMission(202);
    expect(m1.id).toBe(m2.id);
    expect(m1.rewardXp).toBeGreaterThan(0);
    expect(m1.rewardCoins).toBeGreaterThan(0);
    expect(m3.id).not.toBe(m1.id);
    expect(LIVING_NPCS.length).toBe(8);
    expect(LUNAR_EVENTS.length).toBe(10);
    expect(RESTAURANT_UPGRADES.length).toBe(4);
  });

  it("provides Phase 8 park rides, pets, homes & deterministic expedition caves", () => {
    expect(PARK_RIDES.length).toBe(10);
    expect(PET_CATALOG.length).toBe(8);
    expect(HOME_STYLES.length).toBe(6);
    const e1 = generateExpeditionSites(2026);
    const e2 = generateExpeditionSites(2026);
    expect(e1.length).toBe(6);
    expect(e1[0].pos).toEqual(e2[0].pos);
    expect(e1.some((s) => s.grantsPetSpeciesId === "pet_dragon")).toBe(true);
  });

  it("provides Phase 9E-9H interiors, wildlife photo album, story chapters & businesses", () => {
    expect(ENTERABLE_INTERIORS.length).toBe(6);
    expect(WILDLIFE_PHOTO_TARGETS.length).toBe(8);
    expect(STORY_CHAPTERS.length).toBe(5);
    expect(BUSINESS_CATALOG.length).toBe(4);
  });

  it("provides planetary exploration destinations & Bot Vipe upgrades", () => {
    expect(PLANETARY_DESTINATIONS.length).toBe(7);
    expect(BOT_VIPE_UPGRADES.length).toBe(3);
  });
});
