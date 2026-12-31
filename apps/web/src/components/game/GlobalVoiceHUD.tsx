"use client";

import React, { useEffect, useState } from "react";
import { EARTH_VOICE_ENGINE, type VoiceEngineHUDState } from "@/lib/earthVoiceSystem";

/**
 * PHASE 20 — Box-Free Global Voice Subtitle Overlay
 * - Renders clean, centered, shadow-backed subtitles across Earth, Moon, Launch Pad & Orbit.
 * - Never draws a dark card/box, never blocks pointer input, and stays clear of mobile joysticks.
 */
export function GlobalVoiceHUD() {
  const [hud, setHud] = useState<VoiceEngineHUDState | null>(null);

  useEffect(() => {
    const unlockOnGesture = () => EARTH_VOICE_ENGINE.unlock();
    window.addEventListener("pointerdown", unlockOnGesture, { once: true, passive: true });
    window.addEventListener("keydown", unlockOnGesture, { once: true, passive: true });
    const unsub = EARTH_VOICE_ENGINE.subscribe((state) => {
      setHud(state);
    });
    return () => {
      window.removeEventListener("pointerdown", unlockOnGesture);
      window.removeEventListener("keydown", unlockOnGesture);
      unsub();
    };
  }, []);

  if (!hud || !hud.settings.subtitlesEnabled || !hud.activeSubtitle) {
    return null;
  }

  const sub = hud.activeSubtitle;

  return (
    <div
      data-testid="global-voice-subtitle"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[132px] sm:bottom-24 z-40 flex flex-col items-center px-4 text-center select-none"
    >
      <span
        style={{ color: sub.accentHex, textShadow: "0 2px 6px rgba(0,0,0,0.95)" }}
        className="text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.18em]"
      >
        {sub.speakerLabel}
      </span>
      <p
        style={{ textShadow: "0 2px 8px rgba(0,0,0,0.98), 0 0 2px rgba(0,0,0,0.95)" }}
        className="mt-0.5 max-w-2xl text-xs sm:text-sm md:text-base font-semibold text-white leading-snug"
      >
        {sub.text}
      </p>
    </div>
  );
}
