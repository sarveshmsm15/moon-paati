import { describe, expect, it } from "vitest";
import {
  CRAFTING_RECIPES,
  EXPANSION_ACHIEVEMENTS,
  LUNAR_RACE_TRACK,
  canCraftRecipe,
} from "./milestones7to9";

describe("Milestones 7-9: crafting, racing, and achievements", () => {
  it("contains crafting recipes, 6 race checkpoints, and expansion achievements", () => {
    expect(CRAFTING_RECIPES.length).toBeGreaterThanOrEqual(5);
    expect(LUNAR_RACE_TRACK).toHaveLength(6);
    expect(EXPANSION_ACHIEVEMENTS.length).toBeGreaterThanOrEqual(8);
  });

  it("strictly validates crafting ingredient availability", () => {
    const goldRecipe = CRAFTING_RECIPES[0];
    expect(canCraftRecipe(goldRecipe, { gold_ore: 1 }).ok).toBe(false);
    expect(canCraftRecipe(goldRecipe, { gold_ore: 2 }).ok).toBe(true);
  });
});
