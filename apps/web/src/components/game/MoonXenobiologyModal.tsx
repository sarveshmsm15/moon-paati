"use client";

import React, { useState } from "react";
import { BookOpen, BrainCircuit, Cpu, Heart, Microscope, X } from "lucide-react";
import {
  ALIEN_GLYPH_TABLETS,
  ALIEN_NEST_SITES,
  ALIEN_TECH_ARTIFACTS,
  ENEMY_AWARENESS_LEVELS,
  PEACEFUL_ALIEN_SPECIES,
  type EnemyAwarenessLevel,
  type MoonBatch13State,
} from "@moon-paati/game-core";

interface MoonXenobiologyModalProps {
  open: boolean;
  state: MoonBatch13State;
  onInvestigateNest: (id: string) => void;
  onStudyPeaceful: (id: string) => void;
  onDecodeGlyph: (id: string) => void;
  onCollectTech: (id: string) => void;
  onSetAwareness: (lvl: EnemyAwarenessLevel) => void;
  onClose: () => void;
}

type Batch13Tab = "nests" | "peaceful" | "glyphs" | "ai";

export function MoonXenobiologyModal({
  open,
  state,
  onInvestigateNest,
  onStudyPeaceful,
  onDecodeGlyph,
  onCollectTech,
  onSetAwareness,
  onClose,
}: MoonXenobiologyModalProps) {
  const [tab, setTab] = useState<Batch13Tab>("nests");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-xenobiology-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#A855F7]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#C084FC]">
              Xenobiology, Glyphs &amp; AI Intel (Phases 061–065)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Xeno XP: {state.xenobiologyXp} • AI State: {state.enemyAwareness}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Xenobiology"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "nests", label: "Nests" },
              { id: "peaceful", label: "Peaceful" },
              { id: "glyphs", label: "Glyphs & Tech" },
              { id: "ai", label: "AI Intel" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#A855F7] text-white"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {tab === "nests" && (
            <div className="space-y-2">
              {ALIEN_NEST_SITES.map((nest) => {
                const done = state.investigatedNestIds.includes(nest.id);
                return (
                  <div
                    key={nest.id}
                    className="p-3 rounded-xl bg-[#111726] border border-amber-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-amber-200 flex items-center gap-1.5">
                        <Microscope className="w-3.5 h-3.5" /> {nest.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        Hazard: {nest.hazardType} • Sample: {nest.sampleName}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onInvestigateNest(nest.id)}
                      className="px-3 py-1.5 rounded-lg bg-amber-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {done ? "Sampled ✓" : "Investigate"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "peaceful" && (
            <div className="space-y-2">
              {PEACEFUL_ALIEN_SPECIES.map((sp) => {
                const studied = state.studiedPeacefulIds.includes(sp.id);
                return (
                  <div
                    key={sp.id}
                    className="p-3 rounded-xl bg-[#111726] border border-teal-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-teal-200 flex items-center gap-1.5">
                        <Heart className="w-3.5 h-3.5" /> {sp.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">{sp.behavior}</div>
                    </div>
                    <button
                      type="button"
                      disabled={studied}
                      onClick={() => onStudyPeaceful(sp.id)}
                      className="px-3 py-1.5 rounded-lg bg-teal-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {studied ? "Observed ✓" : "Observe"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "glyphs" && (
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5" /> Alien Language Decoding (Phase 063)
                </div>
                {ALIEN_GLYPH_TABLETS.map((gly) => {
                  const decoded = state.decodedGlyphIds.includes(gly.id);
                  return (
                    <div
                      key={gly.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-sky-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">{gly.symbolName}</div>
                        <div className="text-[10px] text-[#BDD6E6]/75">
                          {decoded ? `Translation: "${gly.translatedWord}"` : "Untranslated Lunar Glyph"}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={decoded}
                        onClick={() => onDecodeGlyph(gly.id)}
                        className="px-3 py-1.5 rounded-lg bg-sky-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {decoded ? "Decoded ✓" : "Decode"}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1">
                  <Cpu className="w-3.5 h-3.5" /> Alien Technology Collection (Phase 064)
                </div>
                {ALIEN_TECH_ARTIFACTS.map((tech) => {
                  const collected = state.collectedTechIds.includes(tech.id);
                  return (
                    <div
                      key={tech.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-purple-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">{tech.name}</div>
                        <div className="text-[10px] text-[#BDD6E6]/75">{tech.upgradeEffect}</div>
                      </div>
                      <button
                        type="button"
                        disabled={collected}
                        onClick={() => onCollectTech(tech.id)}
                        className="px-3 py-1.5 rounded-lg bg-purple-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {collected ? "Installed ✓" : "Acquire"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "ai" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-purple-400/35 space-y-2.5">
              <div className="font-bold text-purple-300 flex items-center gap-1.5">
                <BrainCircuit className="w-4 h-4" /> Enemy Intelligence System (Phase 065)
              </div>
              <p className="text-[10px] text-[#BDD6E6]/80">
                Current Tactical AI State: <span className="font-bold text-white">{state.enemyAwareness}</span>
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {ENEMY_AWARENESS_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => onSetAwareness(lvl)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      state.enemyAwareness === lvl
                        ? "bg-[#A855F7] text-white"
                        : "bg-black/40 text-[#BDD6E6] hover:bg-white/10"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
