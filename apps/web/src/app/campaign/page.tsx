"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import type { LaunchCamMode } from "@/components/campaign/LaunchVfxScene";
import AssetStreamHud from "@/components/game/AssetStreamHud";
import { EARTH_VOICE_ENGINE } from "@/lib/earthVoiceSystem";

const LaunchVfxScene = dynamic(
  () => import("@/components/campaign/LaunchVfxScene").then((m) => m.LaunchVfxScene),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#030712] text-white/80 gap-2">
        <div className="w-8 h-8 rounded-full border-2 border-[#d4af37] border-t-transparent animate-spin" />
        <span className="text-xs font-mono uppercase tracking-widest text-[#d4af37]">
          Preparing Wildarion Launch Pad 3D Complex...
        </span>
      </div>
    ),
  }
);
const SpacecraftAssemblyCinematic = dynamic(
  () => import("@/components/earth/SpacecraftAssemblyCinematic"),
  { ssr: false }
);
import {
  EXPEDITION_STORAGE_KEY,
  FAULT_SCENARIOS_15,
  INITIAL_WILDARION_CAREER,
  LAUNCH_STAGES_20,
  QUALIFICATION_CHALLENGES_24,
  WILDARION_NPCS,
  canAuthorizeLaunch,
  canStartLaunch,
  getAstronautRank,
  migratePersistedExpedition,
  type CampaignLogEntry,
  type WildarionCareerState,
  type WildarionStageId,
} from "@moon-paati/game-core";
import { getAssetPath } from "@/lib/assetPath";
import { playSfx } from "@/lib/audio";
import { PHASE13Z_AUDIO } from "@/components/graphics/phase13zAudio";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Cpu,
  Radio,
  Rocket,
  Shield,
  Trophy,
  UserCheck,
  Wrench,
} from "lucide-react";

type CampaignTab = "recruitment" | "training" | "engineering" | "control" | "launch" | "log" | "trophies";

const STORAGE_KEY = "moonpaati_wildarion_v1";

function appendLog(
  logs: CampaignLogEntry[],
  kind: CampaignLogEntry["kind"],
  title: string,
  detail: string
): CampaignLogEntry[] {
  const entry: CampaignLogEntry = {
    id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    kind,
    title,
    detail,
  };
  return [entry, ...logs].slice(0, 40);
}

