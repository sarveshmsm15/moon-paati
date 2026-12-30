"use client";

import React, { useState } from "react";
import { Crosshair, EyeOff, Footprints, ShieldAlert, Skull, X } from "lucide-react";
import {
  ALIEN_SPECIES_CATALOG,
  ALIEN_STEALTH_MISSIONS,
  ALIEN_TERRITORIES,
  ALIEN_TRACK_CLUES,
  BOSS_BEHAVIOUR_PHASES,
  type MoonBatch11State,
} from "@moon-paati/game-core";

interface MoonAlienCombatModalProps {
  open: boolean;
  state: MoonBatch11State;
  onCatalogSpecies: (id: string) => void;
  onContestTerritory: (id: string) => void;
  onStrikeBoss: () => void;
  onCompleteStealth: (id: string) => void;
  onScanTrack: (id: string) => void;
  onClose: () => void;
}

type Batch11Tab = "species" | "territories" | "boss" | "stealth";

export function MoonAlienCombatModal({
  open,
  state,
  onCatalogSpecies,
  onContestTerritory,
  onStrikeBoss,
  onCompleteStealth,
  onScanTrack,
  onClose,
}: MoonAlienCombatModalProps) {
  const [tab, setTab] = useState<Batch11Tab>("species");

  if (!open) return null;

  const bossPhase = BOSS_BEHAVIOUR_PHASES.find((p) => p.stage === state.bossStage) ?? BOSS_BEHAVIOUR_PHASES[0];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-alien-combat-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#EF4444]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#F87171]">
              Alien Species, Bosses &amp; Stealth (Phases 051–055)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Combat XP: {state.combatXp} • Boss HP: {state.bossHpPct}% • Stage {state.bossStage}/3
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Alien Combat"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "species", label: "Species" },
              { id: "territories", label: "Territories" },
              { id: "boss", label: "Boss" },
              { id: "stealth", label: "Stealth & Track" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#EF4444] text-white"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {tab === "species" && (
            <div className="space-y-2">
              {ALIEN_SPECIES_CATALOG.map((sp) => {
                const cataloged = state.catalogedSpeciesIds.includes(sp.id);
                return (
                  <div
                    key={sp.id}
                    className="p-3 rounded-xl bg-[#111726] border border-cyan-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-cyan-200 flex items-center gap-1.5">
                        <Crosshair className="w-3.5 h-3.5" /> {sp.name} ({sp.silhouette})
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        {sp.habitat} • {sp.acousticProfile}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={cataloged}
                      onClick={() => onCatalogSpecies(sp.id)}
                      className="px-3 py-1.5 rounded-lg bg-cyan-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {cataloged ? "Cataloged ✓" : "Catalog"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "territories" && (
            <div className="space-y-2">
              {ALIEN_TERRITORIES.map((terr) => {
                const pacified = state.pacifiedTerritoryIds.includes(terr.id);
                return (
                  <div
                    key={terr.id}
                    className="p-3 rounded-xl bg-[#111726] border border-rose-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-rose-200 flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5" /> {terr.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        Radius {terr.radiusMeters}m • {pacified ? "Pacified" : "Hostile Patrols Active"}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={pacified}
                      onClick={() => onContestTerritory(terr.id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-500 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-white text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {pacified ? "Pacified ✓" : "Contest"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "boss" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-red-400/40 space-y-2.5">
              <div className="font-bold text-red-300 flex items-center gap-1.5">
                <Skull className="w-4 h-4" /> Cryo-Matriarch Leviathan (Phase 053)
              </div>
              <div className="text-[11px] text-[#F4EFE6]">
                Stage {bossPhase.stage}: <span className="font-bold text-amber-300">{bossPhase.title}</span>
              </div>
              <div className="text-[10px] text-[#BDD6E6]/80">Telegraph: {bossPhase.telegraph}</div>
              <div className="w-full h-2.5 rounded-full bg-black/50 overflow-hidden border border-white/10">
                <div
                  className="h-full bg-gradient-to-r from-red-500 to-amber-400 transition-all"
                  style={{ width: `${state.bossHpPct}%` }}
                />
              </div>
              <button
                type="button"
                disabled={state.bossDefeated}
                onClick={onStrikeBoss}
                className="w-full py-2 rounded-lg bg-red-500 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-white text-[10px] font-extrabold uppercase cursor-pointer"
              >
                {state.bossDefeated ? "Boss Defeated ✓" : "Execute Tactical Strike (-35% HP)"}
              </button>
            </div>
          )}

          {tab === "stealth" && (
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                  <EyeOff className="w-3.5 h-3.5" /> Stealth Infiltration (Phase 054)
                </div>
                {ALIEN_STEALTH_MISSIONS.map((m) => {
                  const done = state.completedStealthIds.includes(m.id);
                  return (
                    <div
                      key={m.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-amber-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">{m.name}</div>
                        <div className="text-[10px] text-[#BDD6E6]/75">
                          Max {m.maxNoiseDb} dB • {m.coverZones} Cover Zones
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={done}
                        onClick={() => onCompleteStealth(m.id)}
                        className="px-3 py-1.5 rounded-lg bg-amber-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {done ? "Cleared ✓" : "Infiltrate"}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1">
                  <Footprints className="w-3.5 h-3.5" /> Alien Tracking Clues (Phase 055)
                </div>
                {ALIEN_TRACK_CLUES.map((clue) => {
                  const scanned = state.scannedTrackIds.includes(clue.id);
                  return (
                    <div
                      key={clue.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-sky-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">{clue.name}</div>
                        <div className="text-[10px] text-[#BDD6E6]/75">{clue.traceType}</div>
                      </div>
                      <button
                        type="button"
                        disabled={scanned}
                        onClick={() => onScanTrack(clue.id)}
                        className="px-3 py-1.5 rounded-lg bg-sky-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {scanned ? "Tracked ✓" : "Scan Track"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
