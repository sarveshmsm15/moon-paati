"use client";

import React, { useState } from "react";
import { Car, Globe, KeyRound, Rocket, Sparkles, X } from "lucide-react";
import {
  INTERPLANETARY_DESTINATIONS,
  SECRET_MISSION_CHAINS,
  SKILL_MASTERY_TRACKS,
  VEHICLE_MASTERY_CHALLENGES,
  type MoonBatch50State,
} from "@moon-paati/game-core";

interface MoonMasteryUniverseModalProps {
  open: boolean;
  state: MoonBatch50State;
  onCompleteVehicle: (id: string) => void;
  onLevelSkill: (id: string) => void;
  onAdvanceSecret: (id: string) => void;
  onLaunchInterplanetary: (id: string) => void;
  onRegisterExpansion: (name: string, kind: "Planet" | "Story" | "Community") => void;
  onClose: () => void;
}

type Batch50Tab = "vehicles" | "skills" | "secrets" | "interplanetary" | "universe";

export function MoonMasteryUniverseModal({
  open,
  state,
  onCompleteVehicle,
  onLevelSkill,
  onAdvanceSecret,
  onLaunchInterplanetary,
  onRegisterExpansion,
  onClose,
}: MoonMasteryUniverseModalProps) {
  const [tab, setTab] = useState<Batch50Tab>("vehicles");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-mastery-universe-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#FACC15]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FACC15]">
              Mastery, Deep Space &amp; Universe (Phases 246–250)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Vehicles: {state.masteredVehicleIds.length}/{VEHICLE_MASTERY_CHALLENGES.length} • Sectors:{" "}
              {state.universeSectors.length}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Mastery & Universe"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "vehicles", label: "Vehicles" },
              { id: "skills", label: "Skills" },
              { id: "secrets", label: "Secrets" },
              { id: "interplanetary", label: "Deep Space" },
              { id: "universe", label: "Universe" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#FACC15] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2 text-xs">
          {tab === "vehicles" &&
            VEHICLE_MASTERY_CHALLENGES.map((vm) => {
              const done = state.masteredVehicleIds.includes(vm.id);
              return (
                <div
                  key={vm.id}
                  className="p-2.5 rounded-xl bg-[#111726] border border-amber-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Car className="w-3.5 h-3.5 text-amber-400" /> {vm.vehicleClass}: {vm.challengeName}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => onCompleteVehicle(vm.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      done ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-400 text-black"
                    }`}
                  >
                    {done ? "Mastered ✓" : "Complete"}
                  </button>
                </div>
              );
            })}

          {tab === "skills" &&
            SKILL_MASTERY_TRACKS.map((sk) => {
              const lvl = state.skillLevels[sk.id] ?? 1;
              return (
                <div
                  key={sk.id}
                  className="p-2.5 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-sky-400" /> {sk.discipline}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Level {lvl}/{sk.maxLevel}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={lvl >= sk.maxLevel}
                    onClick={() => onLevelSkill(sk.id)}
                    className="px-2.5 py-1.5 rounded-lg bg-sky-400 text-black text-[10px] font-bold uppercase cursor-pointer disabled:opacity-40"
                  >
                    Train +1
                  </button>
                </div>
              );
            })}

          {tab === "secrets" &&
            SECRET_MISSION_CHAINS.map((sc) => {
              const step = state.secretChainSteps[sc.id] ?? 0;
              const done = step >= sc.totalSteps;
              return (
                <div
                  key={sc.id}
                  className="p-3 rounded-xl bg-[#111726] border border-purple-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-purple-400" /> {sc.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Step {step}/{sc.totalSteps} • {sc.outcome}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => onAdvanceSecret(sc.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      done ? "bg-emerald-500/20 text-emerald-300" : "bg-purple-400 text-black"
                    }`}
                  >
                    {done ? "Solved ✓" : "Advance"}
                  </button>
                </div>
              );
            })}

          {tab === "interplanetary" &&
            INTERPLANETARY_DESTINATIONS.map((dest) => {
              const launched = state.launchedInterplanetaryIds.includes(dest.id);
              return (
                <div
                  key={dest.id}
                  className="p-3 rounded-xl bg-[#111726] border border-cyan-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Rocket className="w-3.5 h-3.5 text-cyan-400" /> {dest.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {dest.distanceAu} • {dest.objective}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={launched}
                    onClick={() => onLaunchInterplanetary(dest.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      launched ? "bg-emerald-500/20 text-emerald-300" : "bg-cyan-400 text-black"
                    }`}
                  >
                    {launched ? "Charted ✓" : "Launch"}
                  </button>
                </div>
              );
            })}

          {tab === "universe" && (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => onRegisterExpansion("Mars Frontier Expansion", "Planet")}
                className="w-full py-2 rounded-lg bg-emerald-400 text-black text-[10px] font-bold uppercase cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Globe className="w-3.5 h-3.5" /> Register Universe Expansion Module
              </button>
              {state.universeSectors.map((sec) => (
                <div
                  key={sec.id}
                  className="p-2.5 rounded-xl bg-[#111726] border border-white/10 flex items-center justify-between"
                >
                  <span className="font-bold text-white">{sec.name}</span>
                  <span className="text-[10px] font-mono text-emerald-300">{sec.kind}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
