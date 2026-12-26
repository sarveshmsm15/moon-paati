"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, MapPin, Play, Rocket, Search, Sparkles, Trophy, Utensils } from "lucide-react";
import { getAssetPath } from "@/lib/assetPath";
import { playSfx } from "@/lib/audio";
import { BfcmMoonGlobe } from "@/components/BfcmMoonGlobe";

const ALL_CITIES = [
  { code: "L01", name: "Paati's Kitchen", sector: "Core", category: "metropolis", desc: "Headquarters dome with 3-phase dosa cooking, zero-G spices, and 12 Indian dishes.", bg: "#F4E9C2", ink: "#4F6BE0" },
  { code: "L02", name: "Lunar Greenhouse", sector: "Core", category: "parks", desc: "6-bay hydroponic farm growing rice, curry leaves, tomatoes, and mutated crops.", bg: "#CAE5D7", ink: "#003E2D" },
  { code: "L03", name: "Sci-Fi Research Lab", sector: "Core", category: "metropolis", desc: "4×4 O2 relay repair puzzles, xenobiology terminal, and oxygen restoration.", bg: "#DCCBF5", ink: "#2B0037" },
  { code: "O2", name: "O2 Mega City", sector: "Inner NW", category: "metropolis", desc: "16-tower domed metropolis with autonomous flying taxis & elevated metro loop.", bg: "#C288F7", ink: "#2B0037" },
  { code: "VIP", name: "VIP Moon City", sector: "Inner NE", category: "metropolis", desc: "Classic Manor, Mutant Club, Floating Restaurant, Mally Market & parked jet.", bg: "#F4E9C2", ink: "#4F6BE0" },
  { code: "MARS", name: "Mars Outpost", sector: "Inner SE", category: "frontier", desc: "Terraformed red-planet diorama dome with rover tracks and outpost towers.", bg: "#DCCBF5", ink: "#F55706" },
  { code: "PARK", name: "Amusement Park", sector: "Leisure", category: "parks", desc: "Animated Ferris wheel, carousel, bullet coaster, arcade trio & hoverboard pad.", bg: "#C288F7", ink: "#2B0037" },
  { code: "PETS", name: "Moon Pet World", sector: "Leisure", category: "parks", desc: "Adopt animated cat, puppy, fox (30 anims) & bunny companions that follow you.", bg: "#CAE5D7", ink: "#003E2D" },
  { code: "HOME", name: "My Moon Home", sector: "Leisure", category: "parks", desc: "6 home styles, 5×5 furniture builder with sofa, bed, table & live art wall.", bg: "#F4E9C2", ink: "#4F6BE0" },
  { code: "SPRT", name: "Sports Complex", sector: "Leisure", category: "parks", desc: "Zero-G basketball court with twin hoops & lunar football pitch with goals.", bg: "#DCCBF5", ink: "#F55706" },
  { code: "WATR", name: "Lunar Water Park", sector: "Leisure", category: "parks", desc: "Glowing turquoise pool, twin neon water slides, inflatables & palm trees.", bg: "#CAE5D7", ink: "#003E2D" },
  { code: "DJ", name: "Music & Art Studio", sector: "Leisure", category: "parks", desc: "DJ controller deck, live pulsing equalizer pillars & creative canvas wall.", bg: "#C288F7", ink: "#2B0037" },
  { code: "PERS", name: "Persian Oasis City", sector: "Outer SE", category: "heritage", desc: "Sweeping desert sandstone domes, courtyards, arches, and golden oasis lanes.", bg: "#F4E9C2", ink: "#4F6BE0" },
  { code: "DOCK", name: "Dockside Harbor", sector: "Outer NW", category: "metropolis", desc: "Expansive industrial waterfront district with modular streets and shipping bays.", bg: "#DCCBF5", ink: "#2B0037" },
  { code: "CYBR", name: "Cyber City 2099", sector: "Outer SW", category: "metropolis", desc: "Neon high-rise district with holographic skybridges and futuristic plazas.", bg: "#C288F7", ink: "#2B0037" },
  { code: "TPL", name: "Japanese Temple", sector: "Outer NE", category: "heritage", desc: "Tranquil tiered pagoda sanctuary surrounded by cherry blossoms and lanterns.", bg: "#CAE5D7", ink: "#003E2D" },
  { code: "NEO", name: "Neo-Lunar Metropolis", sector: "Ring 3 N", category: "metropolis", desc: "Skyscrapers, Shibuya neon billboard, supercar, vending machine & plaza fountain.", bg: "#C288F7", ink: "#2B0037" },
  { code: "CIT", name: "Ancient Citadel Ruins", sector: "Ring 3 S", category: "heritage", desc: "Weathered desert ruin towers guarded by a glowing crystal monolith.", bg: "#F4E9C2", ink: "#4F6BE0" },
  { code: "PORT", name: "Lunar Spaceport", sector: "Ring 3 NNW", category: "frontier", desc: "28m H-IIA launch rocket, command tarmac & orbiting heavy VTOL gunship.", bg: "#DCCBF5", ink: "#F55706" },
  { code: "CSTL", name: "Skyhold Castle", sector: "Ring 3 NNE", category: "heritage", desc: "Grand medieval fortress with an animated phoenix soaring above the spires.", bg: "#C288F7", ink: "#2B0037" },
  { code: "STAD", name: "Star Dome Stadium", sector: "Ring 3 ENE", category: "metropolis", desc: "Futuristic mega-dome flanked by twin animated spinning wind turbines.", bg: "#CAE5D7", ink: "#003E2D" },
  { code: "MINE", name: "Titan Mining Outpost", sector: "Ring 3 WSW", category: "frontier", desc: "Heavy refinery guarded by Mech TL-22 and an animated sci-fi portal gate.", bg: "#F4E9C2", ink: "#4F6BE0" },
  { code: "LHSE", name: "Lighthouse Harbor", sector: "Ring 3 SSE", category: "frontier", desc: "Animated coastal beacon shining across the far southern lunar sea.", bg: "#CAE5D7", ink: "#003E2D" },
  { code: "ARCT", name: "Arctic Research Base", sector: "Ring 3 SSW", category: "frontier", desc: "Animated whimsical snow research station with clean wind-turbine power.", bg: "#DCCBF5", ink: "#2B0037" },
  { code: "ACRO", name: "Acropolis Parthenon", sector: "Frontier NW", category: "heritage", desc: "Classical columned marble acropolis spanning the outer northwest plateau.", bg: "#F4E9C2", ink: "#4F6BE0" },
  { code: "STMP", name: "Steampunk Manor", sector: "Frontier NE", category: "heritage", desc: "Brass-and-timber clockwork manor perched along the northeast ridge.", bg: "#DCCBF5", ink: "#F55706" },
  { code: "CLUD", name: "Cloud Station", sector: "Frontier E", category: "frontier", desc: "Animated sky-island outpost floating near the eastern 1200m horizon.", bg: "#C288F7", ink: "#2B0037" },
  { code: "PYRM", name: "Mayan Pyramid", sector: "Frontier SE", category: "heritage", desc: "Colossal stepped stone pyramid towering 72m above the southeast plain.", bg: "#F4E9C2", ink: "#4F6BE0" },
  { code: "CRGO", name: "Cargo Harbor Port", sector: "Frontier W", category: "frontier", desc: "Deep-space beacon pier and rescue vessel docked on the far west rim.", bg: "#CAE5D7", ink: "#003E2D" },
  { code: "CATH", name: "St. Andrews Cathedral", sector: "Frontier NNE", category: "heritage", desc: "Soaring gothic cathedral ruins bathed in soft violet starlight.", bg: "#C288F7", ink: "#2B0037" },
];

