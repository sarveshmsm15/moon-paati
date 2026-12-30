"use client";

import React, { useState } from "react";
import { GraduationCap, HardHat, PartyPopper, Route, Siren, X } from "lucide-react";
import {
  CHENNAI_STREET_FESTIVALS,
  CONSTRUCTION_SITES,
  EMERGENCY_DISPATCH_MISSIONS,
  SCHOOL_ACTIVITIES,
  UNDERGROUND_TUNNEL_PORTALS,
  type CityCivicAndFestivalState,
} from "@moon-paati/game-core";

interface EarthCivicFestivalsModalProps {
  open: boolean;
  civicState: CityCivicAndFestivalState;
  onCompleteSchool: (id: string) => void;
  onDispatchEmergency: (id: string) => void;
  onAdvanceConstruction: (siteId: string) => void;
  onTraverseTunnel: (portalId: string) => void;
  onAttendFestival: (id: string) => void;
  onClose: () => void;
}

export function EarthCivicFestivalsModal({
  open,
  civicState,
  onCompleteSchool,
  onDispatchEmergency,
  onAdvanceConstruction,
  onTraverseTunnel,
  onAttendFestival,
  onClose,
}: EarthCivicFestivalsModalProps) {
  const [tab, setTab] = useState<"school" | "emergency" | "construct" | "tunnels" | "festivals">("school");
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="earth-civic-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Civic Life, Construction, Tunnels &amp; Festivals
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Civic XP: {civicState.totalCivicXp} • Festivals: {civicState.attendedFestivalIds.length}/{CHENNAI_STREET_FESTIVALS.length}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Civic & Festivals"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 pb-2 border-b border-white/10 shrink-0">
          {[
            { id: "school" as const, label: "School", Icon: GraduationCap },
            { id: "emergency" as const, label: "Rescue", Icon: Siren },
            { id: "construct" as const, label: "Build", Icon: HardHat },
            { id: "tunnels" as const, label: "Tunnels", Icon: Route },
            { id: "festivals" as const, label: "Markets", Icon: PartyPopper },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-[9px] font-display font-bold uppercase cursor-pointer ${
                tab === id ? "bg-[#38BDF8] text-black" : "bg-[#111726] text-[#BDD6E6]/75 hover:bg-white/10"
              }`}
            >
              <Icon className="w-3 h-3" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "school" &&
            SCHOOL_ACTIVITIES.map((a) => {
              const done = civicState.completedSchoolIds.includes(a.id);
              return (
                <div key={a.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[9px] font-bold uppercase text-sky-300">{a.wing}</div>
                    <div className="font-bold text-white">{a.title}</div>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => onCompleteSchool(a.id)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                      done ? "bg-[#22C55E]/20 text-[#4ADE80]" : "bg-[#38BDF8] text-black"
                    }`}
                  >
                    {done ? "Completed ✓" : `+${a.rewardXp} XP`}
                  </button>
                </div>
              );
            })}

          {tab === "emergency" &&
            EMERGENCY_DISPATCH_MISSIONS.map((m) => {
              const done = civicState.dispatchedEmergencyIds.includes(m.id);
              return (
                <div key={m.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[9px] font-bold uppercase text-rose-300">{m.zone}</div>
                    <div className="font-bold text-white">{m.title}</div>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => onDispatchEmergency(m.id)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                      done ? "bg-[#22C55E]/20 text-[#4ADE80]" : "bg-rose-500 text-white"
                    }`}
                  >
                    {done ? "Dispatched ✓" : `Dispatch (+${m.rewardXp})`}
                  </button>
                </div>
              );
            })}

          {tab === "construct" &&
            CONSTRUCTION_SITES.map((site) => {
              const stg = civicState.constructionStages[site.id] ?? 1;
              return (
                <div key={site.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-white">{site.name}</div>
                    <div className="text-[10px] font-mono text-amber-300">
                      Stage {stg}/3: {site.stageNames[stg - 1]}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={stg >= 3}
                    onClick={() => onAdvanceConstruction(site.id)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                      stg >= 3 ? "bg-[#22C55E]/20 text-[#4ADE80]" : "bg-[#FBBF24] text-black"
                    }`}
                  >
                    {stg >= 3 ? "Built ✓" : "Build Next"}
                  </button>
                </div>
              );
            })}

          {tab === "tunnels" &&
            UNDERGROUND_TUNNEL_PORTALS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onTraverseTunnel(p.id);
                  onClose();
                }}
                className="w-full p-3 rounded-xl bg-[#111726] hover:bg-white/10 border border-white/15 flex items-center justify-between cursor-pointer"
              >
                <div className="text-left">
                  <div className="font-bold text-white">{p.name}</div>
                  <div className="text-[10px] font-mono text-[#BDD6E6]/70">Sub-Surface Service Link</div>
                </div>
                <span className="text-[10px] font-extrabold uppercase text-[#38BDF8]">Enter →</span>
              </button>
            ))}

          {tab === "festivals" &&
            CHENNAI_STREET_FESTIVALS.map((f) => {
              const done = civicState.attendedFestivalIds.includes(f.id);
              return (
                <div key={f.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[9px] font-bold uppercase text-pink-300">{f.location}</div>
                    <div className="font-bold text-white">{f.name}</div>
                    <div className="text-[10px] text-[#BDD6E6]/75">{f.specialty}</div>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => onAttendFestival(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                      done ? "bg-[#22C55E]/20 text-[#4ADE80]" : "bg-pink-500 text-white"
                    }`}
                  >
                    {done ? "Visited ✓" : "Celebrate"}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
