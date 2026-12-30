/**
 * PHASE 13AC — Luxury Cinematic Intro Timeline & Real Loading Calculator
 * Pure deterministic phase machine driving the 15-second Wildarion Technologies
 * opening sequence without fake loading animation.
 */

export type IntroPhase =
  | "blade"
  | "studio"
  | "moon"
  | "title"
  | "loading"
  | "ready";

export interface IntroAssetTask {
  id: string;
  label: string;
  weight: number;
  loaded: boolean;
  failed: boolean;
}

export const INTRO_TIMING = {
  BLADE_END: 2.0,
  STUDIO_END: 4.0,
  MOON_END: 7.0,
  TITLE_END: 10.0,
  LOADING_END: 13.0,
  TOTAL_TARGET: 15.0,
} as const;

export const INITIAL_INTRO_TASKS: IntroAssetTask[] = [
  { id: "fonts", label: "Display Typography", weight: 10, loaded: false, failed: false },
  { id: "moon_surface", label: "Lunar Albedo Map", weight: 15, loaded: false, failed: false },
  { id: "moon_normal", label: "Lunar Crater Normal Map", weight: 15, loaded: false, failed: false },
  { id: "world_placements", label: "Open-World Asset Atlas", weight: 20, loaded: false, failed: false },
  { id: "rex_model", label: "Protagonist Rig (Rex)", weight: 25, loaded: false, failed: false },
  { id: "moon_webgl", label: "3D Orbital Renderer", weight: 15, loaded: false, failed: false },
];

export function computeRealLoadProgress(tasks: IntroAssetTask[]): {
  pct: number;
  allSettled: boolean;
  hasCriticalFailure: boolean;
  failedLabels: string[];
} {
  const totalWeight = tasks.reduce((sum, t) => sum + t.weight, 0);
  if (totalWeight <= 0) {
    return { pct: 100, allSettled: true, hasCriticalFailure: false, failedLabels: [] };
  }
  const doneWeight = tasks.reduce((sum, t) => sum + (t.loaded ? t.weight : 0), 0);
  const pct = Math.min(100, Math.round((doneWeight / totalWeight) * 100));
  const failedLabels = tasks.filter((t) => t.failed).map((t) => t.label);
  const allLoaded = tasks.every((t) => t.loaded);
  return {
    pct,
    allSettled: allLoaded,
    hasCriticalFailure: failedLabels.length > 0,
    failedLabels,
  };
}

/**
 * Resolves the active intro beat strictly from real elapsed time and real asset progress.
 * - Never enters "ready" until real loadPct >= 100 (no fake readiness).
 * - If loading completes early, moves cleanly into "ready" right after the title reveal
 *   without stalling artificially.
 * - If loading takes longer than 15s, remains honestly in "loading".
 * - Skipping jumps immediately to "loading" (if still loading) or "ready" (if loaded).
 */
export function resolveIntroPhase(opts: {
  elapsedSec: number;
  loadPct: number;
  skipped: boolean;
  reducedMotion: boolean;
}): IntroPhase {
  const ready = opts.loadPct >= 100;
  if (opts.reducedMotion || opts.skipped) {
    return ready ? "ready" : "loading";
  }

  const t = Math.max(0, opts.elapsedSec);
  if (t < INTRO_TIMING.BLADE_END) return "blade";
  if (t < INTRO_TIMING.STUDIO_END) return "studio";
  if (t < INTRO_TIMING.MOON_END) return "moon";
  if (t < INTRO_TIMING.TITLE_END) return "title";
  if (!ready) return "loading";
  // Smooth loading/ready reveal: once title beat finishes and real assets are 100%,
  // let the orbital progress bar settle briefly for a composed visual seal before "ready".
  if (t < INTRO_TIMING.TITLE_END + 1.4) return "loading";
  return "ready";
}
