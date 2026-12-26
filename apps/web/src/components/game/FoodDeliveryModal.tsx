"use client";

import React from "react";
import { Truck, X, MapPin, Clock, Coins } from "lucide-react";
import { O2_CITY_POS } from "./O2City3D";
import { VIP_CITY_POS } from "./VipMoonCity3D";
import {
  CYBER_CITY_POS,
  DOCKSIDE_CITY_POS,
  JAPANESE_TEMPLE_POS,
  PERSIAN_CITY_POS,
} from "./ExpandedCities3D";

export interface DeliveryContract {
  id: string;
  customer: string;
  dish: string;
  emoji: string;
  destination: [number, number, number];
  district: string;
  timeLimitSec: number;
  rewardXp: number;
  rewardCoins: number;
  accent: string;
}

export const DELIVERY_CONTRACTS: DeliveryContract[] = [
  {
    id: "del_o2_dosa",
    customer: "O2 Mega City Food Court",
    dish: "Hot Masala Dosa Pack ×4",
    emoji: "🥞",
    destination: O2_CITY_POS,
    district: "O2 MEGA CITY (NW)",
    timeLimitSec: 95,
    rewardXp: 240,
    rewardCoins: 140,
    accent: "#38BDF8",
  },
  {
    id: "del_vip_thali",
    customer: "VIP Moon City Penthouse",
    dish: "Royal Golden Thali ×2",
    emoji: "🍱",
    destination: VIP_CITY_POS,
    district: "VIP MOON CITY (NE)",
    timeLimitSec: 105,
    rewardXp: 290,
    rewardCoins: 185,
    accent: "#FACC15",
  },
  {
    id: "del_persian_chai",
    customer: "Persian Oasis Bazaar",
    dish: "Zero-G Filter Coffee Flasks",
    emoji: "☕",
    destination: PERSIAN_CITY_POS,
    district: "PERSIAN OASIS CITY (SE)",
    timeLimitSec: 115,
    rewardXp: 320,
    rewardCoins: 205,
    accent: "#F59E0B",
  },
  {
    id: "del_cyber_rasam",
    customer: "Cyber City 2099 Ramen Crew",
    dish: "Spicy Astronaut Rasam Bowls",
    emoji: "🍜",
    destination: CYBER_CITY_POS,
    district: "CYBER CITY 2099 (FAR SW)",
    timeLimitSec: 120,
    rewardXp: 350,
    rewardCoins: 225,
    accent: "#E879F9",
  },
  {
    id: "del_temple_sweets",
    customer: "Japanese Temple Guardians",
    dish: "Warm Gulab Jamun Box",
    emoji: "🍯",
    destination: JAPANESE_TEMPLE_POS,
    district: "JAPANESE TEMPLE (FAR NE)",
    timeLimitSec: 125,
    rewardXp: 360,
    rewardCoins: 235,
    accent: "#F87171",
  },
  {
    id: "del_dockside_snack",
    customer: "Dockside Harbor Crew",
    dish: "Crispy Samosa & Chutney",
    emoji: "🥟",
    destination: DOCKSIDE_CITY_POS,
    district: "DOCKSIDE HARBOR (NW)",
    timeLimitSec: 110,
    rewardXp: 310,
    rewardCoins: 195,
    accent: "#7DD3FC",
  },
];

interface FoodDeliveryModalProps {
  activeId: string | null;
  onStart: (contract: DeliveryContract) => void;
  onCancel: () => void;
  onClose: () => void;
}

export function FoodDeliveryModal({
  activeId,
  onStart,
  onCancel,
  onClose,
}: FoodDeliveryModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="bg-[#18100A] border-2 border-[#F59E0B] max-w-2xl w-full max-h-[88vh] overflow-y-auto touch-pan-y p-5 sm:p-6 space-y-4 rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
        <div className="flex items-center justify-between border-b border-white/15 pb-3">
          <div>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#FCD34D] flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#F59E0B]" /> Paati Express Delivery Dispatch
            </h2>
            <p className="text-[11px] text-[#FED7AA]/85">
              Accept an order → follow the golden waypoint on your minimap → deliver hot before time runs out!
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Delivery Dispatch"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {DELIVERY_CONTRACTS.map((c) => {
            const isActive = activeId === c.id;
            return (
              <div
                key={c.id}
                className="p-4 rounded-2xl bg-[#24180F] border-2 flex flex-col justify-between gap-3"
                style={{ borderColor: isActive ? "#4ADE80" : `${c.accent}80` }}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xl">{c.emoji}</span>
                    <span
                      className="text-[9px] font-display font-bold uppercase px-2 py-0.5 rounded-full bg-black/50"
                      style={{ color: c.accent }}
                    >
                      <MapPin className="w-2.5 h-2.5 inline mr-0.5" />
                      {c.district}
                    </span>
                  </div>
                  <p className="font-display font-bold text-sm text-white">{c.customer}</p>
                  <p className="text-xs text-[#FDE68A]">{c.dish}</p>
                  <div className="flex items-center gap-3 text-[11px] font-mono text-white/80 pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#7DD3FC]" /> {c.timeLimitSec}s
                    </span>
                    <span className="flex items-center gap-1 text-[#FCD34D]">
                      <Coins className="w-3 h-3" /> +{c.rewardCoins}
                    </span>
                    <span className="text-[#86EFAC]">+{c.rewardXp} XP</span>
                  </div>
                </div>
                {isActive ? (
                  <button
                    type="button"
                    onClick={onCancel}
                    className="py-2 rounded-xl bg-red-500/25 border border-red-400 text-red-200 font-display font-bold text-xs uppercase"
                  >
                    Cancel Active Run
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onStart(c)}
                    className="py-2 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] text-[#18100A] font-display font-bold text-xs uppercase active:scale-95 transition-transform"
                  >
                    Accept &amp; Deliver!
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