export default function WildarionCampaignPage() {
  const router = useRouter();
  const [showIntro, setShowIntro] = useState(true);
  const [tab, setTab] = useState<CampaignTab>("recruitment");
  const [stageFilter, setStageFilter] = useState<"all" | WildarionStageId>("all");
  const [career, setCareer] = useState<WildarionCareerState>(INITIAL_WILDARION_CAREER);
  const [launchStepIdx, setLaunchStepIdx] = useState(0);
  const [launchActive, setLaunchActive] = useState(false);
  const [launchCamMode, setLaunchCamMode] = useState<LaunchCamMode>("pad");
  const [fireDrillActive, setFireDrillActive] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [earthCertVerified, setEarthCertVerified] = useState(false);
  const [spacecraftGate, setSpacecraftGate] = useState<{ ok: boolean; reason?: string }>({
    ok: false,
    reason: "Complete the 500-component expedition & 7-stage assembly at Wildarion HQ (/earth).",
  });

  // Interactive Training Drill state
  const [activeDrillId, setActiveDrillId] = useState<string | null>(null);
  const [drillCursor, setDrillCursor] = useState(15);
  const [drillDir, setDrillDir] = useState<1 | -1>(1);
  const [drillHits, setDrillHits] = useState<number[]>([]);
  const [drillTargetCenter, setDrillTargetCenter] = useState(52);

  // Interactive Fault Diagnostic state
  const [inspectingFaultId, setInspectingFaultId] = useState<string | null>(null);
  const [faultErrorMsg, setFaultErrorMsg] = useState<string | null>(null);

  // Auto-Launch sequence toggle
  const [autoLaunch, setAutoLaunch] = useState(false);
  const [showAssemblyFilm, setShowAssemblyFilm] = useState(false);

  // Load persisted career state safely + check Rex's Earth Flight Certificate
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<WildarionCareerState>;
        setCareer((prev) => ({ ...prev, ...parsed }));
      }
      const earthSaved = JSON.parse(
        localStorage.getItem("moonpaati_earth_rex_v1") ??
        localStorage.getItem("moonpaati_earth_losh_v1") ??
        "null"
      );
      if (earthSaved?.certEarned) {
        setEarthCertVerified(true);
      }
      const rawExp = JSON.parse(localStorage.getItem(EXPEDITION_STORAGE_KEY) ?? "null");
      setSpacecraftGate(canStartLaunch(migratePersistedExpedition(rawExp)));
    } catch {
      // ignore storage errors
    }
  }, []);

  // Animate Training Drill cursor smoothly when a drill is active
  useEffect(() => {
    if (!activeDrillId) return;
    const id = setInterval(() => {
      setDrillCursor((prev) => {
        const next = prev + drillDir * 3.4;
        if (next >= 96) {
          setDrillDir(-1);
          return 96;
        }
        if (next <= 4) {
          setDrillDir(1);
          return 4;
        }
        return next;
      });
    }, 30);
    return () => clearInterval(id);
  }, [activeDrillId, drillDir]);

  const persistCareer = (updater: (prev: WildarionCareerState) => WildarionCareerState) => {
    setCareer((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const rank = useMemo(
    () => getAstronautRank(career.passedChallengeIds.length, career.arrivedOnMoon),
    [career.passedChallengeIds.length, career.arrivedOnMoon]
  );

  const launchGate = useMemo(() => canAuthorizeLaunch(career), [career]);

  useEffect(() => {
    const onUnlock = () => {
      PHASE13Z_AUDIO.unlock();
      PHASE13Z_AUDIO.startAmbience("launch");
    };
    window.addEventListener("pointerdown", onUnlock, { once: true });
    window.addEventListener("keydown", onUnlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", onUnlock);
      window.removeEventListener("keydown", onUnlock);
      PHASE13Z_AUDIO.startAmbience("silent");
    };
  }, []);

  useEffect(() => {
    const step = LAUNCH_STAGES_20[launchStepIdx]?.step ?? 0;
    if (tab === "launch" && step >= 10) {
      PHASE13Z_AUDIO.playCue("ignition");
    }
  }, [tab, launchStepIdx]);

  // Auto-advance launch sequence when autoLaunch is enabled
  useEffect(() => {
    if (!autoLaunch || tab !== "launch" || !launchGate.ready) return;
    if (launchStepIdx >= LAUNCH_STAGES_20.length - 1) {
      setAutoLaunch(false);
      return;
    }
    const timer = setTimeout(() => {
      const nextIdx = launchStepIdx + 1;
      setLaunchStepIdx(nextIdx);
      if (nextIdx >= 11) setLaunchCamMode("follow");
      else if (nextIdx >= 9) setLaunchCamMode("tower");
    }, 1500);
    return () => clearTimeout(timer);
  }, [autoLaunch, tab, launchStepIdx, launchGate.ready]);

  const filteredChallenges = useMemo(
    () =>
      QUALIFICATION_CHALLENGES_24.filter(
        (c) => stageFilter === "all" || c.stage === stageFilter
      ),
    [stageFilter]
  );

  const runChallengeAttempt = (challengeId: string, simulatedScore: number) => {
    const def = QUALIFICATION_CHALLENGES_24.find((c) => c.id === challengeId);
    if (!def) return;
    const passed = simulatedScore >= def.minScore;
    playSfx(passed ? "success" : "error");
    if (passed) {
      EARTH_VOICE_ENGINE.dispatchCommand("launch.complete_qualification", { locationName: def.title });
    } else {
      EARTH_VOICE_ENGINE.dispatchCommand("launch.start_training", { locationName: def.title });
    }
    persistCareer((prev) => ({
      ...prev,
      totalAttempts: prev.totalAttempts + 1,
      challengeScores: {
        ...prev.challengeScores,
        [def.id]: Math.max(prev.challengeScores[def.id] ?? 0, simulatedScore),
      },
      passedChallengeIds:
        passed && !prev.passedChallengeIds.includes(def.id)
          ? [...prev.passedChallengeIds, def.id]
          : prev.passedChallengeIds,
      failedChallengeIds:
        !passed && !prev.failedChallengeIds.includes(def.id)
          ? [...prev.failedChallengeIds, def.id]
          : prev.failedChallengeIds,
      missionLog: appendLog(
        prev.missionLog,
        passed ? "PASS" : "FAIL",
        `${passed ? "Passed" : "Failed"}: ${def.title}`,
        `Score ${simulatedScore}% (required ${def.minScore}%). ${passed ? def.bonusPerk : def.failureRisk}`
      ),
    }));
  };

  const resolveFault = (faultId: string) => {
    const def = FAULT_SCENARIOS_15.find((f) => f.id === faultId);
    if (!def) return;
    playSfx("success");
    EARTH_VOICE_ENGINE.dispatchCommand("launch.fault_repaired", { faultName: def.title });
    persistCareer((prev) => ({
      ...prev,
      activeFaultIds: prev.activeFaultIds.filter((id) => id !== faultId),
      resolvedFaultIds: prev.resolvedFaultIds.includes(faultId)
        ? prev.resolvedFaultIds
        : [...prev.resolvedFaultIds, faultId],
      missionLog: appendLog(
        prev.missionLog,
        "REPAIR",
        `Cleared ${def.code}: ${def.title}`,
        def.correctiveAction
      ),
    }));
  };

  const injectFault = (faultId: string) => {
    const def = FAULT_SCENARIOS_15.find((f) => f.id === faultId);
    if (!def) return;
    playSfx("error");
    EARTH_VOICE_ENGINE.dispatchCommand("launch.fault_detected", { faultName: def.title });
    persistCareer((prev) => ({
      ...prev,
      activeFaultIds: prev.activeFaultIds.includes(faultId)
        ? prev.activeFaultIds
        : [...prev.activeFaultIds, faultId],
      missionLog: appendLog(
        prev.missionLog,
        "FAULT",
        `Alert ${def.code}: ${def.title}`,
        def.symptom
      ),
    }));
  };

  const advanceLaunchStage = () => {
    if (!launchGate.ready) {
      playSfx("error");
      return;
    }
    playSfx("click");
    if (launchStepIdx >= LAUNCH_STAGES_20.length - 1) {
      EARTH_VOICE_ENGINE.dispatchCommand("launch.start_countdown");
      persistCareer((prev) => ({
        ...prev,
        launchCount: prev.launchCount + 1,
        lunarQualified: true,
        arrivedOnMoon: true,
        missionLog: appendLog(
          prev.missionLog,
          "LAUNCH",
          "Orbital Insertion — Trans-Lunar Trajectory Set",
          "WILDARION SPACES rocket reached lunar orbit. Complete Orbit checks to descend to Moon World!"
        ),
      }));
      playSfx("success");
      router.push("/orbit");
      return;
    }
    EARTH_VOICE_ENGINE.dispatchCommand("launch.complete_stage", { launchStage: launchStepIdx + 1 });
    setLaunchStepIdx((i) => i + 1);
  };

  // Opening Cinematic Splash
  if (showIntro) {
    return (
      <main className="min-h-[100svh] bg-[#040812] text-white relative overflow-hidden flex items-center justify-center px-5">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: `url(${getAssetPath("/images/hero-moon-crystal.jpg")})` }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#040812]/90 via-[#040812]/60 to-[#040812]"
        />
        <div className="relative z-10 max-w-3xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#d4af37]/50 bg-[#d4af37]/10 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#f3d98b]">
            WILDARION SPACES PRESENTS
          </div>
          <h1 className="text-5xl sm:text-7xl font-extrabold italic uppercase tracking-tight leading-[1.02]">
            MOON PAATI
          </h1>
          <p className="text-base sm:text-xl text-slate-300 font-light tracking-wide">
            Every journey begins with a challenge.
          </p>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
            Lunar Exploration Programme — Candidate Selection Begins. Complete astronaut training,
            diagnose spacecraft faults, clear Mission Control, and earn your launch to the Moon.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-3">
            <button
              type="button"
              onClick={() => {
                playSfx("click");
                setShowIntro(false);
              }}
              className="px-8 py-3.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#f59e0b] text-[#0b0e14] font-bold text-xs sm:text-sm uppercase tracking-[0.12em] flex items-center gap-2 hover:brightness-110 transition cursor-pointer shadow-xl"
            >
              Enter Wildarion Facility <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              href="/earth"
              className="px-6 py-3.5 rounded-full border border-sky-400/45 bg-sky-500/15 hover:bg-sky-500/25 text-xs sm:text-sm font-semibold uppercase tracking-[0.1em] text-sky-200 transition"
            >
              ← Earth World
            </Link>
            <Link
              href="/play?mode=solo"
              className="px-7 py-3.5 rounded-full border border-white/25 bg-white/5 hover:bg-white/15 text-xs sm:text-sm font-semibold uppercase tracking-[0.1em] transition"
            >
              Skip to Moon World
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const currentLaunchStage = LAUNCH_STAGES_20[launchStepIdx];
  const currentSpeaker = WILDARION_NPCS.find((n) => n.id === currentLaunchStage.speakerId);

  return (
    <main className="fixed inset-0 bg-[#030712] text-slate-100 overflow-hidden">
      {/* 3D Spacecraft Assembly Film Replay */}
      {showAssemblyFilm && (
        <SpacecraftAssemblyCinematic
          onProceedToCampaign={() => setShowAssemblyFilm(false)}
          onClose={() => setShowAssemblyFilm(false)}
        />
      )}

      {/* FULL-SCREEN 3D WILDARION SPACES CAMPUS (scene-by-scene camera + 360° hand orbit) */}
      <div className="absolute inset-0 z-0">
        <LaunchVfxScene
          activeScene={tab === "trophies" ? "recruitment" : tab}
          launchStep={tab === "launch" ? currentLaunchStage.step : fireDrillActive ? 11 : 1}
          hasEngineFault={career.activeFaultIds.includes("flt_engine_start")}
          hasElectricalFault={career.activeFaultIds.includes("flt_electrical")}
          hasActiveFire={fireDrillActive || career.activeFaultIds.includes("flt_abort_seq")}
          camMode={launchCamMode}
          windStrength={career.activeFaultIds.includes("flt_weather_hold") ? 1.8 : 0.7}
        />
      </div>

      {/* FLOATING TOP GAME HUD */}
      <div className="pointer-events-none fixed top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto rounded-2xl border border-slate-700/60 bg-[#070d1c]/90 backdrop-blur-xl px-4 py-2.5 shadow-2xl">
          <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#d4af37]">
            WILDARION SPACES • Earth Facility
          </div>
          <div className="text-sm sm:text-base font-extrabold uppercase tracking-tight">
            {career.astronautName} <span className="text-slate-400 text-xs font-semibold">({rank.title})</span>
          </div>
          <div className="text-[10px] text-slate-300 flex flex-wrap items-center gap-2">
            <span>
              Passed {career.passedChallengeIds.length}/24 • Readiness{" "}
              <span className={launchGate.ready ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>
                {launchGate.readinessPct}%
              </span>
            </span>
            {earthCertVerified && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[9px] font-bold uppercase">
                Earth Cert ✓
              </span>
            )}
            {spacecraftGate.ok ? (
              <>
                <span className="px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/50 text-sky-200 text-[9px] font-bold uppercase">
                  Spacecraft 500/500 • 7/7 ✓
                </span>
                <button
                  type="button"
                  data-testid="campaign-replay-assembly-btn"
                  onClick={() => setShowAssemblyFilm(true)}
                  className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/45 text-amber-200 text-[9px] font-bold hover:bg-amber-500/35 cursor-pointer"
                >
                  🎬 Assembly Film
                </button>
              </>
            ) : (
              <Link
                href="/earth"
                title={spacecraftGate.reason}
                className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/45 text-amber-200 text-[9px] font-bold hover:bg-amber-500/35"
              >
                Assembly Incomplete → HQ
              </Link>
            )}
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          {(["pad", "tower", "follow", "wide", "free"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setLaunchCamMode(m)}
              className={`px-2.5 py-1.5 rounded-full uppercase font-bold text-[10px] border backdrop-blur-md cursor-pointer transition ${launchCamMode === m
                ? "bg-[#d4af37] text-black border-[#d4af37]"
                : "bg-[#070d1c]/80 text-slate-200 border-slate-600/70"
                }`}
            >
              {m}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              playSfx(fireDrillActive ? "success" : "error");
              setFireDrillActive((f) => !f);
            }}
            className={`px-3 py-1.5 rounded-full uppercase font-bold text-[10px] border backdrop-blur-md cursor-pointer transition ${fireDrillActive
              ? "bg-emerald-500 text-black border-emerald-400"
              : "bg-rose-600/80 text-white border-rose-400/70"
              }`}
          >
            {fireDrillActive ? "Extinguish ✓" : "Fire & Smoke"}
          </button>
          <button
            type="button"
            onClick={() => setPanelOpen((o) => !o)}
            className="px-3 py-1.5 rounded-full bg-slate-800/85 hover:bg-slate-700 border border-slate-500/60 text-[10px] font-bold uppercase tracking-wider cursor-pointer"
          >
            {panelOpen ? "Hide Panel" : "Show Panel"}
          </button>
          <Link
            href="/earth"
            className="px-3 py-1.5 rounded-full bg-sky-500/20 hover:bg-sky-500/35 backdrop-blur-md border border-sky-400/50 text-[10px] font-bold uppercase tracking-wider text-sky-200"
          >
            ← Earth HQ
          </Link>
          <Link
            href="/orbit"
            className="px-3 py-1.5 rounded-full bg-[#facc15]/20 hover:bg-[#facc15]/35 backdrop-blur-md border border-[#facc15]/60 text-[10px] font-bold uppercase tracking-wider text-[#fde68a]"
          >
            Ch.2 Orbit →
          </Link>
          <Link
            href="/play?mode=solo"
            className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-[10px] font-bold uppercase tracking-wider"
          >
            Moon World →
          </Link>
        </div>
      </div>

      {/* FLOATING RIGHT/BOTTOM SCENE DRAWER (naturally scrollable by touch & wheel!) */}
      <div
        className={`fixed bottom-16 right-3 left-3 sm:left-auto sm:w-[400px] lg:w-[440px] max-h-[54vh] sm:max-h-[68vh] z-20 rounded-2xl border border-slate-700/70 bg-[#070d1c]/90 backdrop-blur-xl shadow-2xl overflow-y-auto p-4 space-y-4 transition-all ${panelOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none translate-y-4"
          }`}
        style={{ WebkitOverflowScrolling: "touch", touchAction: "pan-y" }}
      >

        {/* TAB 1: RECRUITMENT & TEAM */}
        {tab === "recruitment" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-700/60 bg-[#0d1526] p-4 space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#d4af37]">
                Candidate Profile &amp; Suit Customisation
              </h2>
              <div className="space-y-3 text-xs">
                <label className="block">
                  <span className="text-slate-400 uppercase text-[10px] font-semibold">Astronaut Name</span>
                  <input
                    value={career.astronautName}
                    onChange={(e) => persistCareer((p) => ({ ...p, astronautName: e.target.value }))}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-black/40 border border-slate-600 text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-slate-400 uppercase text-[10px] font-semibold">Callsign Badge</span>
                  <input
                    value={career.badge}
                    maxLength={8}
                    onChange={(e) => persistCareer((p) => ({ ...p, badge: e.target.value.toUpperCase() }))}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-black/40 border border-slate-600 text-white"
                  />
                </label>
                <div>
                  <span className="text-slate-400 uppercase text-[10px] font-semibold">Helmet Style</span>
                  <div className="grid grid-cols-3 gap-2 mt-1">
                    {(["gold_visor", "clear_hud", "matte_stealth"] as const).map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => persistCareer((p) => ({ ...p, helmetStyle: h }))}
                        className={`px-2 py-2 rounded-lg border text-[10px] uppercase font-bold cursor-pointer ${career.helmetStyle === h
                          ? "bg-[#d4af37]/20 border-[#d4af37] text-[#f3d98b]"
                          : "bg-black/30 border-slate-700 text-slate-400"
                          }`}
                      >
                        {h.replace("_", " ")}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {WILDARION_NPCS.map((npc) => (
                <div key={npc.id} className="rounded-xl border border-slate-700/60 bg-[#0d1526] p-4 space-y-1">
                  <div className="text-[10px] uppercase font-bold text-[#d4af37]">{npc.role}</div>
                  <div className="text-sm font-bold">{npc.name}</div>
                  <div className="text-[11px] text-slate-400 italic">&ldquo;{npc.greeting}&rdquo;</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: 24 QUALIFICATION CHALLENGES */}
        {tab === "training" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {([
                { id: "all", label: "All 24" },
                { id: "selection", label: "Stage 1: Selection" },
                { id: "training", label: "Stage 2: Training" },
                { id: "engineering", label: "Stage 3: Engineering" },
                { id: "flight_qual", label: "Stage 4: Flight Qual" },
              ] as const).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStageFilter(s.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${stageFilter === s.id ? "bg-[#d4af37] text-black" : "bg-[#0d1526] text-slate-300 border border-slate-700"
                    }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {filteredChallenges.map((c) => {
                const passed = career.passedChallengeIds.includes(c.id);
                const best = career.challengeScores[c.id];
                const isDrilling = activeDrillId === c.id;
                return (
                  <div key={c.id} className="rounded-xl border border-slate-700/60 bg-[#0d1526] p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex justify-between text-[10px] font-bold uppercase">
                        <span className="text-slate-400">#{c.number} • {c.subsystemTested}</span>
                        <span className={passed ? "text-emerald-400" : "text-amber-400"}>
                          {passed ? `PASSED (${best}%)` : `MIN ${c.minScore}%`}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold mt-1">{c.title}</h3>
                      <p className="text-[11px] text-slate-400 mt-1">{c.objective}</p>
                    </div>

                    {isDrilling ? (
                      <div className="rounded-xl bg-black/50 border border-[#d4af37]/50 p-3 space-y-2.5">
                        <div className="flex justify-between text-[10px] font-bold uppercase text-[#d4af37]">
                          <span>Telemetry Lock ({drillHits.length}/3)</span>
                          <span>Target {c.minScore}%+</span>
                        </div>
                        <div className="relative h-5 rounded-full bg-slate-800 overflow-hidden border border-slate-600">
                          <div
                            className="absolute top-0 bottom-0 bg-emerald-500/35 border-x border-emerald-400"
                            style={{ left: `${drillTargetCenter - 12}%`, width: "24%" }}
                          />
                          <div
                            className="absolute top-0 bottom-0 w-1.5 bg-[#facc15] shadow-[0_0_8px_#facc15]"
                            style={{ left: `${drillCursor}%` }}
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const distFromCenter = Math.abs(drillCursor - drillTargetCenter);
                              const roundScore = Math.max(35, Math.round(100 - distFromCenter * 1.4));
                              const nextHits = [...drillHits, roundScore];
                              playSfx(roundScore >= c.minScore ? "success" : "click");
                              if (nextHits.length >= 3) {
                                const avg = Math.round(nextHits.reduce((a, b) => a + b, 0) / nextHits.length);
                                runChallengeAttempt(c.id, avg);
                                setActiveDrillId(null);
                                setDrillHits([]);
                              } else {
                                setDrillHits(nextHits);
                                setDrillTargetCenter(26 + ((c.number * 17 + nextHits.length * 23) % 48));
                              }
                            }}
                            className="flex-1 py-1.5 rounded-lg bg-[#d4af37] hover:bg-[#eab308] text-black text-[11px] font-extrabold uppercase cursor-pointer"
                          >
                            Lock Telemetry ({drillHits.length + 1}/3)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveDrillId(null);
                              setDrillHits([]);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-white/10 text-slate-300 text-[11px] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            playSfx("click");
                            setActiveDrillId(c.id);
                            setDrillHits([]);
                            setDrillCursor(15);
                            setDrillTargetCenter(50);
                          }}
                          className="flex-1 py-1.5 rounded-lg bg-emerald-600/80 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Start Interactive Drill
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: 15 FAULT SCENARIOS */}
        {tab === "engineering" && (
          <div className="space-y-3">
            {faultErrorMsg && (
              <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-400/60 text-rose-200 text-[11px] font-semibold">
                {faultErrorMsg}
              </div>
            )}
            {FAULT_SCENARIOS_15.map((f, idx) => {
              const active = career.activeFaultIds.includes(f.id);
              const isInspecting = inspectingFaultId === f.id;
              const decoyA = FAULT_SCENARIOS_15[(idx + 3) % FAULT_SCENARIOS_15.length].correctiveAction;
              const decoyB = FAULT_SCENARIOS_15[(idx + 7) % FAULT_SCENARIOS_15.length].correctiveAction;
              const options = [f.correctiveAction, decoyA, decoyB].sort((a, b) => a.localeCompare(b));
              return (
                <div
                  key={f.id}
                  className={`rounded-xl border p-4 space-y-2 ${active
                    ? f.severity === "CRITICAL"
                      ? "border-rose-500/70 bg-rose-950/25"
                      : "border-amber-500/60 bg-amber-950/20"
                    : "border-slate-700/60 bg-[#0d1526]"
                    }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase">
                    <span className="text-slate-300">{f.code} • {f.subsystem}</span>
                    <span className={active ? (f.severity === "CRITICAL" ? "text-rose-400" : "text-amber-300") : "text-emerald-400"}>
                      {active ? f.severity : "NOMINAL"}
                    </span>
                  </div>
                  <div className="text-sm font-bold">{f.title}</div>
                  <div className="text-[11px] text-slate-300">{f.symptom}</div>
                  <div className="text-[10px] text-slate-400">Cause: {f.likelyCause}</div>
                  {active ? (
                    isInspecting ? (
                      <div className="space-y-2 pt-1">
                        <div className="p-2 rounded-lg bg-black/40 border border-amber-400/40 text-[10px] text-amber-200">
                          Diagnostic Hint: {f.diagnosticHint}
                        </div>
                        {options.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              if (opt === f.correctiveAction) {
                                setFaultErrorMsg(null);
                                setInspectingFaultId(null);
                                resolveFault(f.id);
                              } else {
                                playSfx("error");
                                setFaultErrorMsg(`Incorrect procedure for ${f.code}: "${opt}" did not clear the ${f.subsystem} fault.`);
                              }
                            }}
                            className="w-full text-left px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-emerald-500/25 border border-slate-600 hover:border-emerald-400 text-[11px] font-semibold cursor-pointer"
                          >
                            Execute: {opt}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          playSfx("click");
                          setFaultErrorMsg(null);
                          setInspectingFaultId(f.id);
                        }}
                        className="w-full py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-[11px] font-bold cursor-pointer"
                      >
                        Diagnose &amp; Repair {f.code}
                      </button>
                    )
                  ) : (
                    <button
                      type="button"
                      onClick={() => injectFault(f.id)}
                      className="w-full py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-slate-700 text-slate-300 text-[11px] font-semibold cursor-pointer"
                    >
                      Simulate Fault
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 4: MISSION CONTROL */}
        {tab === "control" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-700/60 bg-[#0d1526] p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#d4af37] flex items-center gap-2">
                  <Cpu className="w-4 h-4" /> Flight Readiness Dashboard
                </h2>
                <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${launchGate.ready ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/50" : "bg-rose-500/20 text-rose-300 border border-rose-400/50"}`}>
                  {launchGate.ready ? "GO FOR LAUNCH" : "HOLD — ACTION REQUIRED"}
                </span>
              </div>
              <div className="h-3 rounded-full bg-black/60 overflow-hidden border border-slate-700">
                <div
                  className={`h-full transition-all ${launchGate.ready ? "bg-emerald-400" : "bg-amber-400"}`}
                  style={{ width: `${launchGate.readinessPct}%` }}
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {["ENGINES", "FUEL", "POWER", "WEATHER", "AVIONICS", "OXYGEN", "COMMS", "LANDING"].map((sys) => {
                  const hasFault = FAULT_SCENARIOS_15.some(
                    (f) => f.subsystem === sys && career.activeFaultIds.includes(f.id)
                  );
                  return (
                    <div
                      key={sys}
                      className={`p-3 rounded-xl border text-center font-bold ${hasFault
                        ? "bg-rose-500/15 border-rose-500/60 text-rose-300"
                        : "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
                        }`}
                    >
                      <div className="text-[10px] text-slate-400">{sys}</div>
                      <div>{hasFault ? "FAULT" : "NOMINAL"}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-700/60 bg-[#0d1526] p-4 space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Launch Gate Blockers
              </h3>
              <div className="text-xs text-slate-300 space-y-2">
                <div className="flex items-center justify-between">
                  <span>Training passed</span>
                  <span className={launchGate.passedCount >= launchGate.requiredMinPassed ? "text-emerald-400 font-bold" : "text-amber-300 font-bold"}>
                    {launchGate.passedCount}/{launchGate.requiredMinPassed} min
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Critical faults open</span>
                  <span className={launchGate.blockingFaults.length === 0 ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                    {launchGate.blockingFaults.length}
                  </span>
                </div>
                {launchGate.blockingFaults.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => resolveFault(b.id)}
                    className="w-full text-left px-3 py-2 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-200 text-[11px] hover:bg-rose-500/25 cursor-pointer"
                  >
                    Fix {b.code}: {b.title} →
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: 20-STAGE INTERACTIVE LAUNCH COMPLEX */}
        {tab === "launch" && (
          <div className="max-w-3xl mx-auto rounded-2xl border border-[#d4af37]/50 bg-[#0d1526] p-6 space-y-5 text-center">
            <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#d4af37]">
              WILDARION SPACES — LUNAR MISSION • STEP {currentLaunchStage.step}/20
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold uppercase">
              {currentLaunchStage.title}
            </h2>
            <div className="p-4 rounded-xl bg-black/40 border border-slate-700 text-sm">
              <div className="text-[10px] uppercase font-bold text-[#d4af37] mb-1">
                {currentSpeaker?.name ?? "Mission Control"}
              </div>
              <p className="italic text-slate-200">&ldquo;{currentLaunchStage.callout}&rdquo;</p>
            </div>
            <div className="h-2.5 rounded-full bg-black/60 overflow-hidden border border-slate-700">
              <div
                className="h-full bg-gradient-to-r from-[#d4af37] to-emerald-400 transition-all"
                style={{ width: `${((launchStepIdx + 1) / LAUNCH_STAGES_20.length) * 100}%` }}
              />
            </div>
            {!launchGate.ready ? (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/50 text-xs text-rose-200">
                Launch locked: pass at least {launchGate.requiredMinPassed} training sims and resolve {launchGate.blockingFaults.length} critical fault(s) in Engineering/Mission Control.
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setLaunchActive(true);
                    advanceLaunchStage();
                  }}
                  className="px-7 py-3 rounded-full bg-gradient-to-r from-[#d4af37] to-emerald-400 text-black font-extrabold uppercase tracking-wider text-xs sm:text-sm cursor-pointer hover:brightness-110"
                >
                  {launchActive || launchStepIdx > 0 ? currentLaunchStage.interactivePrompt : "Authorise Launch Sequence 🚀"}
                </button>
                {launchStepIdx < LAUNCH_STAGES_20.length - 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setLaunchActive(true);
                      setAutoLaunch((a) => !a);
                    }}
                    className={`px-4 py-3 rounded-full border text-xs font-bold uppercase tracking-wider cursor-pointer ${autoLaunch
                      ? "bg-amber-400/25 border-amber-400 text-amber-200"
                      : "bg-white/10 border-white/25 text-white hover:bg-white/20"
                      }`}
                  >
                    {autoLaunch ? "Pause Auto-Count" : "Auto-Advance"}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: MISSION LOG */}
        {tab === "log" && (
          <div className="rounded-2xl border border-slate-700/60 bg-[#0d1526] p-5 space-y-2.5">
            {career.missionLog.map((entry) => (
              <div key={entry.id} className="p-3 rounded-xl bg-black/35 border border-slate-800 flex items-start gap-3 text-xs">
                <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${entry.kind === "FAIL" || entry.kind === "FAULT" ? "text-rose-400" : entry.kind === "HOLD" ? "text-amber-400" : "text-emerald-400"}`} />
                <div>
                  <div className="font-bold">
                    <span className="text-slate-500 mr-2">{entry.timestamp}</span>
                    {entry.title}
                  </div>
                  <div className="text-slate-400 text-[11px]">{entry.detail}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 7: PHYSICAL TROPHY ROOM */}
        {tab === "trophies" && (
          <div className="rounded-2xl border border-[#d4af37]/40 bg-[#0d1526] p-5 space-y-3">
            <div className="text-[10px] font-bold uppercase tracking-widest text-[#d4af37]">
              Wildarion HQ • Trophy Room &amp; Career Honours
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              {[
                {
                  id: "tr_recruit",
                  title: "Astronaut Candidate Badge",
                  detail: `Issued to ${career.astronautName} (${career.badge})`,
                  unlocked: true,
                },
                {
                  id: "tr_train",
                  title: "Qualification Wing Medal",
                  detail: `Passed ${career.passedChallengeIds.length}/24 simulations`,
                  unlocked: career.passedChallengeIds.length >= 1,
                },
                {
                  id: "tr_fault",
                  title: "Chief Engineer Commendation",
                  detail: `Resolved ${career.resolvedFaultIds.length} critical fault(s)`,
                  unlocked: career.resolvedFaultIds.length >= 1,
                },
                {
                  id: "tr_launch",
                  title: "Falcon Launch Emblem",
                  detail: `Completed ${career.launchCount} launch sequence(s)`,
                  unlocked: career.launchCount >= 1,
                },
                {
                  id: "tr_moon",
                  title: "Lunar Surface Explorer Plaque",
                  detail: career.lunarQualified ? "Cleared for Moon Operations" : "Qualify & launch to unlock",
                  unlocked: career.lunarQualified || career.arrivedOnMoon,
                },
              ].map((tr) => (
                <div
                  key={tr.id}
                  className={`p-3 rounded-xl border flex items-center gap-3 ${tr.unlocked
                    ? "bg-[#d4af37]/15 border-[#d4af37]/50"
                    : "bg-black/30 border-slate-800 opacity-50"
                    }`}
                >
                  <Trophy className={`w-5 h-5 shrink-0 ${tr.unlocked ? "text-[#d4af37]" : "text-slate-600"}`} />
                  <div>
                    <div className="text-xs font-bold">{tr.title}</div>
                    <div className="text-[10px] text-slate-400">{tr.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM SCENE-BY-SCENE NAVIGATION BAR */}
      <div className="fixed bottom-3 left-3 right-3 z-30 flex items-center justify-center">
        <div className="flex gap-1.5 overflow-x-auto max-w-full rounded-full border border-slate-700/70 bg-[#070d1c]/90 backdrop-blur-xl p-1.5 shadow-2xl">
          {([
            { id: "recruitment", label: "1. Recruitment", icon: UserCheck },
            { id: "training", label: "2. Training", icon: Shield },
            { id: "engineering", label: "3. Faults", icon: Wrench },
            { id: "control", label: "4. Control", icon: Radio },
            { id: "launch", label: "5. Launch", icon: Rocket },
            { id: "log", label: "6. Log", icon: ClipboardList },
            { id: "trophies", label: "7. Trophies", icon: Trophy },
          ] as const).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  playSfx("click");
                  setTab(t.id);
                  setPanelOpen(true);
                }}
                className={`px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition ${tab === t.id
                  ? "bg-[#d4af37] text-[#0b0e14]"
                  : "text-slate-300 hover:bg-white/10"
                  }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>
      <AssetStreamHud label="Launch" />
    </main>
  );
}
