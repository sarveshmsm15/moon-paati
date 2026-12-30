import { describe, expect, it } from "vitest";
import {
  ALIEN_GLYPH_TABLETS,
  ALIEN_NEST_SITES,
  ALIEN_TECH_ARTIFACTS,
  PEACEFUL_ALIEN_SPECIES,
  collectAlienTech,
  createInitialMoonBatch13State,
  decodeAlienGlyph,
  investigateAlienNest,
  setEnemyAwareness,
  studyPeacefulAlien,
} from "./phase14_061_065";

describe("Phase 14 Batch 13 (Phases 061–065): Nests, Peaceful Aliens, Glyphs, Tech & AI Intel", () => {
  it("defines nests, peaceful species, glyph tablets, and alien tech artifacts", () => {
    expect(ALIEN_NEST_SITES.length).toBe(2);
    expect(PEACEFUL_ALIEN_SPECIES.length).toBe(2);
    expect(ALIEN_GLYPH_TABLETS.length).toBe(3);
    expect(ALIEN_TECH_ARTIFACTS.length).toBe(2);
  });

  it("supports nest investigation, peaceful study, glyph decoding, tech collection, and AI awareness", () => {
    let state = createInitialMoonBatch13State();

    state = investigateAlienNest(state, "nest_chrysalis").next;
    expect(state.investigatedNestIds).toContain("nest_chrysalis");

    state = studyPeacefulAlien(state, "peace_jelly").next;
    expect(state.studiedPeacefulIds).toContain("peace_jelly");

    state = decodeAlienGlyph(state, "gly_orbit").next;
    expect(state.decodedGlyphIds).toContain("gly_orbit");

    state = collectAlienTech(state, "tech_thruster").next;
    expect(state.collectedTechIds).toContain("tech_thruster");

    state = setEnemyAwareness(state, "Investigating");
    expect(state.enemyAwareness).toBe("Investigating");
    expect(state.xenobiologyXp).toBe(580);
  });
});
