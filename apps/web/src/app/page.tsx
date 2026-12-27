"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Rocket, Search, Sparkles, Trophy, Utensils } from "lucide-react";
import { getAssetPath } from "@/lib/assetPath";
import { playSfx } from "@/lib/audio";
import { PurpleWarpCanvas } from "@/components/PurpleWarpCanvas";

const HOW_TO_PLAY_STEPS = [
  {
    step: "01",
    color: "#38bdf8",
    title: "Explore & Harvest",
    desc: "Roam a colossal 2400m × 2400m lunar open world. Gather starlight rice, crater onions, spices, and glowing crystals across craters and greenhouses.",
  },
  {
    step: "02",
    color: "#e879f9",
    title: "Cook in Zero-G with Paati",
    desc: "Enter Paati's golden kitchen dome, catch floating ingredients, spread batter, flip crispy golden dosas, and serve 12 authentic Indian dishes.",
  },
  {
    step: "03",
    color: "#dcb44b",
    title: "Deliver Across 30+ Cities",
    desc: "Ride scooters, hover bikes, or cargo drones past the elevated Lunar Metro and flying taxis to finish timed delivery contracts for big rewards.",
  },
  {
    step: "04",
    color: "#a855f7",
    title: "Adopt Pets, Build & Party",
    desc: "Adopt animated pet companions, decorate your custom moon villa, repair O2 research labs, and jump into arcade mini-games anytime.",
  },
];

const WORLD_BOOSTERS = [
  {
    id: "aim",
    eyebrow: "Aim Booster",
    color: "#f23041",
    title: "Paati's Kitchen (L01)",
    desc: "Catch zero-G ingredients, spread batter, flip crispy golden dosas, and serve 12 authentic South Indian dishes under a warm golden dome.",
    href: "/play?mode=solo",
  },
  {
    id: "charisma",
    eyebrow: "Charisma Booster",
    color: "#dcb44b",
    title: "VIP Moon City (L05)",
    desc: "Explore the Classic Manor, Mutant Club, Clubhouse, Floating Restaurant, Mally Market, and launch off into Luxury District nightlife.",
    href: "/play?mode=solo",
  },
  {
    id: "tech",
    eyebrow: "Tech Booster",
    color: "#0095bc",
    title: "O2 Mega City & Lab (L03–L04)",
    desc: "Repair 4×4 oxygen relays, ride the elevated cyan Lunar Metro Express, dodge flying Sky Cab taxis, and deliver orders by scooter or drone.",
    href: "/play?mode=solo",
  },
  {
    id: "perception",
    eyebrow: "Perception Booster",
    color: "#479ff8",
    title: "Lunar Greenhouse (L02)",
    desc: "Operate a 6-bay hydroponic irrigation deck growing starlight rice, crater onions, tomatoes, green chilies, and rare mutated crops.",
    href: "/play?mode=solo",
  },
  {
    id: "agility",
    eyebrow: "Agility Booster",
    color: "#762aff",
    title: "30+ Cities, Parks & Pets",
    desc: "Roam a colossal 2400m × 2400m moon with Skyhold Castle, Acropolis, Mayan Pyramid, Amusement Park, Water Park, Sports Arena, and animated pets.",
    href: "/arcade",
  },
];

