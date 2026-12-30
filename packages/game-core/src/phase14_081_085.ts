/**
 * PHASE 14 — BATCH 17 (PHASES 081–085): LOSH STORY, MEMORY, HIDDEN CHAPTERS, INVESTIGATIONS & MYSTERIES
 * - Phase 081: LOSH Relationship Story (preserves City School first meeting)
 * - Phase 082: Character Memory System
 * - Phase 083: Hidden Story Chapters
 * - Phase 084: Multi-Part Investigations
 * - Phase 085: Long-Running Mysteries
 */

export interface LoshChapterDef {
  stage: number;
  title: string;
  location: string;
  dialogue: string;
}

export const LOSH_RELATIONSHIP_CHAPTERS: LoshChapterDef[] = [
  { stage: 1, title: "City School Courtyard", location: "Chennai City School", dialogue: "LOSH: 'Good luck with the rocket tests, Rex!'" },
  { stage: 2, title: "Observatory Star-Chart", location: "Lunar Observatory", dialogue: "LOSH: 'I charted the Taurus pulsar you spotted.'" },
  { stage: 3, title: "Bio-Dome Lantern Walk", location: "Polar Research Base", dialogue: "LOSH: 'Even on the Moon, this garden feels like home.'" },
];

export interface CharacterMemoryDef {
  id: string;
  character: "Dr. Mitu" | "Gautham" | "LOSH";
  eventTag: string;
  responseLine: string;
}

export const CHARACTER_MEMORY_TRIGGERS: CharacterMemoryDef[] = [
  { id: "mem_mitu_lab", character: "Dr. Mitu", eventTag: "Completed Isotope Assay", responseLine: "Dr. Mitu: 'Your isotope samples cut our fuel synthesis time in half!'" },
  { id: "mem_gautham_ops", character: "Gautham", eventTag: "Synced 500-Part Manifest", responseLine: "Gautham: 'Every crate from Wildarion HQ is accounted for, Rex.'" },
  { id: "mem_losh_stars", character: "LOSH", eventTag: "Shared Star-Chart", responseLine: "LOSH: 'I still keep the constellation sketch from City School.'" },
];

export interface HiddenChapterDef {
  id: string;
  title: string;
  unlockRequirement: string;
}

export const HIDDEN_STORY_CHAPTERS: HiddenChapterDef[] = [
  { id: "hid_freq", title: "The Quiet Frequency", unlockRequirement: "Alien Signal Triangulation" },
  { id: "hid_shackleton", title: "Architects of Shackleton", unlockRequirement: "Deep Ice Vein Survey" },
];

export interface InvestigationStepDef {
  step: 1 | 2 | 3;
  phaseName: string;
  detail: string;
}

export const MULTI_PART_INVESTIGATION: InvestigationStepDef[] = [
  { step: 1, phaseName: "Evidence Gathering", detail: "Recover flight recorder from Surveyor-9 Wreck" },
  { step: 2, phaseName: "Clue Analysis", detail: "Cross-check magnetic anomaly with Dr. Mitu" },
  { step: 3, phaseName: "Final Conclusion", detail: "Confirm ancient lunar core resonance" },
];

export interface LongMysteryClueDef {
  id: string;
  world: "Earth" | "Moon" | "Deep Space";
  clueTitle: string;
}

export const LONG_RUNNING_MYSTERY_CLUES: LongMysteryClueDef[] = [
  { id: "mys_earth", world: "Earth", clueTitle: "Chennai Coastal Geomagnetic Spike" },
  { id: "mys_moon", world: "Moon", clueTitle: "Mare Imbrium Sub-Surface Echo" },
  { id: "mys_space", world: "Deep Space", clueTitle: "Proxima Beacon Carrier Alignment" },
];

export interface MoonBatch17State {
  loshStage: number;
  recordedMemoryIds: string[];
  unlockedHiddenChapterIds: string[];
  investigationStep: 1 | 2 | 3;
  investigationSolved: boolean;
  discoveredMysteryClueIds: string[];
  narrativeXp: number;
}

export function createInitialMoonBatch17State(): MoonBatch17State {
  return {
    loshStage: 1,
    recordedMemoryIds: [],
    unlockedHiddenChapterIds: [],
    investigationStep: 1,
    investigationSolved: false,
    discoveredMysteryClueIds: [],
    narrativeXp: 0,
  };
}

export function advanceLoshChapter(state: MoonBatch17State) {
  if (state.loshStage >= LOSH_RELATIONSHIP_CHAPTERS.length) return { ok: false, next: state };
  return {
    ok: true,
    next: {
      ...state,
      loshStage: state.loshStage + 1,
      narrativeXp: state.narrativeXp + 130,
    },
  };
}

export function recordCharacterMemory(state: MoonBatch17State, memoryId: string) {
  const mem = CHARACTER_MEMORY_TRIGGERS.find((m) => m.id === memoryId);
  if (!mem || state.recordedMemoryIds.includes(memoryId)) return { ok: false, next: state };
  return {
    ok: true,
    memory: mem,
    next: {
      ...state,
      recordedMemoryIds: [...state.recordedMemoryIds, memoryId],
      narrativeXp: state.narrativeXp + 90,
    },
  };
}

export function unlockHiddenChapter(state: MoonBatch17State, chapterId: string) {
  const ch = HIDDEN_STORY_CHAPTERS.find((c) => c.id === chapterId);
  if (!ch || state.unlockedHiddenChapterIds.includes(chapterId)) return { ok: false, next: state };
  return {
    ok: true,
    chapter: ch,
    next: {
      ...state,
      unlockedHiddenChapterIds: [...state.unlockedHiddenChapterIds, chapterId],
      narrativeXp: state.narrativeXp + 180,
    },
  };
}

export function advanceInvestigation(state: MoonBatch17State) {
  if (state.investigationSolved) return { ok: false, next: state };
  if (state.investigationStep < 3) {
    return {
      ok: true,
      solved: false,
      next: {
        ...state,
        investigationStep: (state.investigationStep + 1) as 1 | 2 | 3,
        narrativeXp: state.narrativeXp + 110,
      },
    };
  }
  return {
    ok: true,
    solved: true,
    next: {
      ...state,
      investigationSolved: true,
      narrativeXp: state.narrativeXp + 220,
    },
  };
}

export function discoverMysteryClue(state: MoonBatch17State, clueId: string) {
  const clue = LONG_RUNNING_MYSTERY_CLUES.find((c) => c.id === clueId);
  if (!clue || state.discoveredMysteryClueIds.includes(clueId)) return { ok: false, next: state };
  return {
    ok: true,
    clue,
    next: {
      ...state,
      discoveredMysteryClueIds: [...state.discoveredMysteryClueIds, clueId],
      narrativeXp: state.narrativeXp + 150,
    },
  };
}
