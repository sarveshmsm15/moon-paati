"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  BASE_MODULES_10,
  COCKPIT_SYSTEMS_8,
  EXPEDITION_STORAGE_KEY,
  GAME_CHAPTERS_5,
  INITIAL_SPACE_EXPANSION_STATE,
  MYSTERY_CLUES_11,
  ORBITAL_MISSIONS_6,
  RIVAL_ASTRONAUT,
  TOTAL_REQUIRED_COMPONENTS,
  WILDARION_NPCS,
  applyTrustDelta,
  getTotalAccountedComponents,
  migratePersistedExpedition,
  selectDynamicScenario,
  type SpaceExpansionSaveState,
} from "@moon-paati/game-core";
import type { CockpitCamMode } from "@/components/campaign/CockpitScene";
import { playSfx } from "@/lib/audio";
import { EARTH_VOICE_ENGINE } from "@/lib/earthVoiceSystem";
import { ArrowRight, CheckCircle2, Compass, Eye, Gauge, Rocket, ShieldAlert, Sparkles, Users } from "lucide-react";

const CockpitScene = dynamic(() => import("@/components/campaign/CockpitScene"), {
  ssr: false,
  loading: () => (
    <div
      data-testid="orbit-cockpit-loading"
      className="w-full h-full flex flex-col items-center justify-center bg-[#020512] text-white/80 gap-2"
    >
      <div className="w-8 h-8 rounded-full border-2 border-[#facc15] border-t-transparent animate-spin" />
      <span className="text-xs font-mono uppercase tracking-widest text-[#facc15]">
        Initializing Orbital Cockpit Telemetry...
      </span>
    </div>
  ),
});

type OrbitTab = "cockpit" | "missions" | "crew" | "base" | "mystery";

const SAVE_KEY = "moonpaati_space_exp_v1";

