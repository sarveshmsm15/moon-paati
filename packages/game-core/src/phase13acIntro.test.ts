import { describe, expect, it } from "vitest";
import {
  INITIAL_INTRO_TASKS,
  computeRealLoadProgress,
  resolveIntroPhase,
} from "./phase13acIntro";

describe("Phase 13AC — Luxury Cinematic Intro State Machine", () => {
  it("computes real loading percentage strictly from task completion and flags failures honestly", () => {
    const start = computeRealLoadProgress(INITIAL_INTRO_TASKS);
    expect(start.pct).toBe(0);
    expect(start.allSettled).toBe(false);
    expect(start.hasCriticalFailure).toBe(false);

    const partial = INITIAL_INTRO_TASKS.map((t) =>
      t.id === "fonts" || t.id === "moon_surface" ? { ...t, loaded: true } : t
    );
    expect(computeRealLoadProgress(partial).pct).toBe(25);

    const failed = INITIAL_INTRO_TASKS.map((t) =>
      t.id === "rex_model" ? { ...t, failed: true } : { ...t, loaded: true }
    );
    const res = computeRealLoadProgress(failed);
    expect(res.pct).toBe(75);
    expect(res.allSettled).toBe(false);
    expect(res.hasCriticalFailure).toBe(true);
    expect(res.failedLabels).toEqual(["Protagonist Rig (Rex)"]);

    const allDone = INITIAL_INTRO_TASKS.map((t) => ({ ...t, loaded: true }));
    expect(computeRealLoadProgress(allDone).pct).toBe(100);
    expect(computeRealLoadProgress(allDone).allSettled).toBe(true);
  });

  it("progresses through the 15s signature beats and never fakes readiness", () => {
    expect(resolveIntroPhase({ elapsedSec: 0.5, loadPct: 100, skipped: false, reducedMotion: false })).toBe("blade");
    expect(resolveIntroPhase({ elapsedSec: 2.5, loadPct: 100, skipped: false, reducedMotion: false })).toBe("studio");
    expect(resolveIntroPhase({ elapsedSec: 5.0, loadPct: 100, skipped: false, reducedMotion: false })).toBe("moon");
    expect(resolveIntroPhase({ elapsedSec: 8.5, loadPct: 100, skipped: false, reducedMotion: false })).toBe("title");
    // Stays honestly on loading even past 15s if real assets are not ready
    expect(resolveIntroPhase({ elapsedSec: 18.0, loadPct: 80, skipped: false, reducedMotion: false })).toBe("loading");
    // Enters ready once title beat finished, seal window passed, and assets reached 100%
    expect(resolveIntroPhase({ elapsedSec: 12.2, loadPct: 100, skipped: false, reducedMotion: false })).toBe("ready");
  });

  it("respects skip-intro and reduced-motion while still blocking entry until assets are ready", () => {
    expect(resolveIntroPhase({ elapsedSec: 2.2, loadPct: 40, skipped: true, reducedMotion: false })).toBe("loading");
    expect(resolveIntroPhase({ elapsedSec: 2.2, loadPct: 100, skipped: true, reducedMotion: false })).toBe("ready");
    expect(resolveIntroPhase({ elapsedSec: 0.1, loadPct: 60, skipped: false, reducedMotion: true })).toBe("loading");
    expect(resolveIntroPhase({ elapsedSec: 0.1, loadPct: 100, skipped: false, reducedMotion: true })).toBe("ready");
  });
});
