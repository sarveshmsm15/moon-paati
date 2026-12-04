import { describe, expect, it } from "vitest";
import {
  calculateLevelFromXp,
  canCookRecipe,
  generateRoomCode,
  isValidRoomCode,
  RECIPES,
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
});
