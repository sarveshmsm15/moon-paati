"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useGLTF } from "@react-three/drei";
import { Volume2, VolumeX } from "lucide-react";
import {
  INITIAL_INTRO_TASKS,
  computeRealLoadProgress,
  resolveIntroPhase,
  type IntroAssetTask,
  type IntroPhase,
} from "@moon-paati/game-core";
import { getAssetPath } from "@/lib/assetPath";
import { INTRO_AUDIO } from "@/components/intro/introAudio";

const IntroMoonScene = dynamic(
  () => import("@/components/intro/introMoonScene").then((m) => m.IntroMoonScene),
  { ssr: false }
);

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function CinematicIntro({
  onEnter,
}: {
  onEnter: () => void;
}) {
  const [tasks, setTasks] = useState<IntroAssetTask[]>(() =>
    INITIAL_INTRO_TASKS.map((t) => ({ ...t }))
  );
  const [elapsedSec, setElapsedSec] = useState(0);
  const [skipped, setSkipped] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.36);
  const [prepStage, setPrepStage] = useState("Initializing orbital renderer...");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [hasWebGL, setHasWebGL] = useState(true);
  const [retryTick, setRetryTick] = useState(0);

  const elapsedRef = useRef(0);
  const prevPhaseRef = useRef<IntroPhase | null>(null);
  const moonReadyFiredRef = useRef(false);

  const loadState = useMemo(() => computeRealLoadProgress(tasks), [tasks]);
  const phase: IntroPhase = useMemo(
    () =>
      resolveIntroPhase({
        elapsedSec,
        loadPct: loadState.pct,
        skipped,
        reducedMotion,
      }),
    [elapsedSec, loadState.pct, skipped, reducedMotion]
  );

  // Mark individual real bootstrap milestone loaded/failed
  const updateTask = useCallback((id: string, patch: Partial<Pick<IntroAssetTask, "loaded" | "failed">>) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
    );
  }, []);

  const handleMoonReady = useCallback(() => {
    if (moonReadyFiredRef.current) return;
    moonReadyFiredRef.current = true;
    updateTask("moon_webgl", { loaded: true, failed: false });
  }, [updateTask]);

  // Detect accessibility preference, viewport compactness & WebGL capability once on mount
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.("change", onMq);

    const checkCompact = () => setIsCompact(window.innerWidth < 820 || window.innerHeight < 500);
    checkCompact();
    window.addEventListener("resize", checkCompact);

    const supported = detectWebGLSupport();
    setHasWebGL(supported);
    if (!supported) {
      updateTask("moon_webgl", { loaded: true, failed: false });
    }

    return () => {
      mq.removeEventListener?.("change", onMq);
      window.removeEventListener("resize", checkCompact);
    };
  }, [updateTask]);

  // Real bootstrap asset loading (zero fake progress timer; populates HTTP & Drei caches once)
  useEffect(() => {
    let active = true;
    setTasks(INITIAL_INTRO_TASKS.map((t) => ({ ...t })));
    moonReadyFiredRef.current = false;

    const loadImage = (id: string, relPath: string) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => { if (active) updateTask(id, { loaded: true, failed: false }); };
      img.onerror = () => { if (active) updateTask(id, { failed: true }); };
      img.src = getAssetPath(relPath);
    };

    const loadFetchWarm = async (id: string, relPath: string, preloadGltf = false) => {
      try {
        const url = getAssetPath(relPath);
        const res = await fetch(url, { cache: "force-cache" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        // Consume body so browser commits entry cleanly to cache for EarthWorldScene / Phase13YAssetCluster
        await res.arrayBuffer();
        if (preloadGltf) {
          useGLTF.preload(url);
        }
        if (active) updateTask(id, { loaded: true, failed: false });
      } catch {
        if (active) updateTask(id, { failed: true });
      }
    };

    // 1. Display typography
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => { if (active) updateTask("fonts", { loaded: true, failed: false }); })
        .catch(() => { if (active) updateTask("fonts", { loaded: true, failed: false }); });
    } else {
      updateTask("fonts", { loaded: true, failed: false });
    }

    // 2. Real lunar PBR maps (reused directly by the 3D intro Moon)
    loadImage("moon_surface", "/images/user_moon_surface.jpg");
    loadImage("moon_normal", "/images/user_moon_normal.jpg");

    // 3. Open-world placement manifest, Rex hero rig & essential starting-chapter Earth GLBs
    //    (preloaded in parallel into HTTP + Drei cache before ENTER THE EXPEDITION enables)
    void loadFetchWarm("world_placements", "/assets/sketchfab/phase13y_world_placements.json");
    const essentialEarthModels = [
      "/models/ec3_lp_man.glb",
      "/models/ec5_dr_scp.glb",
      "/models/ec5_school.glb",
      "/models/ec4_shopping_center.glb",
      "/models/ec5_hospital.glb",
      "/models/ec5_museum.glb",
      "/models/ec_palm_tree.glb",
      "/models/ec3_taxi.glb",
      "/models/ec2_city_bus.glb",
      "/models/in_auto_rickshaw.glb",
      "/models/in_house_old.glb",
      "/models/in_chai_corner.glb",
      "/models/ec3_apartments.glb",
      "/models/ws_rocket.glb",
    ];
    (async () => {
      let doneCount = 0;
      setPrepStage(`Preloading Rex & Chennai landmarks (0/${essentialEarthModels.length})`);
      await Promise.allSettled(
        essentialEarthModels.map(async (rel) => {
          try {
            const url = getAssetPath(rel);
            const res = await fetch(url, { cache: "force-cache" });
            if (res.ok) {
              await res.arrayBuffer();
              useGLTF.preload(url);
            }
          } catch {
            // recover gracefully if an optional prop fails
          } finally {
            doneCount += 1;
            if (active) {
              setPrepStage(`Preloading Rex & Chennai landmarks (${doneCount}/${essentialEarthModels.length})`);
            }
          }
        })
      );
      if (active) {
        setPrepStage("All starting-world assets ready");
        updateTask("rex_model", { loaded: true, failed: false });
      }
    })();

    // Safety net ONLY if software/headless WebGL takes extra time to signal first frame
    const webglGuard = window.setTimeout(() => {
      if (active && !moonReadyFiredRef.current && !detectWebGLSupport()) {
        updateTask("moon_webgl", { loaded: true, failed: false });
      }
    }, 6000);

    return () => {
      active = false;
      window.clearTimeout(webglGuard);
    };
  }, [retryTick, updateTask]);

  // Smooth rAF timeline clock driving the 15s signature opening
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
      last = now;
      elapsedRef.current += dt;
      setElapsedSec(elapsedRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Unlock subtle procedural intro audio on first user gesture & clean up on unmount
  useEffect(() => {
    const onUnlock = () => {
      INTRO_AUDIO.unlock();
      INTRO_AUDIO.setMuted(muted);
    };
    window.addEventListener("pointerdown", onUnlock, { once: true });
    window.addEventListener("keydown", onUnlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", onUnlock);
      window.removeEventListener("keydown", onUnlock);
      INTRO_AUDIO.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync mute state
  useEffect(() => {
    INTRO_AUDIO.setMuted(muted);
  }, [muted]);

  // Trigger restrained cinematic sound cue on each phase transition
  useEffect(() => {
    if (prevPhaseRef.current === phase) return;
    prevPhaseRef.current = phase;
    if (phase === "blade") INTRO_AUDIO.playCue("impact");
    else if (phase === "studio") INTRO_AUDIO.playCue("studio");
    else if (phase === "moon") INTRO_AUDIO.playCue("moon");
    else if (phase === "title") INTRO_AUDIO.playCue("title");
    else if (phase === "ready") INTRO_AUDIO.playCue("ready");
  }, [phase]);

  // Expose lightweight QA telemetry hook on window for automated screenshot verification
  useEffect(() => {
    (window as unknown as { __MP_INTRO_13AC__?: Record<string, unknown> }).__MP_INTRO_13AC__ = {
      phase,
      elapsedSec: Number(elapsedSec.toFixed(2)),
      loadPct: loadState.pct,
      skipped,
      reducedMotion,
      hasCriticalFailure: loadState.hasCriticalFailure,
      failedLabels: loadState.failedLabels,
    };
  }, [phase, elapsedSec, loadState, skipped, reducedMotion]);

  const handleEnter = () => {
    if (!loadState.allSettled || exiting) return;
    INTRO_AUDIO.unlock();
    INTRO_AUDIO.playCue("enter");
    setExiting(true);
    window.setTimeout(() => onEnter(), 460);
  };

  const handleSkip = () => {
    INTRO_AUDIO.unlock();
    setSkipped(true);
  };

  // Orbital SVG progress geometry (minimal metallic ring with champagne-gold leading pip)
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - loadState.pct / 100);
  const pipAngleRad = (-90 + (loadState.pct / 100) * 360) * (Math.PI / 180);
  const pipX = 72 + Math.cos(pipAngleRad) * radius;
  const pipY = 72 + Math.sin(pipAngleRad) * radius;

  const showStudio = phase === "studio";
  const showTitle = phase === "title" || phase === "loading" || phase === "ready";
  const showLoader = phase === "loading";
  const showReady = phase === "ready";
  const showSkip = !skipped && phase !== "blade" && phase !== "ready" && !reducedMotion;

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#020305] text-white overflow-hidden select-none transition-opacity duration-500 ease-out"
      style={{
        height: "100dvh",
        opacity: exiting ? 0 : 1,
      }}
    >
      {/* Real 3D Rotating Lunar Scene */}
      {hasWebGL ? (
        <IntroMoonScene
          phase={phase}
          elapsedRef={elapsedRef}
          reducedMotion={reducedMotion}
          isCompact={isCompact}
          onReady={handleMoonReady}
        />
      ) : (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0"
          style={{
            background:
              "radial-gradient(circle at 52% 48%, rgba(212,216,224,0.16) 0%, rgba(16,20,28,0.6) 36%, #020305 70%)",
          }}
        />
      )}

      {/* Subtle cinema radial vignette so foreground silver typography stays razor-sharp */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, transparent 28%, rgba(2,3,5,0.68) 82%, rgba(2,3,5,0.94) 100%)",
        }}
      />

      {/* 0–2s: Signature razor-thin metallic light blade */}
      {phase === "blade" && !reducedMotion && (
        <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center overflow-hidden">
          <div className="mp-light-blade" />
          <div className="mp-blade-ambient" />
        </div>
      )}

      {/* 2–4s: WILDARION TECHNOLOGIES PRESENTS */}
      <div
        aria-hidden={!showStudio}
        className={`fixed inset-0 z-20 flex flex-col items-center justify-center px-6 text-center transition-all duration-1000 ease-out ${showStudio ? "opacity-100 scale-100" : "opacity-0 scale-[0.985] pointer-events-none"
          }`}
      >
        <div className={showStudio ? "mp-studio-reveal" : ""}>
          <div
            className="mp-metal-studio uppercase font-medium"
            style={{
              fontFamily: '"Cinzel", "Times New Roman", serif',
              fontSize: "clamp(1.85rem, 6.2vw, 4.35rem)",
              letterSpacing: "0.34em",
              paddingLeft: "0.34em",
            }}
          >
            WILDARION
          </div>
          <div
            className="mt-3 sm:mt-4 uppercase font-normal"
            style={{
              color: "#d8c39b",
              fontSize: "clamp(0.62rem, 1.4vw, 0.84rem)",
              letterSpacing: "0.46em",
              paddingLeft: "0.46em",
              textShadow: "0 1px 18px rgba(216,195,155,0.18)",
            }}
          >
            TECHNOLOGIES PRESENTS
          </div>
        </div>
      </div>

      {/* 7–15s: MOON PAATI metallic 3D-feel title lockup + Orbital real loader + Entry CTA */}
      <div
        aria-hidden={!showTitle}
        className={`fixed inset-0 z-20 flex flex-col items-center justify-between py-10 sm:py-14 px-6 text-center transition-opacity duration-1000 ease-out ${showTitle ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
      >
        <div className="h-4" aria-hidden="true" />

        {/* Centered physical metallic title resting cleanly with the rotating 3D Moon */}
        <div
          className={`relative flex flex-col items-center px-6 py-4 transition-transform duration-1000 ease-out ${showLoader || showReady ? "-translate-y-4 sm:-translate-y-6" : "translate-y-0"
            }`}
        >
          {/* Feather-soft dark cinema scrim so silver letters & gold subtitle stay crisp over sunlit lunar craters */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-10 -inset-y-5 -z-10"
            style={{
              background:
                "radial-gradient(ellipse at 50% 50%, rgba(2,3,5,0.62) 0%, rgba(2,3,5,0.28) 54%, transparent 78%)",
            }}
          />
          <h1
            className={`mp-metal-title uppercase font-semibold leading-none ${showTitle && !reducedMotion ? "mp-title-sweep" : ""
              }`}
            style={{
              fontFamily: '"Cinzel", "Times New Roman", serif',
              fontSize: "clamp(2.2rem, 8.2vw, 6.25rem)",
              letterSpacing: "0.22em",
              paddingLeft: "0.22em",
            }}
          >
            MOON PAATI
          </h1>
          <p
            className="mt-3 sm:mt-4 uppercase font-medium"
            style={{
              color: "#ead8b6",
              fontSize: "clamp(0.62rem, 1.35vw, 0.82rem)",
              letterSpacing: "0.38em",
              paddingLeft: "0.38em",
              textShadow: "0 2px 16px rgba(0,0,0,0.98), 0 0 8px rgba(0,0,0,0.85)",
            }}
          >
            REX: EARTH-TO-MOON ADVENTURE
          </p>
        </div>

        {/* Bottom-centered orbital real progress indicator OR final entry trigger */}
        <div className="w-full max-w-md min-h-[168px] flex flex-col items-center justify-end">
          {showLoader && (
            <div className="flex flex-col items-center gap-3">
              <div className="relative w-[108px] h-[108px] sm:w-[124px] sm:h-[124px] rounded-full bg-[#020305]/50 backdrop-blur-[2px]">
                <svg viewBox="0 0 144 144" className="w-full h-full -rotate-0">
                  <circle
                    cx="72"
                    cy="72"
                    r={radius}
                    fill="none"
                    stroke="rgba(226,232,240,0.12)"
                    strokeWidth="1.2"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r={radius}
                    fill="none"
                    stroke="url(#mpOrbitGrad)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    transform="rotate(-90 72 72)"
                    style={{ transition: "stroke-dashoffset 280ms ease-out" }}
                  />
                  {loadState.pct > 0 && loadState.pct < 100 && (
                    <circle
                      cx={pipX}
                      cy={pipY}
                      r="2.8"
                      fill="#e5cfab"
                    />
                  )}
                  <defs>
                    <linearGradient id="mpOrbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#94a3b8" />
                      <stop offset="55%" stopColor="#f1f5f9" />
                      <stop offset="100%" stopColor="#d8c39b" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-mono text-xs sm:text-sm tracking-[0.2em] text-[#e2e8f0] tabular-nums">
                    {loadState.pct}%
                  </span>
                </div>
              </div>

              <div className="uppercase tracking-[0.34em] text-[10px] sm:text-[11px] text-[#cbd5e1]/85 font-normal">
                {loadState.hasCriticalFailure
                  ? "ASSET INITIALIZATION INCOMPLETE"
                  : prepStage.toUpperCase()}
              </div>

              {loadState.hasCriticalFailure && (
                <div className="flex flex-col items-center gap-2 pt-1">
                  <p className="text-[10px] text-[#d8c39b]/90 font-mono">
                    Failed: {loadState.failedLabels.join(", ")}
                  </p>
                  <button
                    type="button"
                    onClick={() => setRetryTick((r) => r + 1)}
                    className="px-4 py-1.5 rounded-full border border-[#d8c39b]/50 text-[10px] uppercase tracking-[0.28em] text-[#e5cfab] hover:bg-white/5 cursor-pointer transition"
                  >
                    Retry Loading
                  </button>
                </div>
              )}
            </div>
          )}

          {showReady && (
            <div className="flex flex-col items-center gap-4 animate-[fadeIn_700ms_ease-out]">
              <div className="h-[1px] w-16 bg-gradient-to-r from-transparent via-[#d8c39b]/75 to-transparent" />
              <div
                className="uppercase tracking-[0.36em] text-[10px] sm:text-[11px] font-normal"
                style={{ color: "#ead8b6", textShadow: "0 2px 14px rgba(0,0,0,0.98)" }}
              >
                YOUR EXPEDITION BEGINS NOW
              </div>
              <button
                type="button"
                onClick={handleEnter}
                className="mp-enter-btn group relative px-8 sm:px-11 py-3.5 uppercase text-[11px] sm:text-xs tracking-[0.34em] text-[#f8fafc] font-medium cursor-pointer"
              >
                <span className="relative z-10">ENTER THE EXPEDITION</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Audio mute & volume controls (bottom-left) */}
      <div className="fixed bottom-5 left-5 z-30 flex items-center gap-2 rounded-full border border-white/15 bg-black/50 backdrop-blur-md px-2.5 py-1.5">
        <button
          type="button"
          aria-label={muted ? "Unmute Intro Audio" : "Mute Intro Audio"}
          onClick={() => {
            INTRO_AUDIO.unlock();
            setMuted((m) => !m);
          }}
          className="text-white/75 hover:text-white transition cursor-pointer"
        >
          {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>
        <input
          type="range"
          aria-label="Intro Soundtrack Volume"
          min={0}
          max={1}
          step={0.05}
          value={muted ? 0 : volume}
          onChange={(e) => {
            const v = Number(e.target.value);
            INTRO_AUDIO.unlock();
            setVolume(v);
            setMuted(v === 0);
            INTRO_AUDIO.setVolume(v);
          }}
          className="w-16 sm:w-20 accent-[#e5cfab] cursor-pointer"
        />
      </div>

      {/* Discreet Skip Intro option (appears strictly after studio reveal begins) */}
      {showSkip && (
        <button
          type="button"
          onClick={handleSkip}
          className="fixed bottom-5 right-5 z-30 px-3.5 py-1.5 rounded-full border border-white/15 bg-black/40 text-[9px] sm:text-[10px] uppercase tracking-[0.28em] text-white/60 hover:text-[#e5cfab] hover:border-[#d8c39b]/50 transition cursor-pointer"
        >
          Skip Intro
        </button>
      )}
    </div>
  );
}