const TOP_CITIES = [
  { name: "O2 Mega City", count: 1842, pct: 100 },
  { name: "VIP Moon City", count: 1495, pct: 81 },
  { name: "Neo Metropolis", count: 1204, pct: 65 },
  { name: "Skyhold Castle", count: 938, pct: 51 },
  { name: "Cyber City 2099", count: 742, pct: 40 },
];

const TOP_DISHES = [
  { name: "Lunar Masala Dosa", count: 4218, pct: 100, bg: "#F55706", fg: "#FFFFFF" },
  { name: "Lunar Dum Biryani", count: 3104, pct: 74, bg: "#C288F7", fg: "#2B0037" },
  { name: "Royal Indian Thali", count: 2680, pct: 64, bg: "#CAE5D7", fg: "#003E2D" },
  { name: "Butter Chicken Set", count: 2145, pct: 51, bg: "#F4E9C2", fg: "#4F6BE0" },
  { name: "Crispy Samosa", count: 1790, pct: 42, bg: "#FB6B58", fg: "#2B0037" },
];

const CREW_CARDS = [
  { name: "Arjun", title: "EVA Striker", ability: "Long-range lunar stun pulse & sprint boost", img: "/images/crew/arjun.png", color: "#4F6BE0", ground: "#F4E9C2" },
  { name: "Paati", title: "Head Chef", ability: "+40% dosa combo score & secret recipes", img: "/images/crew/paati.png", color: "#2B0037", ground: "#C288F7" },
  { name: "Ananya", title: "Recon Scout", ability: "Fast harvest & extended Lunar Atlas radar", img: "/images/crew/ananya.png", color: "#003E2D", ground: "#CAE5D7" },
  { name: "Kavya", title: "Botanist", ability: "Double greenhouse regrowth & rare crop yield", img: "/images/crew/kavya.png", color: "#F55706", ground: "#DCCBF5" },
  { name: "Mani", title: "Sous-Chef", ability: "Instant batter flip & delivery speed bonus", img: "/images/crew/mani.png", color: "#4F6BE0", ground: "#F4E9C2" },
  { name: "Cmdr. Vikram", title: "Mission Director", ability: "Faster O2 circuit repairs & shield aura", img: "/images/crew/vikram.png", color: "#2B0037", ground: "#C288F7" },
  { name: "Dr. Meera", title: "Chief Scientist", ability: "Auto-scans crystals & unlocks rare pets", img: "/images/crew/meera.png", color: "#003E2D", ground: "#CAE5D7" },
];

