"use client";

import React, { useState } from "react";
import { AlertTriangle, Eye, HeartHandshake, Shield, Swords, X } from "lucide-react";
import {
  BASE_DEFENSE_EMPLACEMENTS,
  CAMOUFLAGED_ALIENS,
  HOSTILE_PATROL_SQUADS,
  RESEARCHER_RESCUES,
  type MoonBatch12State,
} from "@moon-paati/game-core";

interface MoonDefenseRescueModalProps {
  open: boolean;
  state: MoonBatch12State;
  onNeutralizePatrol: (id: string) => void;
  onRevealCamo: (id: string) => void;
  onReinforceDefense: (id: string) => void;
  onRescueResearcher: (id: string) => void;
  onTriggerInvasion: () => void;
  onRepelInvasion: () => void;
  onClose: () => void;
}

type Batch12Tab = "patrols" | "defense" | "rescue" | "invasion";

export function MoonDefenseRescueModal({
  open,
  state,
  onNeutralizePatrol,
  onRevealCamo,
  onReinforceDefense,
  onRescueResearcher,
  onTriggerInvasion,
  onRepelInvasion,
  onClose,
}: MoonDefenseRescueModalProps) {
  const [tab, setTab] = useState<Batch12Tab>("patrols");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-defense-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#F59E0B]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FBBF24]">
              Patrols, Base Defence &amp; Rescue (Phases 056–060)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Defense Score: {state.defenseScore} • Waves Repelled: {state.invasionWavesRepelled}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Base Defense"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "patrols", label: "Patrols & Camo" },
              { id: "defense", label: "Defense" },
              { id: "rescue", label: "Rescue" },
              { id: "invasion", label: "Invasion" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#F59E0B] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {tab === "patrols" && (
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                  <Swords className="w-3.5 h-3.5" /> Hostile Patrol Squads (Phase 056)
                </div>
                {HOSTILE_PATROL_SQUADS.map((p) => {
                  const done = state.neutralizedPatrolIds.includes(p.id);
                  return (
                    <div
                      key={p.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-amber-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">{p.name}</div>
                        <div className="text-[10px] text-[#BDD6E6]/75">
                          {p.unitCount} Hostiles • Patrol {p.patrolRadius}m
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={done}
                        onClick={() => onNeutralizePatrol(p.id)}
                        className="px-3 py-1.5 rounded-lg bg-amber-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {done ? "Cleared ✓" : "Engage"}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" /> Camouflaged Stalkers (Phase 057)
                </div>
                {CAMOUFLAGED_ALIENS.map((c) => {
                  const rev = state.revealedCamoIds.includes(c.id);
                  return (
                    <div
                      key={c.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-purple-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">{c.name}</div>
                        <div className="text-[10px] text-[#BDD6E6]/75">
                          {c.biomeBlend} • {c.scannerFreqMhz} MHz
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={rev}
                        onClick={() => onRevealCamo(c.id)}
                        className="px-3 py-1.5 rounded-lg bg-purple-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {rev ? "Revealed ✓" : "Pulse Scan"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "defense" && (
            <div className="space-y-2">
              {BASE_DEFENSE_EMPLACEMENTS.map((def) => {
                const reinforced = state.reinforcedDefenseIds.includes(def.id);
                return (
                  <div
                    key={def.id}
                    className="p-3 rounded-xl bg-[#111726] border border-sky-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-sky-200 flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5" /> {def.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">{def.weaponType}</div>
                    </div>
                    <button
                      type="button"
                      disabled={reinforced}
                      onClick={() => onReinforceDefense(def.id)}
                      className="px-3 py-1.5 rounded-lg bg-sky-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {reinforced ? "Reinforced ✓" : "Reinforce"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "rescue" && (
            <div className="space-y-2">
              {RESEARCHER_RESCUES.map((r) => {
                const rescued = state.rescuedResearcherIds.includes(r.id);
                return (
                  <div
                    key={r.id}
                    className="p-3 rounded-xl bg-[#111726] border border-emerald-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-emerald-200 flex items-center gap-1.5">
                        <HeartHandshake className="w-3.5 h-3.5" /> {r.researcherName}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        {r.locationName} • Hazard: {r.hazard}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={rescued}
                      onClick={() => onRescueResearcher(r.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {rescued ? "Rescued ✓" : "Extract"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "invasion" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-red-400/40 space-y-2.5">
              <div className="font-bold text-red-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Temporary Alien Invasion Event (Phase 060)
              </div>
              <p className="text-[10px] text-[#BDD6E6]/80">
                Status: {state.invasionActive ? "INVASION RIFT ACTIVE ABOVE BASE" : "Perimeter Secure"}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={state.invasionActive}
                  onClick={onTriggerInvasion}
                  className="flex-1 py-1.5 rounded-lg bg-red-500 disabled:opacity-40 text-white text-[10px] font-extrabold uppercase cursor-pointer"
                >
                  Trigger Invasion
                </button>
                <button
                  type="button"
                  disabled={!state.invasionActive}
                  onClick={onRepelInvasion}
                  className="flex-1 py-1.5 rounded-lg bg-emerald-400 disabled:opacity-40 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                >
                  Repel Wave
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
