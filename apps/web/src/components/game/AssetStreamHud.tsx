"use client";

import React, { useEffect, useState } from "react";
import { GLOBAL_ASSET_TRACKER, type AssetLoadTelemetrySnapshot } from "@moon-paati/game-core";

/**
 * Real-time asset streaming indicator driven by GLOBAL_ASSET_TRACKER.
 * Displays actual loaded / queued / failed counts — hides automatically once idle.
 */
export default function AssetStreamHud({ label }: { label?: string }) {
  const [snap, setSnap] = useState<AssetLoadTelemetrySnapshot>(() =>
    GLOBAL_ASSET_TRACKER.snapshot()
  );
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (label) GLOBAL_ASSET_TRACKER.setEnvironment(label.toLowerCase());
    const unsub = GLOBAL_ASSET_TRACKER.subscribe((next) => {
      setSnap(next);
      if (next.loading > 0) setDismissed(false);
    });
    setSnap(GLOBAL_ASSET_TRACKER.snapshot());
    return unsub;
  }, [label]);

  useEffect(() => {
    if (snap.queued > 0 && snap.loading === 0 && snap.progressPct >= 100) {
      const tm = setTimeout(() => setDismissed(true), 2200);
      return () => clearTimeout(tm);
    }
  }, [snap.queued, snap.loading, snap.progressPct]);

  if (dismissed || snap.queued === 0 || (snap.loading === 0 && snap.progressPct >= 100 && snap.failed === 0)) {
    return null;
  }

  return (
    <div
      className="pointer-events-none fixed bottom-[calc(env(safe-area-inset-bottom)+10.4rem)] left-1/2 -translate-x-1/2 sm:bottom-16 sm:left-4 sm:translate-x-0 lg:bottom-auto lg:left-1/2 lg:-translate-x-1/2 lg:top-14 z-40 rounded-full border border-sky-400/40 bg-slate-950/85 px-3 py-1 text-[10px] font-medium text-sky-100 backdrop-blur-md shadow-lg whitespace-nowrap"
      role="status"
      aria-live="polite"
    >
      <span>
        Streaming {label ?? snap.environment}: {snap.loaded}/{snap.queued} ({snap.progressPct}%)
      </span>
      {snap.failed > 0 && (
        <span className="ml-2 text-amber-300">• {snap.failed} deferred</span>
      )}
    </div>
  );
}
