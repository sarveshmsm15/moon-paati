"use client";

import React, { useState } from "react";
import { X, RefreshCw, Truck, Zap, Store, Compass, CheckCircle2 } from "lucide-react";
import {
  LUNAR_EVENTS,
  RESTAURANT_UPGRADES,
  type GeneratedMission,
  type LunarEventDef,
} from "@moon-paati/game-core";
import { playSfx } from "@/lib/audio";

export type HubTab = "missions" | "fleet" | "events" | "empire";

interface Phase7HubModalProps {
  initialTab?: HubTab;
  missions: GeneratedMission[];
  activeMission: GeneratedMission | null;
  coins: number;
  reputation: number;
  ownedUpgrades: string[];
  activeEvent: LunarEventDef | null;
  eventTimeLeft: number;
  botMode: "patrol" | "follow";
  activeVehicle: "none" | "bike" | "car" | "scooter" | "drone";
  onRerollMissions: () => void;
  onAcceptMission: (m: GeneratedMission) => void;
  onToggleBotMode: () => void;
  onSelectVehicle: (v: "none" | "bike" | "car" | "scooter" | "drone") => void;
  onTriggerEvent: (evt: LunarEventDef) => void;
  onBuyUpgrade: (id: string, cost: number, repGain: number) => void;
  onCollectRevenue: (amount: number) => void;
  onClose: () => void;
}

