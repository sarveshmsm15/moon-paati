/**
 * PHASE 14 — BATCH 13 (PHASES 061–065): NESTS, PEACEFUL ALIENS, LANGUAGE DECODING, ALIEN TECH & AI INTEL
 * - Phase 061: Alien Nest Investigation
 * - Phase 062: Non-Hostile Alien Research
 * - Phase 063: Alien Language Decoding
 * - Phase 064: Alien Technology Collection
 * - Phase 065: Enemy Intelligence System
 */

export interface AlienNestSiteDef {
  id: string;
  name: string;
  pos: [number, number, number];
  hazardType: string;
  sampleName: string;
}

export const ALIEN_NEST_SITES: AlienNestSiteDef[] = [
  { id: "nest_chrysalis", name: "Cryo-Chrysalis Hive", pos: [-142, 0, -56], hazardType: "Spore Mist", sampleName: "Chrysalis Resin" },
  { id: "nest_basalt", name: "Basalt Spore Cavern", pos: [144, 0, -52], hazardType: "Thermal Vent", sampleName: "Mycelial Core" },
];

export interface PeacefulAlienDef {
  id: string;
  name: string;
  pos: [number, number, number];
  behavior: string;
  colorHex: string;
}

export const PEACEFUL_ALIEN_SPECIES: PeacefulAlienDef[] = [
  { id: "peace_jelly", name: "Lumina Jelly Floaters", pos: [-44, 0, -124], behavior: "Passive Bioluminescent Drift", colorHex: "#2DD4BF" },
  { id: "peace_grazer", name: "Harmonic Regolith Grazers", pos: [46, 0, -128], behavior: "Mineral Resonance Feeding", colorHex: "#60A5FA" },
];

export interface AlienGlyphDef {
  id: string;
  symbolName: string;
  pos: [number, number, number];
  translatedWord: string;
}

export const ALIEN_GLYPH_TABLETS: AlienGlyphDef[] = [
  { id: "gly_orbit", symbolName: "Glyph Alpha", pos: [-24, 0, 134], translatedWord: "ORBIT" },
  { id: "gly_synth", symbolName: "Glyph Beta", pos: [0, 0, 136], translatedWord: "SYNTHESIS" },
  { id: "gly_return", symbolName: "Glyph Gamma", pos: [24, 0, 134], translatedWord: "RETURN" },
];

export interface AlienTechArtifactDef {
  id: string;
  name: string;
  pos: [number, number, number];
  upgradeEffect: string;
}

export const ALIEN_TECH_ARTIFACTS: AlienTechArtifactDef[] = [
  { id: "tech_thruster", name: "Phase-Shift Thruster Coil", pos: [-74, 0, 144], upgradeEffect: "+12% Suit Jet Efficiency" },
  { id: "tech_shield", name: "Resonant Shield Matrix", pos: [74, 0, 144], upgradeEffect: "+15% Radiation & Impact Absorption" },
];

export type EnemyAwarenessLevel = "Unaware" | "Suspicious" | "Investigating" | "Tactical Alert";

export const ENEMY_AWARENESS_LEVELS: EnemyAwarenessLevel[] = [
  "Unaware",
  "Suspicious",
  "Investigating",
  "Tactical Alert",
];

export interface MoonBatch13State {
  investigatedNestIds: string[];
  studiedPeacefulIds: string[];
  decodedGlyphIds: string[];
  collectedTechIds: string[];
  enemyAwareness: EnemyAwarenessLevel;
  xenobiologyXp: number;
}

export function createInitialMoonBatch13State(): MoonBatch13State {
  return {
    investigatedNestIds: [],
    studiedPeacefulIds: [],
    decodedGlyphIds: [],
    collectedTechIds: [],
    enemyAwareness: "Unaware",
    xenobiologyXp: 0,
  };
}

export function investigateAlienNest(state: MoonBatch13State, nestId: string) {
  const nest = ALIEN_NEST_SITES.find((n) => n.id === nestId);
  if (!nest || state.investigatedNestIds.includes(nestId)) return { ok: false, next: state };
  return {
    ok: true,
    nest,
    next: {
      ...state,
      investigatedNestIds: [...state.investigatedNestIds, nestId],
      xenobiologyXp: state.xenobiologyXp + 160,
    },
  };
}

export function studyPeacefulAlien(state: MoonBatch13State, speciesId: string) {
  const sp = PEACEFUL_ALIEN_SPECIES.find((p) => p.id === speciesId);
  if (!sp || state.studiedPeacefulIds.includes(speciesId)) return { ok: false, next: state };
  return {
    ok: true,
    species: sp,
    next: {
      ...state,
      studiedPeacefulIds: [...state.studiedPeacefulIds, speciesId],
      xenobiologyXp: state.xenobiologyXp + 120,
    },
  };
}

export function decodeAlienGlyph(state: MoonBatch13State, glyphId: string) {
  const gly = ALIEN_GLYPH_TABLETS.find((g) => g.id === glyphId);
  if (!gly || state.decodedGlyphIds.includes(glyphId)) return { ok: false, next: state };
  return {
    ok: true,
    glyph: gly,
    next: {
      ...state,
      decodedGlyphIds: [...state.decodedGlyphIds, glyphId],
      xenobiologyXp: state.xenobiologyXp + 100,
    },
  };
}

export function collectAlienTech(state: MoonBatch13State, techId: string) {
  const tech = ALIEN_TECH_ARTIFACTS.find((t) => t.id === techId);
  if (!tech || state.collectedTechIds.includes(techId)) return { ok: false, next: state };
  return {
    ok: true,
    tech,
    next: {
      ...state,
      collectedTechIds: [...state.collectedTechIds, techId],
      xenobiologyXp: state.xenobiologyXp + 200,
    },
  };
}

export function setEnemyAwareness(state: MoonBatch13State, level: EnemyAwarenessLevel): MoonBatch13State {
  return { ...state, enemyAwareness: level };
}