const ALL_CITIES = [
  { code: "L01", name: "Paati's Kitchen", sector: "Core", category: "metropolis", desc: "Headquarters dome with 3-phase dosa cooking and 12 Indian dishes." },
  { code: "L02", name: "Lunar Greenhouse", sector: "Core", category: "parks", desc: "6-bay hydroponic farm growing spices, veggies, and mutated crops." },
  { code: "L03", name: "Sci-Fi Research Lab", sector: "Core", category: "metropolis", desc: "4×4 O2 relay repair puzzles and xenobiology research deck." },
  { code: "O2", name: "O2 Mega City", sector: "Inner NW", category: "metropolis", desc: "16-tower domed metropolis with flying taxis & elevated metro loop." },
  { code: "VIP", name: "VIP Moon City", sector: "Inner NE", category: "metropolis", desc: "Classic Manor, Mutant Club, Floating Restaurant & Mally Market." },
  { code: "MARS", name: "Mars Outpost", sector: "Inner SE", category: "frontier", desc: "Terraformed red-planet diorama dome with rover tracks and towers." },
  { code: "PARK", name: "Amusement Park", sector: "Leisure", category: "parks", desc: "Animated Ferris wheel, carousel, bullet coaster, arcade & hoverboard." },
  { code: "PETS", name: "Moon Pet World", sector: "Leisure", category: "parks", desc: "Adopt animated cat, puppy, fox (30 anims) & bunny companions." },
  { code: "HOME", name: "My Moon Home", sector: "Leisure", category: "parks", desc: "6 home styles, 5×5 furniture builder & live creative art gallery wall." },
  { code: "SPRT", name: "Sports Complex", sector: "Leisure", category: "parks", desc: "Zero-G basketball court with twin hoops & lunar football pitch." },
  { code: "WATR", name: "Lunar Water Park", sector: "Leisure", category: "parks", desc: "Turquoise swim pool, neon slides, inflatable floats & palm trees." },
  { code: "DJ", name: "Music & Art Studio", sector: "Leisure", category: "parks", desc: "DJ controller deck, pulsing equalizer pillars & drawing canvas." },
  { code: "PERS", name: "Persian Oasis City", sector: "Outer SE", category: "heritage", desc: "Sandstone domes, courtyards, arches & golden oasis lanes." },
  { code: "DOCK", name: "Dockside Harbor", sector: "Outer NW", category: "metropolis", desc: "Industrial waterfront city with modular streets & shipping bays." },
  { code: "CYBR", name: "Cyber City 2099", sector: "Outer SW", category: "metropolis", desc: "Neon high-rise district with glowing skybridges and plazas." },
  { code: "TPL", name: "Japanese Temple", sector: "Outer NE", category: "heritage", desc: "Tiered pagoda sanctuary with lanterns and cherry blossoms." },
  { code: "NEO", name: "Neo-Lunar Metropolis", sector: "Ring 3 N", category: "metropolis", desc: "Skyscrapers, neon billboard, supercar, vending machine & fountain." },
  { code: "CIT", name: "Ancient Citadel Ruins", sector: "Ring 3 S", category: "heritage", desc: "Weathered desert ruins guarded by a glowing crystal monolith." },
  { code: "PORT", name: "Lunar Spaceport", sector: "Ring 3 NNW", category: "frontier", desc: "28m H-IIA launch rocket & orbiting heavy VTOL gunship." },
  { code: "CSTL", name: "Skyhold Castle", sector: "Ring 3 NNE", category: "heritage", desc: "Grand medieval fortress with an animated soaring phoenix." },
  { code: "STAD", name: "Star Dome Stadium", sector: "Ring 3 ENE", category: "metropolis", desc: "Mega dome flanked by twin animated spinning wind turbines." },
  { code: "MINE", name: "Titan Mining Outpost", sector: "Ring 3 WSW", category: "frontier", desc: "Refinery guarded by Mech TL-22 and an animated portal gate." },
  { code: "LHSE", name: "Lighthouse Harbor", sector: "Ring 3 SSE", category: "frontier", desc: "Animated coastal beacon shining over the southern lunar sea." },
  { code: "ARCT", name: "Arctic Research Base", sector: "Ring 3 SSW", category: "frontier", desc: "Animated snow research station powered by wind turbines." },
  { code: "ACRO", name: "Acropolis Parthenon", sector: "Frontier NW", category: "heritage", desc: "Classical columned marble acropolis across the NW plateau." },
  { code: "STMP", name: "Steampunk Manor", sector: "Frontier NE", category: "heritage", desc: "Brass-and-timber clockwork manor perched along the ridge." },
  { code: "CLUD", name: "Cloud Station", sector: "Frontier E", category: "frontier", desc: "Animated sky-island outpost floating on the eastern horizon." },
  { code: "PYRM", name: "Mayan Pyramid", sector: "Frontier SE", category: "heritage", desc: "Colossal stepped stone pyramid towering 72m above the plains." },
  { code: "CRGO", name: "Cargo Harbor Port", sector: "Frontier W", category: "frontier", desc: "Deep-space beacon pier and rescue vessel on the west rim." },
  { code: "CATH", name: "St. Andrews Cathedral", sector: "Frontier NNE", category: "heritage", desc: "Soaring gothic cathedral ruins lit by violet starlight." },
];