export default function OrbitPage() {
  const [state, setState] = useState<SpaceExpansionSaveState>(INITIAL_SPACE_EXPANSION_STATE);
  const [tab, setTab] = useState<OrbitTab>("cockpit");
  const [camMode, setCamMode] = useState<CockpitCamMode>("first_person");
  const [selectedMissionId, setSelectedMissionId] = useState(ORBITAL_MISSIONS_6[0].id);
  const [consoleOpen, setConsoleOpen] = useState(true);
  const [scenarioSeed, setScenarioSeed] = useState(101);
  const [resolvedCondIds, setResolvedCondIds] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [rcsOffset, setRcsOffset] = useState<{ x: number; y: number }>({ x: 24, y: -18 });
  const [glyphPickIdx, setGlyphPickIdx] = useState<number>(0);
  const [earthBadge, setEarthBadge] = useState({ collected: 0, complete: false });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SpaceExpansionSaveState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          crewTrust: { ...prev.crewTrust, ...(parsed.crewTrust ?? {}) },
          builtBaseModules: { ...prev.builtBaseModules, ...(parsed.builtBaseModules ?? {}) },
        }));
      }
      const expRaw = JSON.parse(localStorage.getItem(EXPEDITION_STORAGE_KEY) ?? "null");
      const exp = migratePersistedExpedition(expRaw);
      setEarthBadge({
        collected: getTotalAccountedComponents(exp),
        complete: exp.spacecraftCompleted,
      });
    } catch {
      // ignore corrupted save
    }
  }, []);

  const persist = (next: SpaceExpansionSaveState) => {
    setState(next);
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((t) => (t === msg ? null : t)), 3200);
  };

  const activeMission = useMemo(
    () => ORBITAL_MISSIONS_6.find((m) => m.id === selectedMissionId) ?? ORBITAL_MISSIONS_6[0],
    [selectedMissionId]
  );

  const dynamicScenario = useMemo(
    () =>
      selectDynamicScenario({
        seed: scenarioSeed,
        attempts: state.completedOrbitalMissionIds.length + 1,
        failedCount: 0,
        activeFaultCount: Math.max(0, 8 - state.activeCockpitSystems.length),
        difficulty: state.difficulty,
      }),
    [scenarioSeed, state.completedOrbitalMissionIds.length, state.activeCockpitSystems.length, state.difficulty]
  );

  const toggleSystem = (id: string) => {
    playSfx("click");
    const has = state.activeCockpitSystems.includes(id);
    const nextSys = has
      ? state.activeCockpitSystems.filter((s) => s !== id)
      : [...state.activeCockpitSystems, id];
    persist({ ...state, activeCockpitSystems: nextSys });
  };

  const advanceMissionStep = (missionId: string) => {
    const mission = ORBITAL_MISSIONS_6.find((m) => m.id === missionId);
    if (!mission) return;
    const missing = mission.requiredSystemIds.filter((s) => !state.activeCockpitSystems.includes(s));
    if (missing.length > 0) {
      playSfx("error");
      notify(`Enable required cockpit systems first: ${missing.join(", ")}`);
      return;
    }
    playSfx("success");
    const curStep = state.missionStepProgress[missionId] ?? 0;
    const nextStep = curStep + 1;
    const done = nextStep >= mission.steps.length;
    if (done) {
      EARTH_VOICE_ENGINE.dispatchCommand("orbit.complete_objective", { locationName: mission.title });
    } else {
      EARTH_VOICE_ENGINE.dispatchCommand("orbit.flight_control", { settingLabel: mission.title });
    }
    const completed = done && !state.completedOrbitalMissionIds.includes(missionId)
      ? [...state.completedOrbitalMissionIds, missionId]
      : state.completedOrbitalMissionIds;
    const trust = done
      ? {
          ...state.crewTrust,
          [mission.trustBonusNpcId]: applyTrustDelta(state.crewTrust[mission.trustBonusNpcId] ?? 50, 12),
          npc_rival: applyTrustDelta(state.crewTrust.npc_rival ?? 40, 5),
        }
      : state.crewTrust;
    persist({
      ...state,
      missionStepProgress: { ...state.missionStepProgress, [missionId]: Math.min(nextStep, mission.steps.length) },
      completedOrbitalMissionIds: completed,
      crewTrust: trust,
      rivalScore: done ? state.rivalScore + 65 : state.rivalScore,
    });
    notify(
      done
        ? `Mission #${mission.number} Complete! +${mission.rewardCoins}🪙 & crew trust raised!`
        : `Step ${nextStep}/${mission.steps.length} complete!`
    );
  };

  const upgradeBaseModule = (id: string, maxLevel: number, name: string) => {
    const cur = state.builtBaseModules[id] ?? 0;
    if (cur >= maxLevel) return;
    playSfx("success");
    persist({
      ...state,
      builtBaseModules: { ...state.builtBaseModules, [id]: cur + 1 },
    });
    notify(`${name} ${cur === 0 ? "constructed" : `upgraded to Lv.${cur + 1}`}!`);
  };

  const unlockNextMystery = () => {
    if (state.unlockedMysteryStep >= MYSTERY_CLUES_11.length) return;
    playSfx("success");
    const next = state.unlockedMysteryStep + 1;
    persist({ ...state, unlockedMysteryStep: next });
    notify(`Clue #${next} decoded: ${MYSTERY_CLUES_11[next - 1].title}`);
  };

  const alertActive = state.activeCockpitSystems.length < 4;
  const rcsAligned = Math.hypot(rcsOffset.x, rcsOffset.y) <= 10;
  const tliUnlocked = state.completedOrbitalMissionIds.length >= 4 || state.completedOrbitalMissionIds.includes("orb_06");

  return (
    <div className="fixed inset-0 bg-[#020512] text-white flex flex-col overflow-hidden">
      {/* Live Full-Screen 3D Cockpit Backdrop */}
      <div className="absolute inset-0 z-0">
        <CockpitScene
          activeSystems={state.activeCockpitSystems}
          camMode={camMode}
          alertActive={alertActive}
          missionId={selectedMissionId}
        />
      </div>

      {/* Top 5-Chapter Continuous Navigation Bar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#050914]/90 backdrop-blur-md border-b border-white/15">
        <div className="flex items-center gap-2">
          <Rocket className="w-4 h-4 text-[#facc15]" />
          <span className="font-display font-extrabold text-xs sm:text-sm uppercase tracking-wider">
            Chapter 2 • Orbit &amp; Spacecraft
          </span>
        </div>
        <div className="hidden lg:flex items-center gap-1.5 text-[10px]">
          {GAME_CHAPTERS_5.map((ch) =>
            ch.id === "beyond" ? (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setTab("mystery");
                  setConsoleOpen(true);
                }}
                className={`px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border cursor-pointer ${
                  tab === "mystery"
                    ? "bg-purple-500 text-white border-purple-400"
                    : "bg-white/5 text-white/75 border-white/15 hover:bg-white/10"
                }`}
              >
                Ch.{ch.number} {ch.id}
              </button>
            ) : (
              <Link
                key={ch.id}
                href={ch.route}
                className={`px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border ${
                  ch.id === "orbit"
                    ? "bg-[#facc15] text-black border-[#facc15]"
                    : "bg-white/5 text-white/75 border-white/15 hover:bg-white/10"
                }`}
              >
                Ch.{ch.number} {ch.id}
              </Link>
            )
          )}
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="flex lg:hidden items-center gap-1">
            <Link
              href="/earth"
              className="px-2 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[9px] font-bold uppercase text-sky-200"
            >
              Earth
            </Link>
            <Link
              href="/campaign"
              className="px-2 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[9px] font-bold uppercase text-amber-200"
            >
              Launch
            </Link>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/40 text-[10px] font-bold text-sky-200">
            REX • 210 km Orbit • {earthBadge.collected}/{TOTAL_REQUIRED_COMPONENTS}
            {earthBadge.complete ? " ✓" : ""}
            {camMode === "eva" ? " • Tether Locked" : ""}
          </span>
          <button
            type="button"
            onClick={() => setConsoleOpen((o) => !o)}
            className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-bold uppercase cursor-pointer"
          >
            {consoleOpen ? "Hide Console" : "Show Console"}
          </button>
          <button
            type="button"
            onClick={() =>
              setCamMode((m) =>
                m === "first_person" ? "cabin" : m === "cabin" ? "eva" : "first_person"
              )
            }
            className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer"
          >
            <Eye className="w-3 h-3" />{" "}
            {camMode === "first_person" ? "Pilot POV" : camMode === "cabin" ? "Cabin Cam" : "EVA Spacewalk"}
          </button>
          <Link
            href="/play?mode=solo"
            className={`px-3 py-1 rounded-full text-black text-[10px] font-extrabold uppercase flex items-center gap-1 ${
              tliUnlocked
                ? "bg-gradient-to-r from-[#22c55e] to-[#facc15] shadow-[0_0_18px_rgba(34,197,94,0.45)]"
                : "bg-gradient-to-r from-[#22c55e] to-[#0ea5e9]"
            }`}
          >
            {tliUnlocked ? "TLI Burn → Moon" : "Enter Moon"} <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Main Overlay: Bottom-Left Orbital Telemetry + Right Console Drawer */}
      <div className="relative z-10 flex-1 overflow-hidden flex items-end sm:items-stretch justify-between gap-3 p-3 sm:p-4 pointer-events-none">
        <div
          data-testid="orbit-telemetry-hud"
          className="hidden sm:flex pointer-events-auto self-end flex-col gap-1.5 rounded-2xl border border-sky-400/35 bg-[#050914]/85 backdrop-blur-md px-3.5 py-2.5 shadow-2xl"
        >
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-sky-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Orbital Flight Telemetry
          </div>
          <div className="grid grid-cols-3 gap-3 text-[11px] font-mono">
            <div>
              <div className="text-[9px] text-white/50">ALTITUDE</div>
              <div className="font-bold text-white">210.4 km</div>
            </div>
            <div>
              <div className="text-[9px] text-white/50">VELOCITY</div>
              <div className="font-bold text-sky-300">7.67 km/s</div>
            </div>
            <div>
              <div className="text-[9px] text-white/50">SYSTEMS</div>
              <div className="font-bold text-emerald-300">{state.activeCockpitSystems.length}/8</div>
            </div>
          </div>
        </div>

        {consoleOpen && (
        <aside
          data-testid="orbit-right-sidebar"
          className="pointer-events-auto w-full sm:w-[376px] lg:w-[392px] h-full flex flex-col rounded-2xl border border-sky-400/25 bg-[#050914]/92 backdrop-blur-xl shadow-2xl overflow-hidden transition-all duration-300 ml-auto"
        >
          <div className="grid grid-cols-5 gap-1 p-2 border-b border-white/10 bg-black/45 shrink-0">
            {([
              { id: "cockpit", label: "Cockpit", icon: Gauge },
              { id: "missions", label: "Missions", icon: Compass },
              { id: "crew", label: "Crew", icon: Users },
              { id: "base", label: "Base", icon: ShieldAlert },
              { id: "mystery", label: "Mystery", icon: Sparkles },
            ] as const).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-1.5 py-1.5 rounded-xl text-[9px] sm:text-[10px] font-bold whitespace-nowrap flex items-center justify-center gap-1 cursor-pointer transition ${
                    tab === t.id ? "bg-[#facc15] text-black shadow" : "bg-white/5 text-white/75 hover:bg-white/10"
                  }`}
                >
                  <Icon className="w-3 h-3 shrink-0" />
                  <span className="truncate">{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 text-xs">
            {tab === "cockpit" && (
              <>
                <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-sky-300 font-bold">
                  <span>Interactive Spacecraft Systems</span>
                  <span>{state.activeCockpitSystems.length}/8 Online</span>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {COCKPIT_SYSTEMS_8.map((sys) => {
                    const online = state.activeCockpitSystems.includes(sys.id);
                    return (
                      <button
                        key={sys.id}
                        type="button"
                        onClick={() => toggleSystem(sys.id)}
                        className={`text-left p-2.5 rounded-xl border transition cursor-pointer ${
                          online
                            ? "bg-emerald-500/15 border-emerald-400/50"
                            : "bg-white/5 border-white/10 hover:bg-white/10"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white">{sys.code} • {sys.label}</span>
                          <span className={`text-[9px] font-black uppercase ${online ? "text-emerald-300" : "text-amber-300"}`}>
                            {online ? "ONLINE" : "STANDBY"}
                          </span>
                        </div>
                        <div className="text-[10px] text-white/65 mt-0.5">{sys.description}</div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {tab === "missions" && (
              <>
                <div className="rounded-xl bg-purple-500/15 border border-purple-400/35 p-2.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-purple-200">Dynamic Mission Director</span>
                    <button
                      type="button"
                      onClick={() => {
                        setScenarioSeed((s) => s + 1);
                        setResolvedCondIds([]);
                      }}
                      className="text-[9px] px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 cursor-pointer"
                    >
                      Reroll #{scenarioSeed}
                    </button>
                  </div>
                  {dynamicScenario.conditions.map((c) => {
                    const fixed = resolvedCondIds.includes(c.id);
                    return (
                      <div key={c.id} className="flex items-center justify-between gap-2 pt-1 text-[10px] text-white/85">
                        <div className="min-w-0">
                          <strong>{c.title}</strong>: <span className="text-white/65">{c.recoveryAction}</span>
                        </div>
                        <button
                          type="button"
                          disabled={fixed}
                          onClick={() => {
                            playSfx("success");
                            setResolvedCondIds((prev) => [...prev, c.id]);
                            notify(`Resolved ${c.title}! +${c.rewardBonusCoins}🪙 bonus`);
                          }}
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold whitespace-nowrap cursor-pointer ${
                            fixed ? "bg-emerald-500/30 text-emerald-200" : "bg-[#facc15] text-black hover:brightness-110"
                          }`}
                        >
                          {fixed ? "Resolved" : "Resolve"}
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {ORBITAL_MISSIONS_6.map((m) => {
                    const done = state.completedOrbitalMissionIds.includes(m.id);
                    const step = state.missionStepProgress[m.id] ?? 0;
                    const selected = m.id === selectedMissionId;
                    return (
                      <div
                        key={m.id}
                        onClick={() => setSelectedMissionId(m.id)}
                        className={`p-3 rounded-xl border cursor-pointer ${
                          done
                            ? "bg-emerald-500/10 border-emerald-400/50"
                            : selected
                              ? "bg-sky-500/15 border-sky-400/60"
                              : "bg-white/5 border-white/10"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold">#{m.number} {m.title}</span>
                          {done ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <span className="text-[10px] text-amber-300">{step}/{m.steps.length}</span>
                          )}
                        </div>
                        <div className="text-[10px] text-white/65 mt-0.5">{m.summary}</div>
                        {selected && !done && (
                          <div className="mt-2 space-y-1.5">
                            <div className="text-[10px] text-sky-200 font-semibold">
                              Next: {m.steps[step] ?? "Ready to finish"}
                            </div>
                            {(m.id === "orb_02" || m.id === "orb_03" || m.id === "orb_04") && (
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className="p-2 rounded-lg bg-black/45 border border-sky-500/35 space-y-1.5"
                              >
                                <div className="flex justify-between text-[9px] font-bold uppercase">
                                  <span className="text-sky-300">
                                    {m.id === "orb_04" ? "Docking Crosshair Alignment" : "EVA Thruster Alignment"}
                                  </span>
                                  <span className={rcsAligned ? "text-emerald-400" : "text-amber-300"}>
                                    {rcsAligned ? "ALIGNED ✓" : `DRIFT (${rcsOffset.x}, ${rcsOffset.y})`}
                                  </span>
                                </div>
                                <div className="flex items-center justify-center gap-1.5">
                                  <button type="button" onClick={() => setRcsOffset((p) => ({ ...p, x: p.x - 8 }))} className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold cursor-pointer">◀</button>
                                  <button type="button" onClick={() => setRcsOffset((p) => ({ ...p, y: p.y + 8 }))} className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold cursor-pointer">▲</button>
                                  <button type="button" onClick={() => setRcsOffset((p) => ({ ...p, y: p.y - 8 }))} className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold cursor-pointer">▼</button>
                                  <button type="button" onClick={() => setRcsOffset((p) => ({ ...p, x: p.x + 8 }))} className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold cursor-pointer">▶</button>
                                </div>
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if ((m.id === "orb_02" || m.id === "orb_03" || m.id === "orb_04") && !rcsAligned) {
                                  playSfx("error");
                                  notify("Center RCS / Docking alignment within ±10 before executing!");
                                  return;
                                }
                                if (m.id === "orb_02") setCamMode("eva");
                                advanceMissionStep(m.id);
                                setRcsOffset({ x: ((step + 1) * 16) % 28 - 14, y: ((step + 2) * 14) % 26 - 13 });
                              }}
                              className="w-full py-1.5 rounded-full bg-[#facc15] text-black text-[10px] font-extrabold uppercase cursor-pointer"
                            >
                              Execute Step {step + 1}/{m.steps.length}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                {activeMission && (
                  <div className="text-[10px] text-white/55 text-center">
                    Required systems: {activeMission.requiredSystemIds.join(", ")}
                  </div>
                )}
              </>
            )}

            {tab === "crew" && (
              <div className="space-y-2">
                {[...WILDARION_NPCS, RIVAL_ASTRONAUT].map((npc) => {
                  const val = state.crewTrust[npc.id] ?? 50;
                  return (
                    <div key={npc.id} className="p-2.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">{npc.name}</span>
                        <span className="text-[10px] font-mono text-sky-300">{val}% Trust</span>
                      </div>
                      <div className="text-[10px] text-white/60">{npc.role}</div>
                      <div className="h-1.5 w-full bg-black/60 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#0ea5e9] to-[#22c55e]"
                          style={{ width: `${val}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                <div className="text-[10px] text-amber-300 text-center font-semibold">
                  Rival {RIVAL_ASTRONAUT.name} ({RIVAL_ASTRONAUT.badge}) Score: {state.rivalScore}
                </div>
              </div>
            )}

            {tab === "base" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] uppercase text-white/65">
                  <span>Survival Mode</span>
                  <button
                    type="button"
                    onClick={() =>
                      persist({
                        ...state,
                        survivalMode: state.survivalMode === "standard" ? "relaxed" : "standard",
                      })
                    }
                    className="px-2 py-0.5 rounded bg-white/10 font-bold text-white cursor-pointer"
                  >
                    {state.survivalMode}
                  </button>
                </div>
                {BASE_MODULES_10.map((mod) => {
                  const lvl = state.builtBaseModules[mod.id] ?? 0;
                  return (
                    <div key={mod.id} className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-bold">{mod.name} <span className="text-[10px] text-sky-300">Lv.{lvl}/{mod.maxLevel}</span></div>
                        <div className="text-[10px] text-white/60">{mod.role} ({mod.powerDraw})</div>
                      </div>
                      <button
                        type="button"
                        disabled={lvl >= mod.maxLevel}
                        onClick={() => upgradeBaseModule(mod.id, mod.maxLevel, mod.name)}
                        className="px-2.5 py-1 rounded-full bg-emerald-500 disabled:bg-white/10 text-black disabled:text-white/40 text-[9px] font-extrabold uppercase cursor-pointer"
                      >
                        {lvl === 0 ? "Build" : lvl >= mod.maxLevel ? "Max" : "Upgrade"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === "mystery" && (
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase text-amber-300">
                  The Ancient Lunar Civilisation ({state.unlockedMysteryStep}/11)
                </div>
                {MYSTERY_CLUES_11.map((c) => {
                  const open = c.step <= state.unlockedMysteryStep;
                  return (
                    <div key={c.id} className={`p-2.5 rounded-xl border ${open ? "bg-amber-500/10 border-amber-400/40" : "bg-white/5 border-white/10 opacity-50"}`}>
                      <div className="font-bold">#{c.step} {open ? c.title : "Encrypted Signal"}</div>
                      <div className="text-[10px] text-white/70">{open ? c.clue : "Decode previous clue to reveal."}</div>
                    </div>
                  );
                })}
                {state.unlockedMysteryStep < MYSTERY_CLUES_11.length ? (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/45 space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase text-amber-300">
                      <span>Ancient Glyph Frequency Decoder</span>
                      <span>Step {state.unlockedMysteryStep + 1}/11</span>
                    </div>
                    <div className="text-[10px] text-white/75">
                      Match the target glyph resonance to decrypt Clue #{state.unlockedMysteryStep + 1}:{" "}
                      <strong className="text-amber-300">
                        {["◈ Starlight", "✦ Spice", "⬡ Crystal", "☉ Orbit"][(state.unlockedMysteryStep * 3) % 4]}
                      </strong>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {["◈ Starlight", "✦ Spice", "⬡ Crystal", "☉ Orbit"].map((glyph, idx) => (
                        <button
                          key={glyph}
                          type="button"
                          onClick={() => {
                            const targetIdx = (state.unlockedMysteryStep * 3) % 4;
                            setGlyphPickIdx(idx);
                            if (idx === targetIdx) {
                              unlockNextMystery();
                            } else {
                              playSfx("error");
                              notify("Resonance mismatch — check the target glyph!");
                            }
                          }}
                          className={`py-1.5 px-2 rounded-lg border text-[10px] font-bold cursor-pointer ${
                            glyphPickIdx === idx
                              ? "bg-amber-400/25 border-amber-300 text-amber-200"
                              : "bg-black/40 border-white/15 text-white/80 hover:bg-white/10"
                          }`}
                        >
                          {glyph}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <Link
                    href="/play?mode=solo"
                    className="block w-full text-center py-2.5 rounded-full bg-gradient-to-r from-[#facc15] to-[#22c55e] text-black text-[10px] font-extrabold uppercase"
                  >
                    🚀 Future Destinations Unlocked • Enter Moon Shuttle →
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Connected World & Chapter Quick-Links Footer */}
          <div className="grid grid-cols-3 gap-1.5 p-2.5 border-t border-white/10 bg-black/45 shrink-0 text-[10px] font-bold uppercase">
            <Link
              href="/earth"
              className="py-1.5 rounded-xl bg-white/5 hover:bg-sky-500/20 border border-white/10 text-center text-sky-200 transition"
            >
              ← Earth HQ
            </Link>
            <Link
              href="/campaign"
              className="py-1.5 rounded-xl bg-white/5 hover:bg-amber-500/20 border border-white/10 text-center text-amber-200 transition"
            >
              Launch Pad
            </Link>
            <Link
              href="/play?mode=solo"
              className="py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-center text-emerald-200 transition"
            >
              Moon World →
            </Link>
          </div>
        </aside>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#070b14]/95 border border-[#facc15] text-xs font-bold text-[#facc15] shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  );
}