export function Phase7HubModal({
  initialTab = "missions",
  missions,
  activeMission,
  coins,
  reputation,
  ownedUpgrades,
  activeEvent,
  eventTimeLeft,
  botMode,
  activeVehicle,
  onRerollMissions,
  onAcceptMission,
  onToggleBotMode,
  onSelectVehicle,
  onTriggerEvent,
  onBuyUpgrade,
  onCollectRevenue,
  onClose,
}: Phase7HubModalProps) {
  const [tab, setTab] = useState<HubTab>(initialTab);

  const totalRev = RESTAURANT_UPGRADES.filter((u) => ownedUpgrades.includes(u.id)).reduce(
    (sum, u) => sum + u.revenuePerClaim,
    20
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="bg-[#090F1E] border-2 border-[#38BDF8] max-w-3xl w-full max-h-[90vh] overflow-y-auto touch-pan-y p-5 space-y-4 rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/15 pb-3">
          <div>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#7DD3FC]">
              Infinite Lunar World Hub
            </h2>
            <p className="text-[11px] text-[#CBD5E1]">
              🪙 {coins} Coins • ⭐ {reputation} Reputation
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close World Hub"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "missions" as const, label: "Infinite Missions", icon: Compass },
            { id: "fleet" as const, label: "Delivery Fleet", icon: Truck },
            { id: "events" as const, label: "Lunar Events", icon: Zap },
            { id: "empire" as const, label: "Paati's Empire", icon: Store },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                playSfx("click");
                setTab(t.id);
              }}
              className={`px-3.5 py-2 rounded-xl border-2 text-xs font-display font-bold uppercase flex items-center gap-1.5 transition-all ${
                tab === t.id
                  ? "bg-[#38BDF8] text-[#051021] border-white"
                  : "bg-[#111C33] text-white/80 border-white/15 hover:border-white/40"
              }`}
            >
              <t.icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: INFINITE MISSION BOARD */}
        {tab === "missions" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#CBD5E1]">Seeded endless quests tied to real world destinations &amp; mechanics.</p>
              <button
                type="button"
                onClick={() => {
                  playSfx("click");
                  onRerollMissions();
                }}
                className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-display font-bold uppercase flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Reroll
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {missions.map((m) => {
                const isActive = activeMission?.id === m.id;
                return (
                  <div
                    key={m.id}
                    className={`p-4 rounded-2xl border-2 flex flex-col justify-between gap-2.5 ${
                      isActive ? "bg-[#052E16]/70 border-[#4ADE80]" : "bg-[#111C33] border-white/15"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                        <span className="text-[#FCD34D] uppercase">{m.difficulty}</span>
                        <span className="text-[#7DD3FC] uppercase">{m.category}</span>
                      </div>
                      <p className="font-display font-bold text-sm text-white">
                        {m.emoji} {m.title}
                      </p>
                      <p className="text-[11px] text-[#CBD5E1]">{m.description}</p>
                      <p className="text-[11px] font-mono text-[#86EFAC]">
                        +{m.rewardXp} XP • +{m.rewardCoins} 🪙
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAcceptMission(m)}
                      className="py-1.5 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] text-[#18100A] font-display font-bold text-xs uppercase"
                    >
                      {isActive ? "Active • Waypoint Set" : "Accept Quest"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: DELIVERY FLEET (RIDEABLE SCOOTER, AUTONOMOUS BOT, FLYING DRONE) */}
        {tab === "fleet" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-[#111C33] border-2 border-[#F59E0B]/70 flex flex-col justify-between gap-3">
              <div>
                <p className="text-2xl">🛵</p>
                <p className="font-display font-bold text-sm text-[#FCD34D] mt-1">Delivery Scooter</p>
                <p className="text-[11px] text-[#CBD5E1]">Fast nimble driving (34 m/s) for hot city deliveries! Press V to dismount.</p>
              </div>
              <button
                type="button"
                onClick={() => onSelectVehicle(activeVehicle === "scooter" ? "none" : "scooter")}
                className="py-2 rounded-xl bg-[#F59E0B] text-[#18100A] font-display font-bold text-xs uppercase"
              >
                {activeVehicle === "scooter" ? "Dismount" : "Ride Scooter"}
              </button>
            </div>
            <div className="p-4 rounded-2xl bg-[#111C33] border-2 border-[#4ADE80]/70 flex flex-col justify-between gap-3">
              <div>
                <p className="text-2xl">🤖</p>
                <p className="font-display font-bold text-sm text-[#86EFAC] mt-1">Delivery Bot</p>
                <p className="text-[11px] text-[#CBD5E1]">Autonomous wheeled courier that follows you or patrols Paati&apos;s Bay!</p>
              </div>
              <button
                type="button"
                onClick={onToggleBotMode}
                className="py-2 rounded-xl bg-[#4ADE80] text-[#052E16] font-display font-bold text-xs uppercase"
              >
                {botMode === "follow" ? "Switch to Patrol" : "Call Bot to Follow"}
              </button>
            </div>
            <div className="p-4 rounded-2xl bg-[#111C33] border-2 border-[#38BDF8]/70 flex flex-col justify-between gap-3">
              <div>
                <p className="text-2xl">🚁</p>
                <p className="font-display font-bold text-sm text-[#7DD3FC] mt-1">Flying Cargo Drone</p>
                <p className="text-[11px] text-[#CBD5E1]">High-altitude lunar flight (42 m/s, Space to climb!) over every crater!</p>
              </div>
              <button
                type="button"
                onClick={() => onSelectVehicle(activeVehicle === "drone" ? "none" : "drone")}
                className="py-2 rounded-xl bg-[#38BDF8] text-[#051021] font-display font-bold text-xs uppercase"
              >
                {activeVehicle === "drone" ? "Land Drone" : "Pilot Drone"}
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: DYNAMIC LUNAR EVENTS DIRECTOR */}
        {tab === "events" && (
          <div className="space-y-3">
            {activeEvent && (
              <div className="p-3.5 rounded-xl bg-[#1E1033] border-2 border-[#E879F9] flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-white">
                  {activeEvent.emoji} LIVE: {activeEvent.title} ({eventTimeLeft}s left)
                </span>
                <span className="font-mono text-[#FCD34D]">+{activeEvent.rewardCoins} 🪙</span>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[48vh] overflow-y-auto touch-pan-y pr-1">
              {LUNAR_EVENTS.map((evt) => (
                <div
                  key={evt.id}
                  className="p-3 rounded-xl bg-[#111C33] border border-white/15 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-display font-bold text-xs text-white truncate">
                      {evt.emoji} {evt.title}
                    </p>
                    <p className="text-[10px] text-[#CBD5E1] line-clamp-2">{evt.description}</p>
                    <p className="text-[10px] font-mono text-[#86EFAC] mt-0.5">
                      +{evt.rewardXp} XP • +{evt.rewardCoins} 🪙
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTriggerEvent(evt)}
                    className="shrink-0 px-3 py-1.5 rounded-lg bg-[#9333EA] hover:bg-[#A855F7] text-white font-display font-bold text-[10px] uppercase"
                  >
                    Start
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: PAATI'S RESTAURANT EMPIRE */}
        {tab === "empire" && (
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-[#24180F] border-2 border-[#F59E0B] flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display font-bold text-sm text-[#FCD34D]">
                  Daily Kitchen Payout Ready
                </p>
                <p className="text-xs text-[#FDE68A]">
                  Owning {ownedUpgrades.length}/{RESTAURANT_UPGRADES.length} expansions • ⭐ {reputation} Reputation
                </p>
              </div>
              <button
                type="button"
                onClick={() => onCollectRevenue(totalRev)}
                className="px-4 py-2 rounded-xl bg-[#22C55E] hover:bg-[#4ADE80] text-[#052E16] font-display font-bold text-xs uppercase"
              >
                Collect +{totalRev} 🪙
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {RESTAURANT_UPGRADES.map((u) => {
                const owned = ownedUpgrades.includes(u.id);
                const canAfford = coins >= u.cost;
                return (
                  <div
                    key={u.id}
                    className="p-4 rounded-2xl bg-[#111C33] border-2 border-white/15 flex flex-col justify-between gap-2.5"
                  >
                    <div>
                      <p className="font-display font-bold text-sm text-white">
                        {u.emoji} {u.name}
                      </p>
                      <p className="text-[11px] text-[#CBD5E1]">{u.description}</p>
                      <p className="text-[10px] font-mono text-[#86EFAC] mt-1">
                        +{u.revenuePerClaim} 🪙 payout • +{u.reputationGain} Rep
                      </p>
                    </div>
                    {owned ? (
                      <span className="text-xs font-display font-bold text-[#4ADE80] flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Unlocked
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyUpgrade(u.id, u.cost, u.reputationGain)}
                        className="py-1.5 rounded-xl bg-[#F59E0B] disabled:bg-slate-700 disabled:text-slate-400 text-[#18100A] font-display font-bold text-xs uppercase"
                      >
                        Buy • 🪙 {u.cost}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
