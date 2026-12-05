"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Play,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Sprout,
  Utensils,
  Sparkles,
  Rocket,
  Shield,
  Users,
  Gamepad2,
} from "lucide-react";
import { Ev2HexButton } from "@/components/ui/Ev2Button";
import { playSfx } from "@/lib/audio";
import { getAssetPath } from "@/lib/assetPath";

const SpaceBackdropCanvas = dynamic(
  () => import("@/components/SpaceBackdropCanvas").then((m) => m.SpaceBackdropCanvas),
  { ssr: false }
);

const ROADMAP_MILESTONES = [
  {
    phase: "PHASE 01",
    title: "Lunar Base & GTA Minimap",
    status: "LIVE NOW",
    desc: "Explore the South Pole Moon Base with a live GTA-style radar minimap, waypoints, zoom controls, and real-time coordinate tracking.",
  },
  {
    phase: "PHASE 02",
    title: "Hydroponic Greenhouse",
    status: "LIVE NOW",
    desc: "Unlock irrigation systems inside the glass dome to harvest fresh tomatoes, green chillies, coriander, and lunar rice.",
  },
  {
    phase: "PHASE 03",
    title: "Crater Zone & Alien Combat",
    status: "LIVE NOW",
    desc: "Venture into the Crater Exploration Zone, dodge energy bolts, and stun patrolling one-eyed green aliens with your blaster.",
  },
  {
    phase: "PHASE 04",
    title: "Paati's Kitchen & Feast",
    status: "LIVE NOW",
    desc: "Deliver collected ingredients back to Paati's kitchen, cook Special Dosa & Lunar Sambar, and earn XP + Lunar Coins.",
  },
  {
    phase: "PHASE 05",
    title: "Duo Co-op Multiplayer",
    status: "COMING SOON",
    desc: "Team up with a second astronaut in real-time WebSocket co-op rooms. Currently in staging while Solo Adventure leads the mission.",
  },
];

const CREW_SUITS = [
  {
    id: "arjun",
    name: "Arjun — Explorer",
    tag: "SOLO HERO",
    role: "Scout & Stun Blaster",
    desc: "Equipped with EVA thrusters, GTA tactical radar, and an energy stunner for Crater Zone patrols.",
    accent: "#D91F40",
  },
  {
    id: "paati",
    name: "Paati — Master Chef",
    tag: "KITCHEN",
    role: "Culinary Commander",
    desc: "Runs the Lunar Kitchen dome, guiding every ingredient run with Tanglish wisdom and authentic recipes.",
    accent: "#FCD052",
  },
  {
    id: "kavya",
    name: "Dr. Kavya — Botanist",
    tag: "GREENHOUSE",
    role: "Hydroponics Lead",
    desc: "Maintains the glass greenhouse dome, irrigation valves, and fresh tomato, chilli, and coriander beds.",
    accent: "#1DE29B",
  },
  {
    id: "mani",
    name: "Mani — Sous-Chef",
    tag: "PREP BAY",
    role: "Spice & Rice Specialist",
    desc: "Keeps lunar rice canisters stocked and preps the dosa tawa for high-speed solo deliveries.",
    accent: "#8840E6",
  },
  {
    id: "unit7",
    name: "Unit-7 — Helper Bot",
    tag: "DRONE",
    role: "Recon & Radar Companion",
    desc: "Hovering companion unit assisting with crater scans, crystal pickups, and alien patrol alerts.",
    accent: "#D91F40",
  },
];

const COALITION_ROLES = [
  {
    id: "forager",
    name: "Greenhouse Forager",
    specialty: "Irrigation & Fresh Harvest",
    stat: "+25% Harvest Speed",
    color: "#1DE29B",
  },
  {
    id: "striker",
    name: "Crater Striker",
    specialty: "Alien Stun & Crystal Runs",
    stat: "1.5s Faster Stun Recharge",
    color: "#D91F40",
  },
  {
    id: "chef",
    name: "Lunar Chef",
    specialty: "Kitchen Combo Multiplier",
    stat: "+30% Dish XP Bonus",
    color: "#FCD052",
  },
  {
    id: "pilot",
    name: "Rover Navigator",
    specialty: "Outpost & Crater Recon",
    stat: "+20% Sprint Endurance",
    color: "#8840E6",
  },
];

