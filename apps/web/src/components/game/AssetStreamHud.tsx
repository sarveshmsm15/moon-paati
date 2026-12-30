"use client";

import { useEffect } from "react";
import { GLOBAL_ASSET_TRACKER } from "@moon-paati/game-core";

/**
 * Silent asset telemetry subscriber.
 * Essential starting-world assets are preloaded during CinematicIntro before entry,
 * and distant regions stream silently in the background without cluttering gameplay.
 */
export default function AssetStreamHud({ label }: { label?: string }) {
  useEffect(() => {
    if (label) GLOBAL_ASSET_TRACKER.setEnvironment(label.toLowerCase());
  }, [label]);

  return null;
}