const DISH_TICKETS = [
  { name: "Lunar Masala Dosa", hp: "+60 HP", bg: "#F4E9C2", ink: "#4F6BE0" },
  { name: "Royal Indian Thali", hp: "+35 HP", bg: "#C288F7", ink: "#2B0037" },
  { name: "South Indian Idli", hp: "+25 HP", bg: "#CAE5D7", ink: "#003E2D" },
  { name: "Lunar Dum Biryani", hp: "+45 HP", bg: "#DCCBF5", ink: "#F55706" },
  { name: "Butter Chicken Set", hp: "+40 HP", bg: "#F4E9C2", ink: "#4F6BE0" },
  { name: "Palak Paneer", hp: "+30 HP", bg: "#CAE5D7", ink: "#003E2D" },
  { name: "Dal Makhani Thali", hp: "+35 HP", bg: "#C288F7", ink: "#2B0037" },
  { name: "Spicy Indian Curry", hp: "+28 HP", bg: "#DCCBF5", ink: "#F55706" },
  { name: "Crispy Samosa", hp: "+18 HP", bg: "#F4E9C2", ink: "#4F6BE0" },
  { name: "Warm Chapati", hp: "+20 HP", bg: "#CAE5D7", ink: "#003E2D" },
  { name: "Garlic Butter Naan", hp: "+22 HP", bg: "#C288F7", ink: "#2B0037" },
  { name: "Gulab Jamun", hp: "+32 HP", bg: "#DCCBF5", ink: "#F55706" },
];

const MILESTONE_EVENTS = [
  { badge: "COOKED", badgeBg: "#F4E9C2", badgeInk: "#4F6BE0", text: "Arjun flipped a Golden Masala Dosa", place: "PAATI'S KITCHEN" },
  { badge: "FOUND", badgeBg: "#C288F7", badgeInk: "#2B0037", text: "Ananya discovered Skyhold Castle", place: "SECTOR NNE" },
  { badge: "DELIVERED", badgeBg: "#CAE5D7", badgeInk: "#003E2D", text: "Scooter Express completed Order #842", place: "O2 MEGA CITY" },
  { badge: "ADOPTED", badgeBg: "#DCCBF5", badgeInk: "#F55706", text: "Kavya befriended a Crystal Fox", place: "MOON PET WORLD" },
  { badge: "EXPLORED", badgeBg: "#FB6B58", badgeInk: "#2B0037", text: "Vikram mapped the Crashed UFO Site", place: "EAST CORRIDOR" },
];

const WAFFLE_COLORS = ["#4F6BE0", "#F55706", "#003E2D", "#FB6B58", "#C288F7", "#CAE5D7"];

const MOON_GALLERY = [
  { src: "/images/moon-surface.jpg", code: "ARC-01", title: "Mare Orientale Basin" },
  { src: "/images/apollo-rover.jpg", code: "ARC-02", title: "Apollo 17 Lunar Rover" },
  { src: "/images/nasa-earthrise.jpg", code: "ARC-03", title: "Apollo 8 Earthrise" },
  { src: "/images/tycho-crater.jpg", code: "ARC-04", title: "Tycho Crater Peak" },
  { src: "/images/moon-globe.jpg", code: "ARC-05", title: "South Pole Moon Globe" },
  { src: "/images/apollo-surface.jpg", code: "ARC-06", title: "Apollo EVA Surface" },
];