export default function HomePage() {
  const [roadmapIdx, setRoadmapIdx] = useState(0);
  const [suitIdx, setSuitIdx] = useState(0);
  const [selectedRole, setSelectedRole] = useState(COALITION_ROLES[1]);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const activeMilestone = ROADMAP_MILESTONES[roadmapIdx];
  const activeSuit = CREW_SUITS[suitIdx];

  return (
    <div className="relative bg-[#000015] text-white overflow-x-hidden">
      {/* =========================================================
          1. EV2 INTRO SECTION (.intro-section)
      ========================================================= */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[#000015] pt-20 pb-16">
        <SpaceBackdropCanvas />

        {/* Uploaded Moon Globe Atmospheric Backdrop */}
        <img
          src={getAssetPath("/images/moon-globe.jpg")}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-screen z-[1]"
        />

        {/* EV2 Cosmic Radial Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, rgba(136,64,230,0.22) 0%, rgba(217,31,64,0.12) 28%, rgba(0,0,21,0.88) 72%)",
          }}
        />

        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center flex flex-col items-center gap-6">
          {/* EV2-style Geometric Emblem */}
          <div className="ev2-float flex flex-col items-center gap-3">
            <svg
              viewBox="0 0 69 39"
              className="w-28 sm:w-44 h-auto drop-shadow-[0_0_28px_rgba(217,31,64,0.45)]"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M11 0H31L22 17H36L45 0H65L69 7L57 27H43L49 15H38L27 39L19 20H5L0 11L11 0Z"
                fill="#FFFFFF"
              />
            </svg>
            <span className="font-orbitron text-[11px] sm:text-xs font-bold uppercase tracking-[0.35em] text-[#D91F40]">
              SOLO 3D LUNAR ADVENTURE
            </span>
          </div>

          <h1 className="font-orbitron text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-[0.08em] text-white leading-none">
            MOON PAATI
          </h1>

          <p className="orbitro-24 text-white/90 max-w-md">
            Suit up and <br className="hidden sm:block" />
            feed the Moon
          </p>

          <p className="roboto-16 text-white/70 max-w-xl">
            Explore the South Pole lunar settlement in real-time 3D, navigate with your GTA-style
            minimap, stun crater aliens, and bring fresh ingredients home to Paati&apos;s kitchen.
          </p>

          {/* EV2 Red Hexagonal Play CTA */}
          <div className="relative mt-4 flex flex-col items-center gap-4">
            <span
              aria-hidden="true"
              className="ev2-pulse-ring absolute -inset-3 rounded-full border border-[#D91F40]/50 pointer-events-none"
            />
            <Ev2HexButton
              href="/play?mode=solo"
              label="Play Now"
              variant="red"
              size="lg"
              title="Play Now"
            />
            <div className="flex flex-wrap items-center justify-center gap-5 pt-2 font-orbitron text-[11px] uppercase tracking-[0.18em] text-white/65">
              <span>14 Blender 3D Assets</span>
              <span className="w-1 h-1 rounded-full bg-[#D91F40]" />
              <span>GTA Radar Minimap</span>
              <span className="w-1 h-1 rounded-full bg-[#1DE29B]" />
              <Link href="/arcade" className="text-white hover:text-[#D91F40] transition-colors">
                Mini-Game Arcade →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. EV2 ABOUT SECTION (.about-section) + METEORS + WHITE FOG
      ========================================================= */}
      <section
        id="about"
        className="relative bg-[#0C071D] text-white pt-24 pb-36 sm:pb-48 overflow-hidden"
      >
        <img
          src={getAssetPath("/images/moon-surface.jpg")}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-luminosity"
        />
        {/* Animated Diagonal Meteors */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="ev2-meteor absolute top-8 right-[18%] w-40 h-[2px] bg-gradient-to-l from-white via-[#D91F40] to-transparent opacity-70" />
          <div
            className="ev2-meteor absolute top-24 right-[45%] w-56 h-[2px] bg-gradient-to-l from-[#1DE29B] via-white to-transparent opacity-60"
            style={{ animationDelay: "1.6s" }}
          />
          <div
            className="ev2-meteor absolute top-14 right-[70%] w-32 h-[1.5px] bg-gradient-to-l from-[#FCD052] to-transparent opacity-50"
            style={{ animationDelay: "2.9s" }}
          />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center flex flex-col items-center gap-6">
          <h2 className="section-title section-title--large text-white">About game</h2>
          <p className="roboto-16 text-white/80 leading-relaxed">
            Step onto the lunar frontier where hungry astronauts and alien patrols collide. You,
            the chosen Moon Base explorer, hold the key to Paati&apos;s feast. Navigate the Glass
            Greenhouse, brave the Crater Exploration Zone, stun patrolling one-eyed aliens, and
            deliver fresh tomatoes, onions, chillies, and lunar rice back to Paati&apos;s kitchen.
          </p>
        </div>

        {/* White Fog Transition into Video Section */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 sm:h-44"
          style={{
            background:
              "linear-gradient(180deg, rgba(12,7,29,0) 0%, rgba(255,255,255,0.65) 65%, #FFFFFF 100%)",
          }}
        />
      </section>

      {/* =========================================================
          3. EV2 VIDEO / LIVE SHOWCASE SECTION (.video-section)
      ========================================================= */}
      <section className="relative bg-white text-[#100F2C] pb-20 sm:pb-28 -mt-4 z-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="ev2-video-clip relative bg-[#100F2C] text-white overflow-hidden shadow-[0_30px_80px_rgba(16,15,44,0.35)] aspect-[16/9] sm:aspect-[1920/850] flex items-center justify-center">
            {/* Cosmic HUD Overlay inside clipped frame */}
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 30% 35%, rgba(136,64,230,0.38) 0%, rgba(16,15,44,0.92) 55%, #000015 100%)",
              }}
            />

            {/* Top-left mini telemetry */}
            <div className="absolute top-6 left-6 sm:top-10 sm:left-10 z-10 flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1DE29B] animate-pulse" />
              <span className="font-orbitron text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-white/80">
                LIVE 3D SECTOR • SOUTH POLE BASE
              </span>
            </div>

            {/* Center Mission Preview */}
            <div className="relative z-10 max-w-2xl mx-auto px-6 text-center flex flex-col items-center gap-4">
              <span className="font-orbitron text-xs font-bold uppercase tracking-[0.28em] text-[#FCD052]">
                SOLO ADVENTURE VERTICAL SLICE
              </span>
              <h3 className="font-orbitron text-2xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-wide text-white">
                EXPLORE. STUN. COOK.
              </h3>
              <p className="roboto-16 text-white/75 max-w-lg hidden sm:block">
                Track every zone on your live GTA-style radar, collect hydroponic crops &amp; crater
                onions, and cook Special Dosa with Paati.
              </p>

              <div className="grid grid-cols-3 gap-3 sm:gap-5 pt-2 w-full max-w-md">
                <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2.5">
                  <Sprout className="w-4 h-4 text-[#1DE29B] mx-auto mb-1" />
                  <p className="font-orbitron text-[10px] sm:text-xs font-bold">GREENHOUSE</p>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2.5">
                  <Crosshair className="w-4 h-4 text-[#D91F40] mx-auto mb-1" />
                  <p className="font-orbitron text-[10px] sm:text-xs font-bold">ALIEN PATROLS</p>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2.5">
                  <Utensils className="w-4 h-4 text-[#FCD052] mx-auto mb-1" />
                  <p className="font-orbitron text-[10px] sm:text-xs font-bold">PAATI KITCHEN</p>
                </div>
              </div>
            </div>

            {/* Bottom-right EV2 Video-style Hex CTA */}
            <div className="absolute bottom-5 right-5 sm:bottom-10 sm:right-10 z-20">
              <Ev2HexButton
                href="/play?mode=solo"
                variant="red"
                size="md"
                icon={<Play className="w-5 h-5 fill-white" />}
                outText="LAUNCH SOLO 3D"
              />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          4. EV2 FORM SECTION (.form-section) — FOLLOW US / DISPATCH
      ========================================================= */}
      <section className="relative bg-[#000015] text-white py-24 sm:py-36 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(217,31,64,0.18) 0%, rgba(42,15,110,0.22) 35%, #000015 75%)",
          }}
        />
        <div className="relative z-10 max-w-xl mx-auto px-6 text-center flex flex-col items-center gap-6">
          <h2 className="section-title section-title--large text-[#D91F40]">Follow us</h2>
          <p className="roboto-16 text-white/75">
            Join the Lunar Settlement dispatch for new recipes, Crater Zone expansions, and Duo Co-op
            launch alerts.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newsletterEmail.trim()) {
                playSfx("click");
                setSubscribed(true);
                setNewsletterEmail("");
              }
            }}
            className="w-full flex flex-col items-center gap-8 mt-4"
          >
            <label className="w-full max-w-md flex flex-col text-left border-b-2 border-white/40 focus-within:border-[#D91F40] pb-2 transition-colors">
              <span className="font-orbitron text-[10px] uppercase tracking-[0.2em] text-white/50 mb-1">
                SETTLEMENT COMMS EMAIL
              </span>
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => {
                  setSubscribed(false);
                  setNewsletterEmail(e.target.value);
                }}
                placeholder="astronaut@moonpaati.space"
                className="bg-transparent text-white placeholder:text-white/30 font-roboto text-base outline-none"
                required
              />
            </label>

            {subscribed ? (
              <p className="font-orbitron text-xs uppercase tracking-[0.2em] text-[#1DE29B]">
                SIGNAL LOCKED — WELCOME TO LUNAR BASE!
              </p>
            ) : null}

            <Ev2HexButton type="submit" label="Join" variant="red" size="lg" />
          </form>
        </div>
      </section>

      {/* =========================================================
          5. EV2 ROADMAP SECTION (.roadmap-section)
      ========================================================= */}
      <section
        id="roadmap"
        className="relative bg-[#0C071D] text-white py-24 sm:py-32 overflow-hidden border-t border-white/5"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-xl mb-14">
            <span className="font-orbitron text-xs font-bold uppercase tracking-[0.25em] text-[#D91F40]">
              MISSION TIMELINE
            </span>
            <h2 className="section-title section-title--large text-white mt-3">Journey Ahead</h2>
            <p className="roboto-16 text-white/75 mt-4">
              Solo Adventure is playable right now with full 3D exploration, greenhouse puzzles, and
              alien combat. Duo Co-op is slated for Phase 05.
            </p>
          </div>

          {/* Curved Arc + Hexagonal Nodes */}
          <div className="relative py-8">
            <div
              aria-hidden="true"
              className="hidden md:block absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-[#D91F40]/20 via-[#8840E6]/60 to-[#1DE29B]/30"
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 relative z-10">
              {ROADMAP_MILESTONES.map((m, idx) => {
                const active = idx === roadmapIdx;
                return (
                  <button
                    key={m.phase}
                    type="button"
                    onClick={() => {
                      playSfx("click");
                      setRoadmapIdx(idx);
                    }}
                    className={`group flex flex-col items-center text-center gap-3 p-4 rounded-2xl transition-all ${
                      active
                        ? "bg-[#151026] border border-[#D91F40]/60 shadow-[0_0_30px_rgba(217,31,64,0.2)]"
                        : "bg-white/[0.03] border border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div
                      className={`btn-clip-icon sm flex items-center justify-center ${
                        active ? "red" : "dark"
                      }`}
                    >
                      <span className="font-orbitron text-xs font-bold text-white">
                        0{idx + 1}
                      </span>
                    </div>
                    <span className="font-orbitron text-[10px] font-bold uppercase tracking-[0.18em] text-[#D91F40]">
                      {m.status}
                    </span>
                    <span className="font-orbitron text-xs sm:text-sm font-bold text-white">
                      {m.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Milestone Card + Prev/Next Hex Controls */}
          <div className="mt-10 bg-[#151026]/90 border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="font-orbitron text-xs font-bold uppercase tracking-[0.2em] text-[#D91F40]">
                  {activeMilestone.phase}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-orbitron font-bold uppercase tracking-wider bg-white/10 text-[#1DE29B]">
                  {activeMilestone.status}
                </span>
              </div>
              <h3 className="orbitro-24 text-white">{activeMilestone.title}</h3>
              <p className="roboto-16 text-white/75 mt-2 max-w-2xl">{activeMilestone.desc}</p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Ev2HexButton
                variant="dark"
                size="sm"
                title="Previous Milestone"
                icon={<ChevronLeft className="w-4 h-4" />}
                onClick={() =>
                  setRoadmapIdx(
                    (i) => (i - 1 + ROADMAP_MILESTONES.length) % ROADMAP_MILESTONES.length
                  )
                }
              />
              <Ev2HexButton
                variant="red"
                size="sm"
                title="Next Milestone"
                icon={<ChevronRight className="w-4 h-4" />}
                onClick={() => setRoadmapIdx((i) => (i + 1) % ROADMAP_MILESTONES.length)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          6. EV2 BUNDLES / CREW SHOWCASE (.bundles-section)
      ========================================================= */}
      <section
        id="suits"
        className="relative bg-[#000015] text-white py-24 sm:py-32 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 75% 50%, rgba(136,64,230,0.22) 0%, rgba(0,0,21,0.95) 60%)",
          }}
        />
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-10 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 flex flex-col items-start gap-4">
            <span className="font-orbitron text-xs font-bold uppercase tracking-[0.22em] text-[#D91F40]">
              BLENDER 3D CHARACTERS
            </span>
            <h2 className="section-title section-title--large text-white">Lunar Crew &amp; Suits</h2>
            <p className="roboto-16 text-white/75">
              Every character, rover, drone, and alien patrol in MOON PAATI is crafted as a custom
              3D PBR model. Cycle through the settlement roster below.
            </p>
            <div className="flex items-center gap-3 pt-4">
              <Ev2HexButton
                variant="dark"
                size="sm"
                title="Previous Character"
                icon={<ChevronLeft className="w-4 h-4" />}
                onClick={() => setSuitIdx((i) => (i - 1 + CREW_SUITS.length) % CREW_SUITS.length)}
              />
              <Ev2HexButton
                variant="red"
                size="sm"
                title="Next Character"
                icon={<ChevronRight className="w-4 h-4" />}
                onClick={() => setSuitIdx((i) => (i + 1) % CREW_SUITS.length)}
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative rounded-3xl bg-[#151026] border border-white/10 p-8 sm:p-10 shadow-[0_25px_70px_rgba(0,0,0,0.6)]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-orbitron text-xs uppercase tracking-[0.2em] text-white/50">
                    {activeSuit.role}
                  </span>
                  <h3 className="orbitro-30 text-white mt-2 uppercase">{activeSuit.name}</h3>
                </div>
                <span className="bg-white text-[#D91F40] font-orbitron text-xs font-extrabold px-3 py-1.5 uppercase tracking-wider shrink-0">
                  {activeSuit.tag}
                </span>
              </div>

              <p className="roboto-16 text-white/80 mt-5 max-w-xl">{activeSuit.desc}</p>

              {/* Roster Selector Pills */}
              <div className="flex flex-wrap gap-2 mt-8">
                {CREW_SUITS.map((suit, idx) => (
                  <button
                    key={suit.id}
                    type="button"
                    onClick={() => {
                      playSfx("click");
                      setSuitIdx(idx);
                    }}
                    className={`px-3.5 py-2 rounded-xl font-orbitron text-[11px] font-bold uppercase tracking-wider transition-all ${
                      idx === suitIdx
                        ? "bg-[#D91F40] text-white"
                        : "bg-white/5 text-white/70 hover:bg-white/10"
                    }`}
                  >
                    {suit.name.split(" — ")[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          7. EV2 COALITION / ROLE SELECTOR (.coalition-section)
      ========================================================= */}
      <section className="relative bg-white text-[#100F2C] py-24 sm:py-32">
        <div className="max-w-7xl mx-auto px-5 sm:px-10 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <span className="font-orbitron text-xs font-bold uppercase tracking-[0.22em] text-[#D91F40]">
              TACTICAL SPECIALIZATION
            </span>
            <h2 className="section-title section-title--large text-[#100F2C] mt-3">
              Pick your role
            </h2>
            <p className="roboto-16 text-[#353C45] mt-4">
              Choose how you tackle the South Pole settlement — from greenhouse harvesting to
              crater combat and high-speed kitchen runs.
            </p>
            <div className="mt-8">
              <Ev2HexButton
                href="/play?mode=solo"
                variant="dark"
                size="md"
                icon={<Rocket className="w-5 h-5" />}
                outText={`DEPLOY AS ${selectedRole.name.split(" ")[0].toUpperCase()}`}
              />
            </div>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            {COALITION_ROLES.map((role) => {
              const active = role.id === selectedRole.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onMouseEnter={() => playSfx("hover")}
                  onClick={() => {
                    playSfx("click");
                    setSelectedRole(role);
                  }}
                  className={`text-left p-6 rounded-2xl border-2 transition-all ${
                    active
                      ? "bg-[#100F2C] text-white border-[#D91F40] shadow-xl -translate-y-1"
                      : "bg-[#EAE8ED] text-[#100F2C] border-transparent hover:border-[#100F2C]/25"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <Shield
                      className="w-5 h-5"
                      style={{ color: active ? role.color : "#100F2C" }}
                    />
                    <span
                      className={`font-orbitron text-[10px] font-bold uppercase tracking-widest ${
                        active ? "text-[#FCD052]" : "text-[#7F7A85]"
                      }`}
                    >
                      {role.stat}
                    </span>
                  </div>
                  <h3 className="orbitro-18 uppercase">{role.name}</h3>
                  <p
                    className={`text-sm mt-1.5 ${
                      active ? "text-white/75" : "text-[#353C45]"
                    }`}
                  >
                    {role.specialty}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          8. EV2 PLANET SECTIONS (.planet-1 & .planet-2)
      ========================================================= */}
      <section className="relative bg-white">
        {/* Planet 1 — Solo Adventure */}
        <div className="ev2-planet-mask-1 relative bg-[#100F2C] text-white py-28 sm:py-40">
          <img
            src={getAssetPath("/images/moon-surface.jpg")}
            alt="Lunar Crater Surface"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(95deg, rgba(16,15,44,0.95) 0%, rgba(16,15,44,0.78) 52%, rgba(217,31,64,0.28) 100%)",
            }}
          />
          <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-10 grid lg:grid-cols-12">
            <div className="lg:col-span-6 flex flex-col items-start gap-4">
              <span className="font-orbitron text-xs font-bold uppercase tracking-[0.22em] text-[#1DE29B]">
                AVAILABLE NOW • SINGLE PLAYER
              </span>
              <h2 className="section-title section-title--large text-white">Solo Adventure</h2>
              <p className="roboto-16 text-white/80">
                Pilot Arjun across the Glass Greenhouse, Crater Exploration Zone, and Research
                Outpost. Track targets on your GTA-style minimap, stun alien patrols, and cook with
                Paati.
              </p>
              <div className="pt-4">
                <Ev2HexButton
                  href="/play?mode=solo"
                  label="Enter 3D"
                  variant="red"
                  size="lg"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Planet 2 — Duo Co-op Coming Soon */}
        <div className="ev2-planet-mask-2 relative bg-[#000015] text-white py-28 sm:py-40 -mt-8">
          <img
            src={getAssetPath("/images/moon-globe.jpg")}
            alt="Full Moon Horizon"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-50"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(265deg, rgba(0,0,21,0.94) 0%, rgba(16,15,44,0.78) 55%, rgba(136,64,230,0.32) 100%)",
            }}
          />
          <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-10 grid lg:grid-cols-12">
            <div className="lg:col-start-6 lg:col-span-7 flex flex-col items-start gap-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#8840E6]/25 border border-[#8840E6]/50">
                <Users className="w-3.5 h-3.5 text-[#FCD052]" />
                <span className="font-orbitron text-[10px] font-bold uppercase tracking-[0.2em] text-[#FCD052]">
                  DUO CO-OP — COMING SOON
                </span>
              </div>
              <h2 className="section-title section-title--large text-white">
                Two-Player Co-op &amp; Arcade
              </h2>
              <p className="roboto-16 text-white/80">
                Real-time WebSocket duo rooms are queued for the next milestone while Solo Adventure
                takes center stage. Meanwhile, test your reflexes in our 4-game Lunar Arcade!
              </p>
              <div className="pt-4 flex flex-wrap items-center gap-5">
                <Ev2HexButton
                  href="/arcade"
                  variant="gradient"
                  size="md"
                  icon={<Gamepad2 className="w-5 h-5" />}
                  outText="OPEN ARCADE"
                />
                <span className="font-orbitron text-xs uppercase tracking-[0.16em] text-white/50">
                  Duo Co-op: Coming Soon
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          9. EV2 BLOG / DISPATCHES SECTION (.blog-section)
      ========================================================= */}
      <section
        className="relative py-24 sm:py-32 text-[#100F2C]"
        style={{ background: "linear-gradient(1turn, #e5e2e8, #f5f0f5 88.23%)" }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
            <div>
              <span className="font-orbitron text-xs font-bold uppercase tracking-[0.22em] text-[#D91F40]">
                SETTLEMENT LOGS
              </span>
              <h2 className="section-title section-title--large text-[#100F2C] mt-2">
                Latest Dispatches
              </h2>
            </div>
            <Ev2HexButton
              href="/leaderboard"
              variant="dark"
              size="md"
              icon={<Sparkles className="w-5 h-5" />}
              outText="VIEW LEADERBOARD"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
            <Link href="/play?mode=solo" className="group block">
              <div className="ev2-card-clip bg-[#100F2C] aspect-[608/330] p-8 flex flex-col justify-between text-white overflow-hidden relative">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-60 group-hover:scale-105 transition-transform duration-700"
                  style={{
                    background:
                      "radial-gradient(circle at 75% 25%, #D91F40 0%, #100F2C 65%)",
                  }}
                />
                <span className="relative z-10 font-orbitron text-xs font-bold uppercase tracking-[0.2em] text-[#1DE29B]">
                  UPDATE 2.0 • LIVE
                </span>
                <div className="relative z-10">
                  <h3 className="orbitro-24 text-white">GTA-Style Minimap &amp; Alien Combat</h3>
                  <p className="text-sm text-white/75 mt-2">
                    Track greenhouse crops, crater onions, and alien patrols in real-time.
                  </p>
                </div>
              </div>
            </Link>

            <Link href="/arcade" className="group block md:mt-14">
              <div className="ev2-card-clip bg-[#151026] aspect-[608/330] p-8 flex flex-col justify-between text-white overflow-hidden relative">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-60 group-hover:scale-105 transition-transform duration-700"
                  style={{
                    background:
                      "radial-gradient(circle at 25% 25%, #8840E6 0%, #151026 65%)",
                  }}
                />
                <span className="relative z-10 font-orbitron text-xs font-bold uppercase tracking-[0.2em] text-[#FCD052]">
                  ARCADE &amp; REWARDS
                </span>
                <div className="relative z-10">
                  <h3 className="orbitro-24 text-white">4 Lunar Mini-Games Live</h3>
                  <p className="text-sm text-white/75 mt-2">
                    Earn XP and Lunar Coins in Ingredient Crush, Spice Sorting &amp; more.
                  </p>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================
          9B. LUNAR PHOTOGRAPHY & REFERENCE GALLERY
      ========================================================= */}
      <section className="relative bg-[#000015] text-white py-20 sm:py-28 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <span className="font-orbitron text-xs font-bold uppercase tracking-[0.22em] text-[#D91F40]">
                REAL LUNAR REFERENCE ARCHIVE
              </span>
              <h2 className="section-title section-title--large text-white mt-2">
                Moon Surface Gallery
              </h2>
            </div>
            <Ev2HexButton
              href="/play?mode=solo"
              variant="red"
              size="md"
              icon={<Rocket className="w-5 h-5" />}
              outText="EXPLORE IN 3D"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                src: "/images/apollo-surface.jpg",
                title: "Apollo Regolith Terrain",
                sub: "Used as 3D Ground & Bump Map",
              },
              {
                src: "/images/full-moon.png",
                title: "Full Moon Orbital Sky",
                sub: "Rendered in Lunar Skybox",
              },
              {
                src: "/images/nasa-earthrise.jpg",
                title: "NASA Apollo 8 Earthrise",
                sub: "Lunar Horizon Archive",
              },
              {
                src: "/images/nasa-fullmoon.jpg",
                title: "NASA Full Lunar Disc",
                sub: "High-Contrast Mare & Craters",
              },
              {
                src: "/images/moon-globe.jpg",
                title: "Lunar South Pole Globe",
                sub: "Home Hero & Planet Backdrop",
              },
              {
                src: "/images/moon-surface.jpg",
                title: "Mare Orientale Basin",
                sub: "Crater Rim Reference",
              },
            ].map((img) => (
              <div
                key={img.src}
                className="group relative rounded-2xl overflow-hidden bg-[#151026] border border-white/10"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={getAssetPath(img.src)}
                    alt={img.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-orbitron text-xs sm:text-sm font-bold uppercase text-white">
                      {img.title}
                    </h3>
                    <p className="text-xs text-white/60 mt-0.5">{img.sub}</p>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-[#D91F40] shrink-0" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          10. EV2 FOOTER (.footer)
      ========================================================= */}
      <footer className="bg-[#EAE8ED] text-[#100F2C] py-14 px-5 sm:px-10 lg:px-14 border-t border-[#100F2C]/10">
        <div className="max-w-[1920px] mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <Link href="/" className="flex items-center gap-3">
            <svg viewBox="0 0 69 39" className="w-14 h-8" fill="none" aria-hidden="true">
              <path
                d="M11 0H31L22 17H36L45 0H65L69 7L57 27H43L49 15H38L27 39L19 20H5L0 11L11 0Z"
                fill="#100F2C"
              />
            </svg>
            <span className="font-orbitron font-extrabold tracking-[0.2em] text-sm text-[#100F2C]">
              MOON PAATI
            </span>
          </Link>

          <nav className="flex flex-wrap items-center justify-center gap-6 font-orbitron text-xs font-bold uppercase tracking-[0.14em] text-[#7F7A85]">
            <Link href="/play?mode=solo" className="hover:text-[#D91F40] transition-colors">
              Solo 3D
            </Link>
            <Link href="/arcade" className="hover:text-[#D91F40] transition-colors">
              Arcade
            </Link>
            <Link href="/leaderboard" className="hover:text-[#D91F40] transition-colors">
              Leaderboard
            </Link>
            <Link href="/help" className="hover:text-[#D91F40] transition-colors">
              Controls
            </Link>
            <Link href="/privacy" className="hover:text-[#D91F40] transition-colors">
              Privacy Policy
            </Link>
          </nav>

          <p className="font-roboto text-xs text-[#7F7A85] text-center md:text-right">
            © 2026 MOON PAATI. All rights reserved. <br />
            South Pole Lunar Base • Solo Adventure Live
          </p>
        </div>
      </footer>
    </div>
  );
}