const CREW_CARDS = [
  { name: "Arjun", title: "EVA Striker", ability: "Long-range lunar stun pulse & sprint boost", img: "/images/crew/arjun.png" },
  { name: "Paati", title: "Head Chef", ability: "+40% dosa combo score & secret recipes", img: "/images/crew/paati.png" },
  { name: "Ananya", title: "Recon Scout", ability: "Fast harvest & extended Lunar Atlas radar", img: "/images/crew/ananya.png" },
  { name: "Kavya", title: "Botanist", ability: "Double greenhouse regrowth & rare crop yield", img: "/images/crew/kavya.png" },
  { name: "Mani", title: "Sous-Chef", ability: "Instant batter flip & delivery speed bonus", img: "/images/crew/mani.png" },
  { name: "Cmdr. Vikram", title: "Mission Director", ability: "Faster O2 circuit repairs & shield aura", img: "/images/crew/vikram.png" },
  { name: "Dr. Meera", title: "Chief Scientist", ability: "Auto-scans crystals & unlocks rare pets", img: "/images/crew/meera.png" },
];

const DISHES = [
  { name: "Lunar Masala Dosa", hp: "+60 HP" },
  { name: "Royal Indian Thali", hp: "+35 HP" },
  { name: "South Indian Idli", hp: "+25 HP" },
  { name: "Lunar Dum Biryani", hp: "+45 HP" },
  { name: "Butter Chicken Set", hp: "+40 HP" },
  { name: "Palak Paneer", hp: "+30 HP" },
  { name: "Dal Makhani Thali", hp: "+35 HP" },
  { name: "Spicy Indian Curry", hp: "+28 HP" },
  { name: "Crispy Samosa", hp: "+18 HP" },
  { name: "Warm Chapati", hp: "+20 HP" },
  { name: "Garlic Butter Naan", hp: "+22 HP" },
  { name: "Gulab Jamun", hp: "+32 HP" },
];

const MOON_GALLERY = [
  { src: "/images/moon-surface.jpg", code: "ARC-01", title: "Mare Orientale Basin" },
  { src: "/images/apollo-rover.jpg", code: "ARC-02", title: "Apollo 17 Lunar Rover" },
  { src: "/images/nasa-earthrise.jpg", code: "ARC-03", title: "Apollo 8 Earthrise" },
  { src: "/images/tycho-crater.jpg", code: "ARC-04", title: "Tycho Crater Peak" },
  { src: "/images/moon-globe.jpg", code: "ARC-05", title: "South Pole Moon Globe" },
  { src: "/images/apollo-surface.jpg", code: "ARC-06", title: "Apollo EVA Surface" },
];

