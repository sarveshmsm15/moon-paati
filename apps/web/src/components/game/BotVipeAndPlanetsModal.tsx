"use client";

import React, { useState } from "react";
import { X, Bot, Rocket, Radar, CheckCircle2, Sparkles } from "lucide-react";
import {
  BOT_VIPE_TIPS,
  BOT_VIPE_UPGRADES,
  PLANETARY_DESTINATIONS,
  getZoneAtPosition,
  type ExpeditionSiteDef,
  type PlanetaryDestinationDef,
} from "@moon-paati/game-core";
import { playSfx } from "@/lib/audio";

export type BotPlanetTab = "bot" | "planets";

interface BotVipeAndPlanetsModalProps {
  initialTab?: BotPlanetTab;
  playerPos: { x: number; z: number };
  coins: number;
  expeditions: ExpeditionSiteDef[];
  openedChestIds: string[];
  botUpgrades: string[];
  exploredPlanets: string[];
  onBuyBotUpgrade: (id: string, cost: number) => void;
  onScanSweep: (bonusCoins: number, healBonus: boolean) => void;
  onLaunchPlanet: (planet: PlanetaryDestinationDef) => void;
  onSetWaypoint: (pos: [number, number, number], label: string) => void;
  onClose: () => void;
}

export function BotVipeAndPlanetsModal({
  initialTab = "bot",
  playerPos,
  coins,
  expeditions,
  openedChestIds,
  botUpgrades,
  exploredPlanets,
  onBuyBotUpgrade,
  onScanSweep,
  onLaunchPlanet,
  onSetWaypoint,
  onClose,
}: BotVipeAndPlanetsModalProps) {
  const [tab, setTab] = useState<BotPlanetTab>(initialTab);
  const [botMessage, setBotMessage] = useState("Ready to scan your surroundings! Choose a quick command below.");
  const [activePlanet, setActivePlanet] = useState<PlanetaryDestinationDef | null>(null);
  const [surveyPct, setSurveyPct] = useState(0);
  const mysteryStep = (() => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem("moonpaati_space_exp_v1") : null;
      return raw ? Number((JSON.parse(raw) as { unlockedMysteryStep?: number }).unlockedMysteryStep ?? 1) : 1;
    } catch {
      return 1;
    }
  })();

  const currentZone = getZoneAtPosition(playerPos.x, playerPos.z);

  const runScan = () => {
    const unopened = expeditions.filter((s) => !openedChestIds.includes(s.id));
    unopened.sort(
      (a, b) =>
        Math.hypot(playerPos.x - a.pos[0], playerPos.z - a.pos[2]) -
        Math.hypot(playerPos.x - b.pos[0], playerPos.z - b.pos[2])
    );
    const nearest = unopened[0];
    const hasMagnet = botUpgrades.includes("bot_magnet");
    const hasCharger = botUpgrades.includes("bot_turbo");
    playSfx("collect");
    onScanSweep(hasMagnet ? 15 : 0, hasCharger);
    if (nearest) {
      const dist = Math.round(Math.hypot(playerPos.x - nearest.pos[0], playerPos.z - nearest.pos[2]));
      setBotMessage(
        `Zone: ${currentZone.label}. Nearest unopened treasure cave: ${nearest.name} (${dist}m away)!${hasMagnet ? " +15 Bonus Coins!" : ""}`
      );
      if (botUpgrades.includes("bot_radar")) {
        onSetWaypoint(nearest.pos, `SCAN: ${nearest.name}`);
      }
    } else {
      setBotMessage(`Zone: ${currentZone.label}. All 6 outer treasure caves discovered — try Planetary Missions!`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/84 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="bg-[#070B18] border-2 border-[#38BDF8] max-w-3xl w-full max-h-[90vh] overflow-y-auto touch-pan-y p-5 space-y-4 rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.88)]">
        <div className="flex items-center justify-between border-b border-white/15 pb-3">
          <div>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#7DD3FC]">
              Bot Vipe Companion &amp; Planetary Shuttle
            </h2>
            <p className="text-[11px] text-[#CBD5E1]">
              Scripted on-device assistant • 🪐 {exploredPlanets.length}/{PLANETARY_DESTINATIONS.length} Worlds Surveyed • 🔮 Mystery {mysteryStep}/11
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Bot and Shuttle Hub"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              playSfx("click");
              setTab("bot");
              setActivePlanet(null);
            }}
            className={`px-3.5 py-2 rounded-xl border-2 text-xs font-display font-bold uppercase flex items-center gap-1.5 ${
              tab === "bot" ? "bg-[#38BDF8] text-[#051021] border-white" : "bg-[#111932] text-white/80 border-white/15"
            }`}
          >
            <Bot className="w-3.5 h-3.5" /> Bot Vipe
          </button>
          <button
            type="button"
            onClick={() => {
              playSfx("click");
              setTab("planets");
            }}
            className={`px-3.5 py-2 rounded-xl border-2 text-xs font-display font-bold uppercase flex items-center gap-1.5 ${
              tab === "planets" ? "bg-[#E879F9] text-[#1E1033] border-white" : "bg-[#111932] text-white/80 border-white/15"
            }`}
          >
            <Rocket className="w-3.5 h-3.5" /> Planetary Shuttle ({PLANETARY_DESTINATIONS.length})
          </button>
        </div>

        {/* TAB 1: BOT VIPE COMPANION */}
        {tab === "bot" && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#0C2138] border border-[#38BDF8]/60 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-xs font-bold uppercase text-[#7DD3FC]">🤖 Bot Vipe Status</p>
                <button
                  type="button"
                  onClick={runScan}
                  className="px-3.5 py-1.5 rounded-lg bg-[#22C55E] hover:bg-[#4ADE80] text-[#052E16] font-display font-bold text-xs uppercase flex items-center gap-1"
                >
                  <Radar className="w-3.5 h-3.5" /> Scan Area
                </button>
              </div>
              <p className="text-xs sm:text-sm text-white leading-relaxed">&ldquo;{botMessage}&rdquo;</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {BOT_VIPE_TIPS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      playSfx("hover");
                      setBotMessage(t.reply);
                    }}
                    className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-display font-bold text-[#FDE68A]"
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-display text-xs font-bold uppercase text-[#FCD34D] mb-2">Companion Upgrades</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {BOT_VIPE_UPGRADES.map((u) => {
                  const owned = botUpgrades.includes(u.id);
                  return (
                    <div key={u.id} className="p-3.5 rounded-xl bg-[#111932] border border-white/15 flex flex-col justify-between gap-2">
                      <div>
                        <span className="text-2xl">{u.emoji}</span>
                        <p className="font-display font-bold text-xs text-white mt-1">{u.name}</p>
                        <p className="text-[10px] text-[#CBD5E1]">{u.effect}</p>
                      </div>
                      {owned ? (
                        <span className="text-[10px] font-bold text-[#4ADE80] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Installed
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={coins < u.cost}
                          onClick={() => onBuyBotUpgrade(u.id, u.cost)}
                          className="py-1 rounded-lg bg-[#F59E0B] disabled:bg-slate-700 disabled:text-slate-400 text-[#18100A] font-display font-bold text-[10px] uppercase"
                        >
                          Install • 🪙 {u.cost}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PLANETARY EXPLORATION SHUTTLE */}
        {tab === "planets" && !activePlanet && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PLANETARY_DESTINATIONS.map((p) => {
              const done = exploredPlanets.includes(p.id);
              return (
                <div
                  key={p.id}
                  className="p-4 rounded-2xl border-2 flex flex-col justify-between gap-2.5"
                  style={{ backgroundColor: p.bg, borderColor: `${p.accent}90` }}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{p.emoji}</span>
                      <span className="text-[9px] font-mono font-bold uppercase text-[#FCD34D]">{p.difficulty}</span>
                    </div>
                    <p className="font-display font-bold text-sm text-white mt-1">{p.name}</p>
                    <p className="text-[10px] text-white/75">{p.atmosphere} • {p.resource}</p>
                    <p className="text-[10px] font-mono text-[#86EFAC] mt-1">
                      +{p.rewardCoins} 🪙 • +{p.rewardXp} XP • +{p.rewardTickets} 🎟️
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playSfx("jump");
                      setActivePlanet(p);
                      setSurveyPct(0);
                    }}
                    className="py-1.5 rounded-xl font-display font-bold text-xs uppercase text-[#070B18]"
                    style={{ backgroundColor: p.accent }}
                  >
                    {done ? "Revisit Expedition" : "Launch Shuttle →"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {tab === "planets" && activePlanet && (
          <div
            className="p-6 rounded-2xl border-2 space-y-4 text-center"
            style={{ backgroundColor: activePlanet.bg, borderColor: activePlanet.accent }}
          >
            <p className="text-5xl">{activePlanet.emoji}</p>
            <h3 className="font-display text-2xl font-bold text-white">{activePlanet.name}</h3>
            <p className="text-xs text-white/85">{activePlanet.objective}</p>
            <div className="w-full h-3 rounded-full bg-black/50 overflow-hidden max-w-md mx-auto">
              <div
                className="h-full transition-all duration-150"
                style={{ width: `${surveyPct}%`, backgroundColor: activePlanet.accent }}
              />
            </div>
            {surveyPct >= 100 ? (
              <div className="space-y-3">
                <p className="font-display font-bold text-sm text-[#86EFAC] flex items-center justify-center gap-1">
                  <Sparkles className="w-4 h-4" /> Collected {activePlanet.resource}! Survey Complete!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onLaunchPlanet(activePlanet);
                    setActivePlanet(null);
                  }}
                  className="px-6 py-2 rounded-xl bg-[#4ADE80] text-[#052E16] font-display font-bold text-xs uppercase"
                >
                  Claim Rewards &amp; Return
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playSfx("collect");
                  setSurveyPct((p) => Math.min(100, p + 25));
                }}
                className="px-6 py-2.5 rounded-full bg-white text-[#070B18] font-display font-bold text-xs uppercase active:scale-90 transition-transform"
              >
                🔬 Scan &amp; Extract ({surveyPct}%)
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
