"use client";

import React, { useMemo, useState } from "react";
import {
  ALIEN_ECOSYSTEM_20,
  CHALLENGES_40,
  GRAND_STORY_15,
  LUNAR_100_CHALLENGES,
  MAJOR_BOSSES_10,
  MAJOR_REGIONS_20,
  WORLD_100K_SECTORS,
  computeExplorationStats,
  getStreamedSectors,
  lunarCurvatureDropMeters,
  type MajorRegionDef,
} from "@moon-paati/game-core";
import { playSfx } from "@/lib/audio";
import { Compass, Globe2, MapPin, Shield, Skull, Sparkles, X } from "lucide-react";

type WorldTab = "atlas" | "regions" | "ecosystem" | "bosses" | "story" | "challenges";

interface World100kModalProps {
  discoveredSectors: string[];
  currentSectorId?: string;
  onDiscoverSector: (sectorId: string) => void;
  onSelectRegion: (region: MajorRegionDef) => void;
  onWarpToSector?: (worldX: number, worldZ: number, label: string) => void;
  onClose: () => void;
}

export function World100kModal({
  discoveredSectors,
  currentSectorId,
  onDiscoverSector,
  onSelectRegion,
  onWarpToSector,
  onClose,
}: World100kModalProps) {
  const [tab, setTab] = useState<WorldTab>("atlas");
  const [focusSectorId, setFocusSectorId] = useState(currentSectorId ?? "S55");
  const [challengeTier, setChallengeTier] = useState<"all" | "Rookie" | "Veteran" | "Elite" | "Legend" | "trials40">("all");

  const focusSector = useMemo(
    () => WORLD_100K_SECTORS.find((s) => s.id === focusSectorId) ?? WORLD_100K_SECTORS[44],
    [focusSectorId]
  );

  const stream = useMemo(
    () => getStreamedSectors(focusSector.centerX, focusSector.centerZ, 1, 2),
    [focusSector.centerX, focusSector.centerZ]
  );

  const stats = useMemo(
    () => computeExplorationStats(discoveredSectors),
    [discoveredSectors]
  );

  const highSet = useMemo(() => new Set(stream.highDetail.map((s) => s.id)), [stream.highDetail]);
  const midSet = useMemo(() => new Set(stream.midLod.map((s) => s.id)), [stream.midLod]);
  const discSet = useMemo(() => new Set(discoveredSectors), [discoveredSectors]);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-6xl max-h-[92vh] flex flex-col rounded-3xl border border-white/15 bg-[#060a16]/95 text-white shadow-[0_28px_90px_rgba(56,189,248,0.28)] overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#081a30] via-[#120d2c] to-[#1f0c32]">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#38bdf8]">
              100 km × 100 km Streamed Lunar World • 813 Verified GLBs
            </div>
            <h2 className="text-lg sm:text-2xl font-extrabold italic uppercase tracking-tight">
              Sector Streaming Atlas ({stats.percentage}% Explored)
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/40 text-xs font-bold text-sky-200">
              {stats.discoveredCount}/100 Sectors
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              aria-label="Close 100km Atlas"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-3 sm:px-5 py-2 border-b border-white/10 flex gap-1.5 overflow-x-auto bg-black/40">
          {([
            { id: "atlas", label: "100-Sector Grid", icon: Globe2 },
            { id: "regions", label: "20 Regions", icon: MapPin },
            { id: "ecosystem", label: "Ecosystem (20)", icon: Shield },
            { id: "bosses", label: "Bosses (10)", icon: Skull },
            { id: "story", label: "Story (15)", icon: Sparkles },
            { id: "challenges", label: "Challenges (365)", icon: Compass },
          ] as const).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  playSfx("click");
                  setTab(t.id);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  tab === t.id
                    ? "bg-gradient-to-r from-[#0ea5e9] to-[#a855f7] text-white"
                    : "bg-white/5 text-white/70 border border-white/10"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {tab === "atlas" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-8">
                <div className="grid grid-cols-10 gap-1 sm:gap-1.5 max-w-[560px] mx-auto">
                  {WORLD_100K_SECTORS.map((s) => {
                    const isCurrent = s.id === focusSectorId;
                    const isHigh = highSet.has(s.id);
                    const isMid = midSet.has(s.id);
                    const isDisc = discSet.has(s.id);
                    const hasRegion = Boolean(s.regionId);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          playSfx("click");
                          setFocusSectorId(s.id);
                          onDiscoverSector(s.id);
                        }}
                        title={`${s.id} • ${s.biome}`}
                        className={`aspect-square rounded-md border text-[9px] sm:text-[10px] font-bold flex flex-col items-center justify-center transition cursor-pointer ${
                          isCurrent
                            ? "bg-sky-500 text-black border-white scale-105 shadow-lg"
                            : isHigh
                            ? "bg-emerald-500/35 border-emerald-400/70 text-emerald-100"
                            : isMid
                            ? "bg-purple-500/25 border-purple-400/50 text-purple-200"
                            : isDisc
                            ? "bg-white/15 border-white/30 text-white"
                            : "bg-white/5 border-white/10 text-white/40 hover:bg-white/10"
                        }`}
                      >
                        <span>{s.id}</span>
                        {hasRegion && <span className="w-1.5 h-1.5 rounded-full bg-amber-300 mt-0.5" />}
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap justify-center gap-4 mt-4 text-[11px] text-white/70">
                  <span>🟦 Focused Sector</span>
                  <span>🟩 High-Detail ({stream.highDetail.length})</span>
                  <span>🟪 Mid-LOD ({stream.midLod.length})</span>
                  <span>⬛ Unloaded ({stream.unloadedCount})</span>
                  <span>🟡 Major Region</span>
                </div>
              </div>

              <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3 h-fit">
                <div className="text-[10px] uppercase tracking-widest text-sky-300 font-bold">
                  Sector Telemetry • 10 km × 10 km
                </div>
                <h3 className="text-2xl font-extrabold italic uppercase">{focusSector.id}</h3>
                <div className="text-sm font-semibold text-white/90">{focusSector.biome}</div>
                <div className="text-xs text-white/65 space-y-1 pt-2 border-t border-white/10">
                  <div>Center: {focusSector.centerX / 1000} km E, {focusSector.centerZ / 1000} km S</div>
                  <div>Curvature drop @10km: {lunarCurvatureDropMeters(10_000).toFixed(2)} m</div>
                  <div>Streaming: {stream.highDetail.length} high / {stream.midLod.length} LOD / {stream.unloadedCount} unloaded</div>
                </div>
                {onWarpToSector && (
                  <button
                    type="button"
                    onClick={() => {
                      onDiscoverSector(focusSector.id);
                      const isCore = focusSector.id === "S55";
                      onWarpToSector(
                        isCore ? 0 : focusSector.centerX,
                        isCore ? 0 : focusSector.centerZ,
                        `${focusSector.id} • ${focusSector.biome}`
                      );
                      onClose();
                    }}
                    className="w-full py-2 rounded-full bg-gradient-to-r from-[#22c55e] to-[#0ea5e9] text-xs font-extrabold uppercase tracking-wider text-black cursor-pointer hover:brightness-110 transition"
                  >
                    🚀 {focusSector.id === "S55" ? "Return to Core Base (S55)" : `Warp to ${focusSector.id}`}
                  </button>
                )}
                {focusSector.regionId && (() => {
                  const reg = MAJOR_REGIONS_20.find((r) => r.id === focusSector.regionId)!;
                  return (
                    <div className="p-3.5 rounded-xl bg-purple-600/20 border border-purple-400/50 space-y-2 mt-2">
                      <div className="text-xs font-bold text-amber-300">{reg.name}</div>
                      <p className="text-[11px] text-white/75">{reg.summary}</p>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectRegion(reg);
                          onClose();
                        }}
                        className="w-full py-1.5 rounded-full bg-gradient-to-r from-[#0ea5e9] to-[#a855f7] text-xs font-bold cursor-pointer"
                      >
                        Track Region
                      </button>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {tab === "regions" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {MAJOR_REGIONS_20.map((r) => (
                <div key={r.id} className="rounded-xl border border-white/10 bg-white/5 p-3.5 space-y-1.5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase">
                      <span style={{ color: r.accent }}>{r.sectorId}</span>
                      <span className="text-white/55">{r.danger}</span>
                    </div>
                    <div className="text-xs font-bold mt-0.5">{r.name}</div>
                    <div className="text-[10px] text-white/60 mt-1">{r.summary}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onDiscoverSector(r.sectorId);
                      onSelectRegion(r);
                      const sec = WORLD_100K_SECTORS.find((s) => s.id === r.sectorId);
                      if (onWarpToSector && sec) {
                        const isCore = sec.id === "S55";
                        onWarpToSector(isCore ? 0 : sec.centerX, isCore ? 0 : sec.centerZ, `${r.name} (${r.sectorId})`);
                      }
                      onClose();
                    }}
                    className="w-full py-1.5 rounded-full bg-white/10 hover:bg-sky-500/30 text-[10px] font-bold cursor-pointer"
                  >
                    🚀 Warp &amp; Track
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === "ecosystem" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {ALIEN_ECOSYSTEM_20.map((s) => (
                <div key={s.id} className="rounded-xl border border-white/10 bg-white/5 p-3.5 space-y-1">
                  <div className="flex justify-between text-[10px] uppercase font-bold">
                    <span className={s.hostile ? "text-rose-300" : "text-emerald-300"}>
                      {s.hostile ? s.personality : "PEACEFUL"}
                    </span>
                    <span className="text-white/50">HP {s.maxHp}</span>
                  </div>
                  <div className="text-xs font-bold">{s.name}</div>
                  <div className="text-[10px] text-white/60">{s.habitat}</div>
                </div>
              ))}
            </div>
          )}

          {tab === "bosses" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MAJOR_BOSSES_10.map((b) => (
                <div key={b.id} className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] uppercase font-bold text-rose-300">Boss #{b.number} • {b.sectorId} • {b.phases} Phases</div>
                    <div className="text-sm font-bold">{b.name}</div>
                    <div className="text-[11px] text-white/70">Weak point: {b.weakPoint}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className="text-xs font-bold text-amber-300 whitespace-nowrap">+{b.rewardCoins} 🪙</span>
                    {onWarpToSector && (
                      <button
                        type="button"
                        onClick={() => {
                          onDiscoverSector(b.sectorId);
                          const sec = WORLD_100K_SECTORS.find((s) => s.id === b.sectorId);
                          if (sec) {
                            const isCore = sec.id === "S55";
                            onWarpToSector(isCore ? 0 : sec.centerX, isCore ? 0 : sec.centerZ, `Boss: ${b.name}`);
                          }
                          onClose();
                        }}
                        className="px-2.5 py-1 rounded-full bg-rose-500/25 hover:bg-rose-500/45 border border-rose-400/50 text-[10px] font-bold text-rose-100 cursor-pointer whitespace-nowrap"
                      >
                        🚀 Track Boss
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "story" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {GRAND_STORY_15.map((ch) => (
                <div key={ch.id} className="rounded-xl border border-white/10 bg-white/5 p-3.5 space-y-1">
                  <div className="flex justify-between text-[10px] font-bold uppercase">
                    <span className="text-fuchsia-300">Chapter {ch.chapter}</span>
                    <span className="text-amber-300">+{ch.rewardCoins} 🪙</span>
                  </div>
                  <div className="text-xs font-bold">{ch.title}</div>
                  <div className="text-[11px] text-white/60">{ch.summary}</div>
                </div>
              ))}
            </div>
          )}

          {tab === "challenges" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {([
                  { id: "all", label: "All 365 (First 60)" },
                  { id: "Rookie", label: "Rookie (1–60)" },
                  { id: "Veteran", label: "Veteran (61–150)" },
                  { id: "Elite", label: "Elite (151–260)" },
                  { id: "Legend", label: "Legend (261–365)" },
                  { id: "trials40", label: "Sector Trials (40)" },
                ] as const).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setChallengeTier(f.id)}
                    className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase cursor-pointer ${
                      challengeTier === f.id
                        ? "bg-sky-500 text-black"
                        : "bg-white/5 text-white/70 border border-white/10"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              {challengeTier === "trials40" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {CHALLENGES_40.map((c) => (
                    <div key={c.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                      <div className="flex justify-between text-[9px] uppercase font-bold text-sky-300">
                        <span>#{c.number} {c.category}</span>
                        <span className="text-amber-300">+{c.rewardCoins}</span>
                      </div>
                      <div className="text-xs font-semibold mt-0.5">{c.title}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {LUNAR_100_CHALLENGES.filter((c) =>
                    challengeTier === "all" ? c.number <= 60 : c.title.startsWith(challengeTier)
                  )
                    .slice(0, 60)
                    .map((c) => (
                      <div key={c.number} className="rounded-xl border border-white/10 bg-white/5 p-3 flex flex-col justify-between gap-2">
                        <div>
                          <div className="flex justify-between text-[9px] uppercase font-bold text-sky-300">
                            <span>#{c.number} • {c.type}</span>
                            <span className="text-amber-300">+{c.rewardCoins} 🪙</span>
                          </div>
                          <div className="text-xs font-semibold mt-0.5">{c.title}</div>
                          <div className="text-[10px] text-white/55 mt-0.5">{c.goal}</div>
                        </div>
                        {onWarpToSector && (
                          <button
                            type="button"
                            onClick={() => {
                              onWarpToSector(c.pos[0], c.pos[2], `CH #${c.number}: ${c.title}`);
                              onClose();
                            }}
                            className="w-full py-1 rounded-full bg-white/10 hover:bg-sky-500/30 text-[10px] font-bold cursor-pointer"
                          >
                            🎯 Track Challenge
                          </button>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