export default function HomePage() {
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [dosaCount, setDosaCount] = useState(68315);
  const [deliveriesMin, setDeliveriesMin] = useState(1286);
  const [milestoneIdx, setMilestoneIdx] = useState(0);
  const [secondsAgo, setSecondsAgo] = useState(0);
  const [waffleTick, setWaffleTick] = useState(0);
  const [barHeights, setBarHeights] = useState([42, 58, 49, 71, 63, 86, 54, 78, 92, 68, 74, 88]);
  const [dotCounts, setDotCounts] = useState([3, 5, 4, 6, 4, 7, 5, 6, 4, 5, 7, 6]);
  const [mobilePage, setMobilePage] = useState(0);

  const [cityFilter, setCityFilter] = useState<"all" | "metropolis" | "frontier" | "parks" | "heritage">("all");
  const [citySearch, setCitySearch] = useState("");
  const [selectedCrew, setSelectedCrew] = useState(0);

  useEffect(() => {
    const initial =
      (document.documentElement.getAttribute("data-theme") as "light" | "dark") || "dark";
    setTheme(initial);

    const onTheme = (e: Event) => {
      const next = (e as CustomEvent<"light" | "dark">).detail;
      if (next === "light" || next === "dark") setTheme(next);
    };
    window.addEventListener("mp-theme-change", onTheme);

    // Live interactive JavaScript telemetry simulation
    const tickId = window.setInterval(() => {
      setDosaCount((v) => v + Math.floor(Math.random() * 7) + 3);
      setDeliveriesMin((v) => v + Math.floor(Math.random() * 5) - 1);
      setWaffleTick((t) => t + 1);
      setSecondsAgo((s) => (s >= 6 ? 0 : s + 1));
      setBarHeights((prev) => [...prev.slice(1), 45 + Math.floor(Math.random() * 52)]);
      setDotCounts((prev) => [...prev.slice(1), 2 + Math.floor(Math.random() * 6)]);
    }, 1800);

    const msId = window.setInterval(() => {
      setMilestoneIdx((i) => (i + 1) % MILESTONE_EVENTS.length);
      setSecondsAgo(0);
    }, 4500);

    return () => {
      window.removeEventListener("mp-theme-change", onTheme);
      window.clearInterval(tickId);
      window.clearInterval(msId);
    };
  }, []);

  const filteredCities = useMemo(() => {
    const q = citySearch.trim().toLowerCase();
    return ALL_CITIES.filter((c) => {
      if (cityFilter !== "all" && c.category !== cityFilter) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.desc.toLowerCase().includes(q) && !c.sector.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [cityFilter, citySearch]);

  const activeCrew = CREW_CARDS[selectedCrew];
  const activeMilestone = MILESTONE_EVENTS[milestoneIdx];

  return (
    <div
      className="min-h-screen overflow-x-hidden transition-colors"
      style={{ backgroundColor: "var(--mm-backdrop)", color: "var(--mm-ink)" }}
    >
      {/* =========================================================
          ACT 1: BFCM 3-COLUMN LIVE TELEMETRY COCKPIT (100svh)
      ========================================================= */}
      <section
        id="telemetry"
        className="relative min-h-[100svh] pt-24 pb-8 px-5 sm:px-8 flex flex-col justify-center"
      >
        <div className="max-w-[1480px] mx-auto w-full grid grid-cols-1 lg:grid-cols-[minmax(280px,360px)_1fr_minmax(280px,360px)] gap-6 xl:gap-10 items-center">
          {/* LEFT TELEMETRY COLUMN */}
          <div
            className={`space-y-5 bfcm-rise ${mobilePage !== 0 ? "hidden lg:block" : "block"}`}
          >
            {/* Giant Organic Metric Counter */}
            <div>
              <div className="bfcm-tnum text-5xl xl:text-[62px] font-extrabold leading-[0.94] tracking-[-0.025em]">
                {dosaCount.toLocaleString("en-US")}
              </div>
              <div className="mt-1.5 bfcm-section-label" style={{ color: "var(--mm-ink-2)" }}>
                DOSAS SERVED ACROSS 2400M MOON
              </div>
            </div>

            {/* 2×2 Perforated Pastel Ticket Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bfcm-ticket px-3.5 py-3 bg-[#F4E9C2] text-[#4F6BE0]">
                <div className="text-[9px] font-bold uppercase tracking-[0.06em] opacity-85">
                  3D ASSETS
                </div>
                <div className="bfcm-tnum text-2xl font-extrabold leading-tight mt-0.5">197</div>
              </div>
              <div className="bfcm-ticket px-3.5 py-3 bg-[#C288F7] text-[#2B0037]">
                <div className="text-[9px] font-bold uppercase tracking-[0.06em] opacity-85">
                  LUNAR CITIES
                </div>
                <div className="bfcm-tnum text-2xl font-extrabold leading-tight mt-0.5">30+</div>
              </div>
              <div className="bfcm-ticket px-3.5 py-3 bg-[#CAE5D7] text-[#003E2D]">
                <div className="text-[9px] font-bold uppercase tracking-[0.06em] opacity-85">
                  DELIVERY / MIN
                </div>
                <div className="bfcm-tnum text-2xl font-extrabold leading-tight mt-0.5">
                  {deliveriesMin.toLocaleString("en-US")}
                </div>
              </div>
              <div className="bfcm-ticket px-3.5 py-3 bg-[#DCCBF5] text-[#F55706]">
                <div className="text-[9px] font-bold uppercase tracking-[0.06em] opacity-85">
                  WORLD SIZE
                </div>
                <div className="bfcm-tnum text-2xl font-extrabold leading-tight mt-0.5">2.4KM</div>
              </div>
            </div>

            {/* Black Ticker Pill Bar */}
            <div className="rounded-[7px] bg-[#0A0A0A] text-[#F7F7F5] border border-white/15 py-2 overflow-hidden">
              <div className="bfcm-marquee-track bfcm-mono text-[10px] font-semibold uppercase tracking-[0.08em]">
                {Array.from({ length: 2 }).map((_, dup) => (
                  <span key={dup} className="inline-flex items-center gap-6 pr-6">
                    <span><span className="text-[#FB6B58]">●</span> 2400M × 2400M EXPANDED UNIVERSE</span>
                    <span>• 10 FRONTIER CITIES ONLINE</span>
                    <span>• 10 ROADSIDE LANDMARKS</span>
                    <span>• ANIMATED FOX, PUPPY &amp; CAROUSEL</span>
                    <span>• 60 FPS DISTANCE-CULLED</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Dosas Per Minute Bar Chart */}
            <div className="space-y-2">
              <div className="flex items-center justify-between bfcm-section-label">
                <span>DOSAS PER MINUTE</span>
                <span className="bfcm-mono normal-case" style={{ color: "var(--mm-ink-2)" }}>
                  live feed
                </span>
              </div>
              <div className="bfcm-rule" />
              <div className="relative h-14 flex items-end gap-1.5 pt-2">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-3 border-t border-dashed"
                  style={{ borderColor: "var(--mm-line)" }}
                />
                {barHeights.map((h, i) => {
                  const isLast = i === barHeights.length - 1;
                  return (
                    <div
                      key={i}
                      className="flex-1 rounded-t-sm transition-all duration-700 relative"
                      style={{
                        height: `${h}%`,
                        backgroundColor: isLast ? "var(--mm-ink)" : "#C288F7",
                      }}
                    >
                      {isLast && (
                        <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#FB6B58]" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Deliveries Per 10s Dot Matrix */}
            <div className="space-y-2">
              <div className="flex items-center justify-between bfcm-section-label">
                <span>DELIVERIES / 10S</span>
                <span className="bfcm-mono normal-case" style={{ color: "var(--mm-ink-2)" }}>
                  scooter &amp; drone
                </span>
              </div>
              <div className="bfcm-rule" />
              <div className="h-12 flex items-end justify-between gap-1 pt-1">
                {dotCounts.map((cnt, col) => (
                  <div key={col} className="flex flex-col-reverse gap-1 items-center">
                    {Array.from({ length: cnt }).map((_, r) => (
                      <span
                        key={r}
                        className="w-2 h-2 rounded-full bg-[#F55706]"
                        style={{ opacity: 0.55 + (r / 7) * 0.45 }}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Live Milestones Black Pill Strip */}
            <div
              aria-live="polite"
              className="rounded-lg bg-[#0A0A0A] text-[#F7F7F5] border border-white/15 px-3 py-2 flex items-center gap-2 text-[11px]"
            >
              <span
                className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-[0.06em] shrink-0"
                style={{ backgroundColor: activeMilestone.badgeBg, color: activeMilestone.badgeInk }}
              >
                {activeMilestone.badge}
              </span>
              <span className="truncate font-medium flex-1">{activeMilestone.text}</span>
              <span className="bfcm-mono text-[9px] text-white/55 shrink-0">{secondsAgo}S AGO</span>
            </div>
          </div>

          {/* CENTER: INTERACTIVE HTML5 CANVAS MOON GLOBE + CURVED CTA */}
          <div className="flex flex-col items-center justify-center order-first lg:order-none">
            <div className="relative w-full max-w-[490px] aspect-square flex items-center justify-center">
              <BfcmMoonGlobe theme={theme} />
            </div>

            <div className="mt-2 flex flex-col items-center gap-3">
              <div className="bfcm-play-wrap">
                <div className="bfcm-play-lip" aria-hidden="true" />
                <Link
                  href="/play?mode=solo"
                  onClick={() => playSfx("click")}
                  className="bfcm-play-btn"
                >
                  <span className="bfcm-play-disc">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </span>
                  <span className="relative z-10 text-left leading-none">
                    <span className="block text-[9px] font-bold uppercase tracking-[0.12em] opacity-70 mb-1">
                      Play Now • Free in Browser
                    </span>
                    <span className="block text-xl sm:text-2xl font-extrabold uppercase tracking-[-0.02em]">
                      Play Moon Paati
                    </span>
                  </span>
                </Link>
              </div>
              <p className="bfcm-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: "var(--mm-ink-2)" }}>
                Drag globe to spin • Press T for theme
              </p>
            </div>

            {/* Mobile 4-Dot Telemetry Pager (matches bfcm.shopify.com mobile carousel) */}
            <div className="flex lg:hidden items-center gap-2 mt-6">
              {["Overview", "Cities", "Dishes", "Metrics"].map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setMobilePage(idx)}
                  className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.05em] border transition-colors"
                  style={{
                    backgroundColor: mobilePage === idx ? "var(--mm-ink)" : "transparent",
                    color: mobilePage === idx ? "var(--mm-backdrop)" : "var(--mm-ink-2)",
                    borderColor: "var(--mm-line)",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* RIGHT TELEMETRY COLUMN */}
          <div className={`space-y-5 bfcm-rise ${mobilePage === 0 ? "hidden lg:block" : "block"}`}>
            <div className={mobilePage !== 0 && mobilePage !== 1 ? "hidden lg:block" : "block"}>
              <div className="lg:text-right">
                <div className="bfcm-tnum text-5xl xl:text-[62px] font-extrabold leading-[0.94] tracking-[-0.025em]">
                  197
                </div>
                <div className="mt-1.5 bfcm-section-label" style={{ color: "var(--mm-ink-2)" }}>
                  OPTIMIZED 3D GLB MODELS
                </div>
              </div>
            </div>

            {/* Top Cities Ranked Dot-Bar Chart */}
            <div className={`space-y-2.5 ${mobilePage !== 0 && mobilePage !== 1 ? "hidden lg:block" : "block"}`}>
              <div className="flex items-center justify-between bfcm-section-label">
                <span>TOP CITIES</span>
                <span className="bfcm-mono normal-case" style={{ color: "var(--mm-ink-2)" }}>
                  visits / min
                </span>
              </div>
              <div className="bfcm-rule" />
              <div className="space-y-2">
                {TOP_CITIES.map((city) => {
                  const dots = Math.max(3, Math.round((city.pct / 100) * 14));
                  return (
                    <div key={city.name} className="grid grid-cols-[118px_1fr_42px] items-center gap-2 text-[13px]">
                      <span className="font-semibold truncate">{city.name}</span>
                      <div className="flex items-center gap-1 overflow-hidden">
                        {Array.from({ length: dots }).map((_, i) => (
                          <span
                            key={i}
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{
                              backgroundColor: i < 5 ? "#4F6BE0" : i < 10 ? "#C288F7" : "#FB6B58",
                            }}
                          />
                        ))}
                      </div>
                      <span className="bfcm-mono font-bold text-right text-xs">
                        {city.count.toLocaleString("en-US")}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top Dishes Ranked Pill-Bar Chart */}
            <div className={`space-y-2.5 ${mobilePage !== 0 && mobilePage !== 2 ? "hidden lg:block" : "block"}`}>
              <div className="flex items-center justify-between bfcm-section-label">
                <span>TOP DISHES</span>
                <span className="bfcm-mono normal-case" style={{ color: "var(--mm-ink-2)" }}>
                  orders / hr
                </span>
              </div>
              <div className="bfcm-rule" />
              <div className="space-y-2">
                {TOP_DISHES.map((dish) => (
                  <div key={dish.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>{dish.name}</span>
                      <span className="bfcm-mono font-bold">{dish.count.toLocaleString("en-US")}</span>
                    </div>
                    <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: "var(--mm-line)" }}>
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${dish.pct}%`, backgroundColor: dish.bg }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 10×10 Live Waffle Heatmap (Infra / World Metrics) */}
            <div className={`space-y-2.5 ${mobilePage !== 0 && mobilePage !== 3 ? "hidden lg:block" : "block"}`}>
              <div className="flex items-center justify-between bfcm-section-label">
                <span>WORLD METRICS</span>
                <span className="bfcm-mono normal-case" style={{ color: "var(--mm-ink-2)" }}>
                  per second
                </span>
              </div>
              <div className="bfcm-rule" />
              <div className="flex items-start gap-4">
                <div className="grid grid-cols-10 gap-1 shrink-0">
                  {Array.from({ length: 100 }).map((_, idx) => {
                    const c = WAFFLE_COLORS[(idx * 7 + waffleTick * 3) % WAFFLE_COLORS.length];
                    const dim = (idx + waffleTick) % 5 === 0 ? 0.35 : 0.92;
                    return (
                      <span
                        key={idx}
                        className="w-2.5 h-2.5 rounded-[2px] transition-colors duration-700"
                        style={{ backgroundColor: c, opacity: dim }}
                      />
                    );
                  })}
                </div>
                <div className="space-y-1.5 text-[11px] font-semibold">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-[#4F6BE0]" />
                    <span>Exploration</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-[#F55706]" />
                    <span>Cooking</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-[#003E2D]" />
                    <span>Delivery</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-[#FB6B58]" />
                    <span>Mini-Games</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          ACT 2: INTERACTIVE 26+ CITY & LANDMARK EXPLORER
      ========================================================= */}
      <section id="worlds" className="py-16 sm:py-20 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <div className="bfcm-section-label mb-2" style={{ color: "var(--mm-ink-2)" }}>
                2400M × 2400M TOROIDAL MOON • 4 RINGS
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-none">
                Explore Every City &amp; Biome
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                <input
                  type="text"
                  value={citySearch}
                  onChange={(e) => setCitySearch(e.target.value)}
                  placeholder="Search city..."
                  className="pl-8 pr-3 py-1.5 rounded-full border text-xs font-medium focus:outline-none focus:border-[#C288F7]"
                  style={{
                    backgroundColor: "var(--mm-surface)",
                    borderColor: "var(--mm-line)",
                    color: "var(--mm-ink)",
                  }}
                />
              </div>
              {(["all", "metropolis", "frontier", "parks", "heritage"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCityFilter(cat)}
                  className="px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-[0.06em] border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: cityFilter === cat ? "var(--mm-ink)" : "transparent",
                    color: cityFilter === cat ? "var(--mm-backdrop)" : "var(--mm-ink)",
                    borderColor: "var(--mm-line)",
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="bfcm-rule mb-8" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCities.map((city) => (
              <div
                key={city.code}
                className="rounded-xl p-5 border flex flex-col justify-between gap-4 transition-transform hover:-translate-y-1"
                style={{
                  backgroundColor: "var(--mm-surface)",
                  borderColor: "var(--mm-line)",
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className="bfcm-ticket px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.06em]"
                    style={{ backgroundColor: city.bg, color: city.ink }}
                  >
                    {city.code}
                  </span>
                  <span className="bfcm-mono text-[10px] uppercase" style={{ color: "var(--mm-ink-2)" }}>
                    {city.sector}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-extrabold tracking-[-0.02em]">{city.name}</h3>
                  <p className="text-xs leading-relaxed mt-1.5" style={{ color: "var(--mm-ink-2)" }}>
                    {city.desc}
                  </p>
                </div>
                <Link
                  href="/play?mode=solo"
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] hover:text-[#C288F7] transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" /> Visit in 3D <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          ACT 3: INTERACTIVE 7-CREW ROSTER
      ========================================================= */}
      <section id="crew" className="py-16 sm:py-20 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="bfcm-section-label mb-2" style={{ color: "var(--mm-ink-2)" }}>
            PLAYABLE HEROES &amp; ABILITIES
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-none mb-6">
            Meet the Lunar Crew
          </h2>
          <div className="bfcm-rule mb-8" />

          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6 items-center">
            <div className="flex flex-wrap gap-2">
              {CREW_CARDS.map((member, idx) => {
                const active = selectedCrew === idx;
                return (
                  <button
                    key={member.name}
                    type="button"
                    onClick={() => {
                      playSfx("click");
                      setSelectedCrew(idx);
                    }}
                    className="px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.05em] border transition-all cursor-pointer"
                    style={{
                      backgroundColor: active ? member.ground : "transparent",
                      color: active ? member.color : "var(--mm-ink)",
                      borderColor: active ? member.color : "var(--mm-line)",
                    }}
                  >
                    {member.name}
                  </button>
                );
              })}

              <div
                className="w-full mt-4 rounded-2xl p-6 border"
                style={{
                  backgroundColor: "var(--mm-surface)",
                  borderColor: "var(--mm-line)",
                }}
              >
                <span
                  className="bfcm-ticket inline-block px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em]"
                  style={{ backgroundColor: activeCrew.ground, color: activeCrew.color }}
                >
                  {activeCrew.title}
                </span>
                <h3 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] mt-3">
                  {activeCrew.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--mm-ink-2)" }}>
                  {activeCrew.ability}
                </p>
                <div className="mt-5">
                  <Link
                    href="/play?mode=solo"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F4E9C2] text-[#4F6BE0] border border-[#161616] text-xs font-extrabold uppercase tracking-[0.06em] hover:bg-[#CAE5D7] hover:text-[#003E2D] transition-colors"
                  >
                    <Rocket className="w-3.5 h-3.5" /> Play as {activeCrew.name}
                  </Link>
                </div>
              </div>
            </div>

            <div
              className="rounded-2xl overflow-hidden border p-4 flex items-center justify-center aspect-square max-h-[420px] mx-auto w-full"
              style={{
                backgroundColor: activeCrew.ground,
                borderColor: "var(--mm-line)",
              }}
            >
              <img
                src={getAssetPath(activeCrew.img)}
                alt={`${activeCrew.name} — ${activeCrew.title}`}
                className="w-full h-full object-contain drop-shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          ACT 4: 12-DISH INDIAN KITCHEN TICKET BOARD
      ========================================================= */}
      <section id="menu" className="py-16 sm:py-20 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <div className="bfcm-section-label mb-2" style={{ color: "var(--mm-ink-2)" }}>
                PAATI&apos;S ZERO-G GALLEY
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-none">
                12-Dish Lunar Menu
              </h2>
            </div>
            <Utensils className="w-8 h-8 opacity-40 hidden sm:block" />
          </div>
          <div className="bfcm-rule mb-8" />

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {DISH_TICKETS.map((dish) => (
              <div
                key={dish.name}
                className="bfcm-ticket p-4 flex flex-col justify-between min-h-[104px]"
                style={{ backgroundColor: dish.bg, color: dish.ink }}
              >
                <span className="bfcm-mono text-[10px] font-bold uppercase tracking-[0.06em] opacity-80">
                  {dish.hp}
                </span>
                <span className="font-extrabold text-sm sm:text-base tracking-[-0.02em] leading-tight">
                  {dish.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          ACT 5: MOON PHOTO ARCHIVE & QUICK LAUNCHERS
      ========================================================= */}
      <section id="gallery" className="py-16 sm:py-20 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="bfcm-section-label mb-2" style={{ color: "var(--mm-ink-2)" }}>
            SURFACE ARCHIVE &amp; HUBS
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-none mb-6">
            Lunar Photography &amp; Links
          </h2>
          <div className="bfcm-rule mb-8" />

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
            {MOON_GALLERY.map((item) => (
              <figure
                key={item.code}
                className="rounded-xl overflow-hidden border"
                style={{ backgroundColor: "var(--mm-surface)", borderColor: "var(--mm-line)" }}
              >
                <img
                  src={getAssetPath(item.src)}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-40 sm:h-48 object-cover"
                />
                <figcaption className="px-3 py-2 flex items-center justify-between text-[11px] font-semibold">
                  <span className="truncate">{item.title}</span>
                  <span className="bfcm-mono text-[9px]" style={{ color: "var(--mm-ink-2)" }}>
                    {item.code}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <Link
              href="/arcade"
              className="bfcm-ticket p-5 bg-[#C288F7] text-[#2B0037] flex items-center justify-between"
            >
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.06em] opacity-80">Mini-Games</div>
                <div className="text-xl font-extrabold tracking-[-0.02em]">Open Arcade</div>
              </div>
              <Sparkles className="w-6 h-6" />
            </Link>
            <Link
              href="/leaderboard"
              className="bfcm-ticket p-5 bg-[#F4E9C2] text-[#4F6BE0] flex items-center justify-between"
            >
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.06em] opacity-80">Rankings</div>
                <div className="text-xl font-extrabold tracking-[-0.02em]">Leaderboard</div>
              </div>
              <Trophy className="w-6 h-6" />
            </Link>
            <Link
              href="/help"
              className="bfcm-ticket p-5 bg-[#CAE5D7] text-[#003E2D] flex items-center justify-between"
            >
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.06em] opacity-80">Controls</div>
                <div className="text-xl font-extrabold tracking-[-0.02em]">Guide &amp; Help</div>
              </div>
              <Compass className="w-6 h-6" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