export default function HomePage() {
  const [cityFilter, setCityFilter] = useState<"all" | "metropolis" | "frontier" | "parks" | "heritage">("all");
  const [citySearch, setCitySearch] = useState("");
  const [selectedCrew, setSelectedCrew] = useState(0);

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

  return (
    <div className="min-h-screen overflow-x-hidden bg-black text-white">
      {/* =========================================================
          SECTION 1: PURPLE HYPERSPACE WARP + MOON CRYSTAL HERO
      ========================================================= */}
      <header className="relative min-h-[100svh] w-full flex flex-col items-center justify-between overflow-hidden px-5 pt-28 pb-10 bg-black">
        {/* Full-bleed moon crystal hero image */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 bg-cover bg-center scale-[1.02]"
          style={{ backgroundImage: `url(${getAssetPath("/images/hero-moon-crystal.jpg")})` }}
        />

        {/* Subtle purple hyperspace warp streaks blended over the sky */}
        <div aria-hidden="true" className="absolute inset-0 z-[1] opacity-40 mix-blend-screen">
          <PurpleWarpCanvas intensity={0.85} />
        </div>

        {/* Clean dark vignettes so headline & nav stay crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-b from-black/65 via-black/15 to-black"
        />

        {/* Spacer for balanced vertical framing under floating nav */}
        <div className="h-4" aria-hidden="true" />

        {/* Centered mixed-fill headline over the glowing crystal scene */}
        <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-6xl mx-auto text-center my-auto pt-12 sm:pt-20">
          <p className="relative z-20 text-lg sm:text-2xl md:text-3xl font-medium text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)] tracking-wide mb-2">
            Cook lunar dosas &amp; explore 30+ 3D cities
          </p>

          <h1 className="relative z-20 dxm-h1 text-[3.1rem] sm:text-7xl md:text-[6.2rem] lg:text-[7.8rem] tracking-tight leading-[1.02] mb-7 dxm-hero-in drop-shadow-[0_8px_32px_rgba(0,0,0,0.75)]">
            <span className="dxm-hero-solid">TO</span>{" "}
            <span className="outline-text">THE</span>{" "}
            <span className="dxm-hero-solid">MOON</span>
          </h1>

          <div className="relative z-20 flex flex-wrap items-center justify-center gap-3.5 mt-1">
            <Link
              href="/campaign"
              onClick={() => playSfx("click")}
              className="dxm-btn-primary px-9"
            >
              <Rocket className="w-4 h-4" />
              <span>Play Now</span>
            </Link>
            <Link
              href="/play?mode=solo"
              onClick={() => playSfx("click")}
              className="dxm-btn-secondary px-7"
            >
              <span>Moon Free Roam</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Exact dxm.space bottom 2-column descriptor bar with crisp vertical divider */}
        <div className="relative z-20 mt-10 flex flex-col items-center gap-5 w-full">
          <div className="flex items-center justify-center gap-6 sm:gap-10 text-center text-sm sm:text-base font-medium text-white/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            <div className="space-y-0.5 text-right">
              <div>2400m Open World</div>
              <div className="text-white/80">30+ Cities &amp; Biomes</div>
            </div>
            <div className="w-[1.5px] h-10 bg-white/80 rounded-full shrink-0" aria-hidden="true" />
            <div className="space-y-0.5 text-left">
              <div>Zero-G Cooking</div>
              <div className="text-white/80">Pets, Vehicles &amp; Arcade</div>
            </div>
          </div>
          <div className="dxm-scroll-line" aria-hidden="true" />
        </div>
      </header>

      {/* =========================================================
          SECTION 2: HOW MOON PAATI WORKS (CLEAR GAME EXPLAINER)
      ========================================================= */}
      <section id="how-it-works" className="relative py-20 sm:py-28 px-5 sm:px-8 bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#e879f9] mb-3">
              What is Moon Paati?
            </p>
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-semibold tracking-tight leading-[1.1] mb-4">
              <span className="text-gr-2">One giant moon.</span>{" "}
              <span className="text-gr-3">Endless ways to play.</span>
            </h2>
            <p className="text-[#bfbccd] text-sm sm:text-base md:text-lg leading-relaxed">
              MOON PAATI is a free 3D lunar adventure blending South Indian cooking, open-world
              exploration, vehicles, pets, and party mini-games right in your browser.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HOW_TO_PLAY_STEPS.map((item) => (
              <div key={item.step} className="dxm-shiny-border">
                <div className="dxm-shiny-inner p-7 flex flex-col justify-between min-h-[230px]">
                  <div>
                    <div
                      className="text-2xl font-extrabold italic tracking-tight mb-3"
                      style={{ color: item.color }}
                    >
                      {item.step}
                    </div>
                    <h3 className="text-lg sm:text-xl font-semibold text-white mb-2.5">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#bfbccd] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 2: INTRO + LIVE COSMIC STATS
      ========================================================= */}
      <section className="relative py-24 sm:py-28 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-12 items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#762aff] mb-3">
              South Pole Sector 7
            </p>
            <h2 className="text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.08] mb-6">
              <span className="text-gr-2">Worlds built</span>{" "}
              <span className="text-gr-3">for wonder</span>
            </h2>
            <p className="text-[#bfbccd] text-base sm:text-lg leading-relaxed mb-8">
              Start inside Paati&apos;s golden lunar dome, ride the elevated cyan Metro Express,
              fly a cargo drone between 30+ themed cities, adopt animated pets, build your
              own moon villa, and discover 10 unique roadside landmarks along every route.
            </p>
            <a href="#crew" className="dxm-btn-secondary">
              <span>Our crew</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { value: "2.4 KM", label: "Moon Diameter", color: "#479ff8" },
              { value: "30+", label: "Cities & Parks", color: "#762aff" },
              { value: "197", label: "3D GLB Models", color: "#dcb44b" },
              { value: "12", label: "Indian Dishes", color: "#f23041" },
            ].map((stat) => (
              <div key={stat.label} className="dxm-static-card shiny-top p-6">
                <div
                  className="text-3xl sm:text-4xl font-extrabold italic tracking-tight"
                  style={{ color: stat.color }}
                >
                  {stat.value}
                </div>
                <div className="text-xs font-medium uppercase tracking-[0.08em] text-[#bfbccd] mt-1.5">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 3: WORLD BOOSTERS (EXACT DXM.SPACE SHINY CARDS)
      ========================================================= */}
      <section id="boosters" className="relative py-24 sm:py-28 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl sm:text-6xl font-semibold tracking-tight leading-tight">
              <span>World boosters</span>
              <br />
              for every <span className="text-gr-3">adventure</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {WORLD_BOOSTERS.slice(0, 4).map((b) => (
              <Link key={b.id} href={b.href} className="dxm-shiny-border group">
                <div className="dxm-shiny-inner p-8 sm:p-10 flex flex-col justify-between min-h-[240px]">
                  <div>
                    <div
                      className="text-xs font-semibold uppercase tracking-[0.12em] mb-2"
                      style={{ color: b.color }}
                    >
                      {b.eyebrow}
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-semibold text-gr-2 mb-4">
                      {b.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#bfbccd] leading-relaxed">
                      {b.desc}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.08em] text-white/75 group-hover:text-white">
                    <span>Launch sector</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Centered 5th Agility Booster Card (exact dxm.space symmetry) */}
          <div className="mt-6 flex justify-center">
            <Link
              href={WORLD_BOOSTERS[4].href}
              className="dxm-shiny-border group w-full max-w-[740px]"
            >
              <div className="dxm-shiny-inner p-8 sm:p-10">
                <div
                  className="text-xs font-semibold uppercase tracking-[0.12em] mb-2"
                  style={{ color: WORLD_BOOSTERS[4].color }}
                >
                  {WORLD_BOOSTERS[4].eyebrow}
                </div>
                <h3 className="text-2xl sm:text-3xl font-semibold text-gr-2 mb-4">
                  {WORLD_BOOSTERS[4].title}
                </h3>
                <p className="text-sm sm:text-base text-[#bfbccd] leading-relaxed">
                  {WORLD_BOOSTERS[4].desc}
                </p>
                <div className="mt-6 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.08em] text-white/75 group-hover:text-white">
                  <span>Open Mini-Game Arcade</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 4: SEARCHABLE 30+ CITIES & BIOMES DIRECTORY
      ========================================================= */}
      <section id="worlds" className="relative py-24 sm:py-28 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#479ff8] mb-2">
                4 Concentric Lunar Rings
              </p>
              <h2 className="text-3xl sm:text-5xl font-semibold text-gr-1">
                Boosted Cities &amp; Realms
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={citySearch}
                  onChange={(e) => setCitySearch(e.target.value)}
                  placeholder="Search city..."
                  className="pl-10 pr-4 py-2 rounded-full bg-white/5 border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#762aff]"
                />
              </div>
              {(["all", "metropolis", "frontier", "parks", "heritage"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCityFilter(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-[0.06em] transition-all cursor-pointer ${
                    cityFilter === cat
                      ? "bg-gradient-to-r from-[#3b82f6] to-[#7425b0] text-white shadow-lg"
                      : "bg-white/5 text-white/65 hover:text-white border border-white/10"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCities.map((city) => (
              <div key={city.code} className="dxm-static-card shiny-top p-6 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="px-2.5 py-1 rounded-full bg-[#762aff]/25 border border-[#762aff]/50 text-[#e7b4f6] font-semibold">
                      {city.code}
                    </span>
                    <span className="text-white/45 uppercase tracking-[0.08em]">
                      {city.sector}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-1.5">{city.name}</h3>
                  <p className="text-xs sm:text-sm text-[#bfbccd] leading-relaxed">
                    {city.desc}
                  </p>
                </div>
                <Link
                  href="/play?mode=solo"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#b2d8f1] hover:text-white transition-colors"
                >
                  Visit in 3D <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 5: MEET THE LUNAR CREW
      ========================================================= */}
      <section id="crew" className="relative py-24 sm:py-28 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#e7b4f6] mb-2">
              7 Playable Astronauts &amp; Chefs
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold text-gr-2">
              Our Lunar Crew
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-8 items-center">
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                {CREW_CARDS.map((m, idx) => (
                  <button
                    key={m.name}
                    type="button"
                    onClick={() => {
                      playSfx("click");
                      setSelectedCrew(idx);
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-[0.06em] transition-all cursor-pointer ${
                      selectedCrew === idx
                        ? "bg-gradient-to-r from-[#3b82f6] to-[#7425b0] text-white"
                        : "bg-white/5 border border-white/15 text-white/70 hover:text-white"
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>

              <div className="dxm-shiny-border">
                <div className="dxm-shiny-inner p-8">
                  <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#479ff8] mb-2">
                    {activeCrew.title}
                  </div>
                  <h3 className="text-3xl sm:text-4xl font-bold text-gr-1 mb-3">
                    {activeCrew.name}
                  </h3>
                  <p className="text-sm sm:text-base text-[#bfbccd] mb-6 leading-relaxed">
                    {activeCrew.ability}
                  </p>
                  <Link href="/play?mode=solo" className="dxm-btn-primary">
                    <span>Play as {activeCrew.name} 🚀</span>
                  </Link>
                </div>
              </div>
            </div>

            <div className="dxm-static-card shiny-top p-6 flex items-center justify-center aspect-square max-h-[430px] mx-auto w-full">
              <img
                src={getAssetPath(activeCrew.img)}
                alt={`${activeCrew.name} — ${activeCrew.title}`}
                className="w-full h-full object-contain drop-shadow-[0_24px_48px_rgba(118,42,255,0.35)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 6: 12-DISH KITCHEN MENU + SURFACE ARCHIVE
      ========================================================= */}
      <section id="menu" className="relative py-24 sm:py-28 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#dcb44b] mb-2">
                Paati&apos;s Zero-G Galley
              </p>
              <h2 className="text-3xl sm:text-5xl font-semibold text-gr-1">
                12-Dish Lunar Menu
              </h2>
            </div>
            <Utensils className="w-8 h-8 text-[#c0bdf2] hidden sm:block" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-20">
            {DISHES.map((dish) => (
              <div key={dish.name} className="dxm-static-card shiny-top p-5 flex flex-col justify-between min-h-[106px]">
                <span className="text-xs font-semibold text-[#b2d8f1]">{dish.hp}</span>
                <span className="text-sm sm:text-base font-semibold text-white">{dish.name}</span>
              </div>
            ))}
          </div>

          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-5xl font-semibold text-gr-3">
              Lunar Surface Archive
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-5 mb-14">
            {MOON_GALLERY.map((item) => (
              <figure key={item.code} className="dxm-static-card overflow-hidden">
                <img
                  src={getAssetPath(item.src)}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-40 sm:h-48 object-cover"
                />
                <figcaption className="px-4 py-3 flex items-center justify-between text-xs text-white/80">
                  <span className="font-medium truncate">{item.title}</span>
                  <span className="text-white/45">{item.code}</span>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <Link href="/arcade" className="dxm-shiny-border group">
              <div className="dxm-shiny-inner p-6 flex items-center justify-between">
                <div>
                  <div className="text-xs text-[#762aff] uppercase font-semibold">Mini-Games</div>
                  <div className="text-xl font-semibold text-white">Open Arcade</div>
                </div>
                <Sparkles className="w-6 h-6 text-[#e7b4f6]" />
              </div>
            </Link>
            <Link href="/leaderboard" className="dxm-shiny-border group">
              <div className="dxm-shiny-inner p-6 flex items-center justify-between">
                <div>
                  <div className="text-xs text-[#dcb44b] uppercase font-semibold">Rankings</div>
                  <div className="text-xl font-semibold text-white">Leaderboard</div>
                </div>
                <Trophy className="w-6 h-6 text-[#dcb44b]" />
              </div>
            </Link>
            <Link href="/help" className="dxm-shiny-border group">
              <div className="dxm-shiny-inner p-6 flex items-center justify-between">
                <div>
                  <div className="text-xs text-[#479ff8] uppercase font-semibold">Controls</div>
                  <div className="text-xl font-semibold text-white">Guide &amp; Help</div>
                </div>
                <Compass className="w-6 h-6 text-[#b2d8f1]" />
              </div>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
