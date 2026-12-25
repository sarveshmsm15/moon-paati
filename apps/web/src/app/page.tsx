"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Gamepad2, Rocket, Trophy, Users } from "lucide-react";
import { getAssetPath } from "@/lib/assetPath";
import { playSfx } from "@/lib/audio";
import { RechabiteFlipButton } from "@/components/ui/RechabiteFlipButton";

const LUNAR_WORLDS = [
  {
    code: "L01",
    name: "Paati's Kitchen",
    tag: "HEADQUARTERS",
    desc: "Hand over freshly harvested spices, simmer masala batter, and serve 12 authentic Indian dishes inside the warm golden dome.",
    bg: "#ffe71c",
    accent: "#000000",
    hoverBg: "#ff5598",
  },
  {
    code: "L02",
    name: "Lunar Greenhouse",
    tag: "HYDROPONICS",
    desc: "Fire up the automated irrigation line and harvest crisp tomatoes, starlight rice, green chilies, mangoes, pears, and curry leaves.",
    bg: "#00ddb9",
    accent: "#000000",
    hoverBg: "#ffe71c",
  },
  {
    code: "L03",
    name: "Sci-Fi Research Lab",
    tag: "COMMAND HUB",
    desc: "Repair oxygen locks with Commander Vikram, decrypt alien bio-signals, and stock up on high-voltage stun cells & med kits.",
    bg: "#7ec3f7",
    accent: "#000000",
    hoverBg: "#fda1c5",
  },
  {
    code: "L04",
    name: "O2 Mega City",
    tag: "METROPOLIS",
    desc: "Float across a sprawling 16-tower domed skyline packed with modular streets, courier droids, neon lamps, and rooftop shortcuts.",
    bg: "#ff8f5f",
    accent: "#000000",
    hoverBg: "#7ec3f7",
  },
  {
    code: "L05",
    name: "VIP Moon City",
    tag: "LUXURY SECTOR",
    desc: "Visit the Classic Manor, Mutant Club, Clubhouse, Floating Restaurant, Grand Auditorium, Mally Supermarket, and parked jet.",
    bg: "#fda1c5",
    accent: "#000000",
    hoverBg: "#ffe71c",
  },
  {
    code: "L06",
    name: "Moon Forest & Aliens",
    tag: "HIGH RISK",
    desc: "Navigate glowing crystal groves, alien nests, and floating stone monuments while dodging patrols with your hand-locked blaster.",
    bg: "#e997f4",
    accent: "#000000",
    hoverBg: "#00ddb9",
  },
];

const CREW_CARDS = [
  {
    name: "Arjun",
    title: "EVA Striker",
    role: "Lead Field Astronaut",
    desc: "Suited up in pressurized white-and-gold EVA gear with a wrist-locked stun blaster to lead Crater patrols.",
    img: "/images/crew/arjun.png",
    badge: "SOLO HERO",
    color: "#7ec3f7",
  },
  {
    name: "Paati",
    title: "Head Chef",
    role: "Lunar Kitchen Commander",
    desc: "In her maroon silk saree and kitchen apron, Paati turns lunar harvests into legendary crispy dosas and feasts.",
    img: "/images/crew/paati.png",
    badge: "KITCHEN",
    color: "#ffe71c",
  },
  {
    name: "Ananya",
    title: "Recon Scout",
    role: "Navigator & Explorer",
    desc: "Tracks distant lunar shops, Star Gates, and secret routes across the 480m world with radar precision.",
    img: "/images/crew/ananya.png",
    badge: "SCOUT",
    color: "#ff5598",
  },
  {
    name: "Kavya",
    title: "Botanist",
    role: "Hydroponics Specialist",
    desc: "Grows fresh tomatoes, curry leaves, starlight rice, and fiery green chilies beneath the glass bio-dome.",
    img: "/images/crew/kavya.png",
    badge: "GREENHOUSE",
    color: "#00ddb9",
  },
  {
    name: "Mani",
    title: "Sous-Chef",
    role: "Galley Specialist",
    desc: "Keeps the dosa batter fermented, spices toasted, and filter coffee steaming in one-sixth gravity.",
    img: "/images/crew/mani.png",
    badge: "GALLEY",
    color: "#ff8f5f",
  },
  {
    name: "Commander Vikram",
    title: "Mission Director",
    role: "Base Operations",
    desc: "Oversees the South Pole Research Lab, oxygen locks, rover dispatches, and settlement security.",
    img: "/images/crew/vikram.png",
    badge: "COMMAND",
    color: "#e997f4",
  },
  {
    name: "Dr. Meera",
    title: "Chief Scientist",
    role: "Xenobiology Lead",
    desc: "Studies glowing alien flora and regolith minerals while tuning the stun blaster's non-lethal pulse.",
    img: "/images/crew/meera.png",
    badge: "SCIENCE",
    color: "#fda1c5",
  },
];

const DISH_TICKETS = [
  { name: "Lunar Masala Dosa", hp: "+60 HP", bg: "#ffe71c" },
  { name: "Royal Indian Thali", hp: "+35 HP", bg: "#ff8f5f" },
  { name: "South Indian Idli", hp: "+25 HP", bg: "#ffffff" },
  { name: "Lunar Dum Biryani", hp: "+45 HP", bg: "#00ddb9" },
  { name: "Butter Chicken Set", hp: "+40 HP", bg: "#fda1c5" },
  { name: "Palak Paneer", hp: "+30 HP", bg: "#7ec3f7" },
  { name: "Dal Makhani Thali", hp: "+35 HP", bg: "#e997f4" },
  { name: "Spicy Indian Curry", hp: "+28 HP", bg: "#ff5598" },
  { name: "Crispy Samosa", hp: "+18 HP", bg: "#ffe71c" },
  { name: "Warm Chapati", hp: "+20 HP", bg: "#ffffff" },
  { name: "Garlic Butter Naan", hp: "+22 HP", bg: "#ff8f5f" },
  { name: "Gulab Jamun", hp: "+32 HP", bg: "#fda1c5" },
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
  const [selectedCrew, setSelectedCrew] = useState(0);
  const activeCrew = CREW_CARDS[selectedCrew];

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0f0f0f] text-white">
      {/* =========================================================
          ACT 1: NOCTURNAL THEATRICAL HERO (#0f0f0f)
      ========================================================= */}
      <section className="relative min-h-[100svh] flex flex-col justify-between bg-[#0f0f0f] overflow-hidden pt-28 sm:pt-36">
        {/* Subtle atmospheric deep-space plate */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-35 scale-105"
          style={{ backgroundImage: `url(${getAssetPath("/images/deep-space-nebula.jpg")})` }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/75 via-[#0f0f0f]/45 to-[#0f0f0f]"
        />

        {/* Floating poster cutouts (playful Rechabite collage energy) */}
        <div
          aria-hidden="true"
          className="rc-float hidden lg:block absolute top-36 left-[5%] w-36 xl:w-44 rounded-[6px] border-2 border-black bg-[#ffe71c] p-1.5 shadow-[6px_6px_0_0_#000]"
          style={{ ["--r" as string]: "-6deg" }}
        >
          <img
            src={getAssetPath("/images/paati-ref.jpg")}
            alt=""
            className="w-full h-40 xl:h-48 object-cover rounded-[3px] border border-black"
          />
          <p className="rc-technical text-[10px] text-black text-center pt-1.5">Paati • L01</p>
        </div>

        <div
          aria-hidden="true"
          className="rc-float hidden lg:block absolute top-40 right-[5%] w-36 xl:w-44 rounded-[6px] border-2 border-black bg-[#7ec3f7] p-1.5 shadow-[6px_6px_0_0_#000]"
          style={{ ["--r" as string]: "5deg", animationDelay: "1.2s" }}
        >
          <img
            src={getAssetPath("/images/astronaut-eva.jpg")}
            alt=""
            className="w-full h-40 xl:h-48 object-cover rounded-[3px] border border-black"
          />
          <p className="rc-technical text-[10px] text-black text-center pt-1.5">EVA Crew • 3D</p>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 text-center flex flex-col items-center justify-center flex-1 gap-6 pb-12">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="px-3 py-1 rounded-[3px] border border-black bg-[#ffe71c] text-black rc-technical text-[11px] -rotate-2">
              // Multi-Level Palace of Surprise
            </span>
            <span className="px-3 py-1 rounded-[3px] border border-black bg-[#ff5598] text-black rc-technical text-[11px] rotate-2">
              Sector 7 • Live 3D
            </span>
          </div>

          <h1 className="rc-h1 text-[clamp(3.6rem,11.5vw,9.5rem)] text-white drop-shadow-[0_6px_0_#000]">
            Meet me on <br />
            <span className="text-[#ffe71c]">the Moon</span>
          </h1>

          <p className="max-w-xl text-sm sm:text-lg text-white/80 font-medium leading-relaxed">
            Six color-coded lunar worlds packed with zero-G combat, hydroponic farms, VIP towers,
            and Paati&apos;s legendary South Indian dosa kitchen.
          </p>

          {/* Mobile compact character collage */}
          <div className="flex lg:hidden items-center justify-center gap-3 pt-1">
            <div className="w-20 h-20 rounded-[4px] border-2 border-black bg-[#ffe71c] p-1 -rotate-3">
              <img
                src={getAssetPath("/images/paati-ref.jpg")}
                alt="Paati Head Chef"
                className="w-full h-full object-cover rounded-[2px]"
              />
            </div>
            <div className="w-20 h-20 rounded-full border-2 border-black bg-black overflow-hidden">
              <img
                src={getAssetPath("/images/moon-globe.jpg")}
                alt="Moon Globe"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="w-20 h-20 rounded-[4px] border-2 border-black bg-[#7ec3f7] p-1 rotate-3">
              <img
                src={getAssetPath("/images/astronaut-eva.jpg")}
                alt="EVA Astronaut"
                className="w-full h-full object-cover rounded-[2px]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-3 w-full max-w-lg">
            <RechabiteFlipButton
              label="Play Solo Now"
              href="/play?mode=solo"
              frontBg="#ffe71c"
              hoverBg="#ff5598"
              size="lg"
              dir={1}
              className="flex-1 min-w-[200px]"
              icon={<Rocket className="w-4 h-4" />}
            />
            <RechabiteFlipButton
              label="Explore Arcade"
              href="/arcade"
              frontBg="#ffffff"
              hoverBg="#7ec3f7"
              size="lg"
              dir={-1}
              className="flex-1 min-w-[200px]"
              icon={<Gamepad2 className="w-4 h-4" />}
            />
          </div>
        </div>

        {/* Continuous Marquee Ribbon */}
        <div className="relative z-10 w-full border-y-2 border-black bg-[#ffe71c] text-black overflow-hidden py-3">
          <div className="rc-marquee-track items-center gap-8 font-heading text-2xl sm:text-3xl font-extrabold uppercase tracking-wider">
            {[0, 1].map((dup) => (
              <span key={dup} className="flex items-center gap-8 whitespace-nowrap pr-8">
                <span>Paati&apos;s Kitchen</span>
                <span>✦</span>
                <span>Lunar Greenhouse</span>
                <span>✦</span>
                <span>Sci-Fi Research Lab</span>
                <span>✦</span>
                <span>O2 Mega City</span>
                <span>✦</span>
                <span>VIP Moon City</span>
                <span>✦</span>
                <span>Moon Forest &amp; Aliens</span>
                <span>✦</span>
                <span>12 Authentic Dishes</span>
                <span>✦</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          ACT 2: FLOOR-CODED "OUR SPACES" (6 LUNAR WORLDS)
      ========================================================= */}
      <section id="worlds" className="bg-[#0f0f0f] text-white py-20 sm:py-28 px-5 sm:px-10">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/20 pb-8">
            <div>
              <p className="rc-technical text-[#ff5598] mb-2">// Our Spaces • Sector 7 Levels</p>
              <h2 className="rc-h2 text-5xl sm:text-7xl text-white">
                Six Floors of <br className="hidden sm:block" />
                Lunar Mayhem
              </h2>
            </div>
            <p className="max-w-md text-sm sm:text-base text-white/75 leading-relaxed">
              Every corner of the 480m toroidal Moon carries its own palette, soundtrack, enemies,
              collectibles, and interactive shops.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {LUNAR_WORLDS.map((w, idx) => (
              <article
                key={w.code}
                className="group rounded-[6px] border-2 border-black p-6 flex flex-col justify-between gap-8 transition-transform duration-300 ease-fancy hover:-translate-y-1.5"
                style={{
                  backgroundColor: w.bg,
                  color: w.accent,
                  transform: `rotate(${idx % 2 === 0 ? "-0.5deg" : "0.5deg"})`,
                }}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b-2 border-black/25 pb-3">
                    <span className="rc-technical text-xs font-bold">{w.code}</span>
                    <span className="px-2.5 py-0.5 rounded-[3px] bg-black text-white rc-technical text-[10px]">
                      {w.tag}
                    </span>
                  </div>
                  <h3 className="rc-h2 text-4xl sm:text-5xl">{w.name}</h3>
                  <p className="text-sm font-semibold leading-relaxed text-black/85">{w.desc}</p>
                </div>

                <RechabiteFlipButton
                  label={`Enter ${w.code}`}
                  href="/play?mode=solo"
                  frontBg="#ffffff"
                  hoverBg={w.hoverBg}
                  dir={idx % 2 === 0 ? 1 : -1}
                  size="sm"
                  className="w-full"
                  icon={<ArrowRight className="w-3.5 h-3.5" />}
                />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          ACT 3: "WHAT'S ON" / CREW LINEUP POSTER BOARD (#000000)
      ========================================================= */}
      <section id="crew" className="bg-black text-white py-20 sm:py-28 px-5 sm:px-10 border-t border-white/15">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="rc-technical text-[#7ec3f7] mb-2">// What&apos;s On • The Crew</p>
              <h2 className="rc-h2 text-5xl sm:text-7xl text-white">Meet the Cast</h2>
            </div>
            <p className="rc-technical text-white/60">Select a specialist to inspect their dossier →</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Rechabite-style horizontal divider gig-list */}
            <div className="lg:col-span-7 divide-y divide-white/20 border-y border-white/20">
              {CREW_CARDS.map((c, idx) => {
                const isSelected = idx === selectedCrew;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => {
                      playSfx("click");
                      setSelectedCrew(idx);
                    }}
                    className={`w-full text-left py-4 px-3 flex items-center justify-between gap-4 transition-colors duration-200 ${
                      isSelected ? "bg-white text-black" : "hover:bg-white/5 text-white"
                    }`}
                  >
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span
                        className="rc-technical text-[11px] shrink-0"
                        style={{ color: isSelected ? "#000000" : c.color }}
                      >
                        0{idx + 1}
                      </span>
                      <span className="font-heading text-3xl sm:text-4xl font-extrabold uppercase tracking-tight truncate">
                        {c.name}
                      </span>
                      <span
                        className={`hidden sm:inline text-xs font-medium truncate ${
                          isSelected ? "text-black/70" : "text-white/55"
                        }`}
                      >
                        {c.title}
                      </span>
                    </div>
                    <span
                      className="px-2.5 py-1 rounded-[3px] border border-black rc-technical text-[10px] shrink-0 text-black"
                      style={{ backgroundColor: c.color }}
                    >
                      {c.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right: Color-coded live poster card */}
            <div
              className="lg:col-span-5 rounded-[6px] border-2 border-black p-6 text-black transition-colors duration-300"
              style={{ backgroundColor: activeCrew.color }}
            >
              <div className="flex items-center justify-between border-b-2 border-black/25 pb-3 mb-5">
                <span className="rc-technical text-[11px]">// {activeCrew.badge}</span>
                <span className="rc-technical text-[11px]">{activeCrew.role}</span>
              </div>
              <div className="aspect-[4/3] rounded-[4px] border-2 border-black bg-white/80 overflow-hidden mb-5 flex items-end justify-center p-2">
                <img
                  src={getAssetPath(activeCrew.img)}
                  alt={activeCrew.name}
                  className="w-full h-full object-contain"
                />
              </div>
              <h3 className="rc-h2 text-4xl sm:text-5xl">{activeCrew.name}</h3>
              <p className="text-sm font-semibold mt-2 text-black/85 leading-relaxed">
                {activeCrew.desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          ACT 4: "EAT & DRINK" MENU SHOWCASE (#ff5598 Hot Pink)
      ========================================================= */}
      <section id="menu" className="bg-[#ff5598] text-black py-20 sm:py-28 px-5 sm:px-10 border-y-2 border-black">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-6">
            <span className="inline-block px-3 py-1 rounded-[3px] bg-black text-[#ffe71c] rc-technical text-[11px]">
              // Eat &amp; Cook • Paati&apos;s Galley
            </span>
            <h2 className="rc-h2 text-5xl sm:text-7xl text-black">
              12 Dishes. <br />
              Zero Gravity.
            </h2>
            <p className="text-base font-semibold text-black/85 leading-relaxed">
              Every alien battle and greenhouse harvest feeds straight into Paati&apos;s live
              kitchen menu. Cook, serve, and boost your suit shield before exploring deeper sectors.
            </p>
            <RechabiteFlipButton
              label="Visit Paati's Kitchen"
              href="/play?mode=solo"
              frontBg="#000000"
              frontText="#ffffff"
              hoverBg="#ffe71c"
              hoverText="#000000"
              size="md"
              icon={<Rocket className="w-4 h-4" />}
            />
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {DISH_TICKETS.map((d) => (
              <div
                key={d.name}
                className="rounded-[4px] border-2 border-black p-4 flex flex-col justify-between gap-3 transition-transform duration-200 ease-fancy hover:-translate-y-1 hover:rotate-[-1deg]"
                style={{ backgroundColor: d.bg }}
              >
                <span className="rc-technical text-[10px] text-black/70">{d.hp}</span>
                <p className="font-heading text-2xl font-bold uppercase leading-none text-black">
                  {d.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          ACT 5: MOON ARCHIVE CONTACT SHEET (#0f0f0f)
      ========================================================= */}
      <section id="gallery" className="bg-[#0f0f0f] text-white py-20 sm:py-28 px-5 sm:px-10">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/20 pb-6">
            <div>
              <p className="rc-technical text-[#ffe71c] mb-2">// Photography Archive</p>
              <h2 className="rc-h2 text-4xl sm:text-6xl text-white">Real Moon References</h2>
            </div>
            <span className="px-3 py-1 rounded-[3px] border border-white/25 rc-technical text-[11px] text-white/75">
              6 Public-Domain Plates
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {MOON_GALLERY.map((m) => (
              <figure
                key={m.src}
                className="group rounded-[4px] border border-white/20 bg-black overflow-hidden"
              >
                <div className="aspect-square overflow-hidden">
                  <img
                    src={getAssetPath(m.src)}
                    alt={m.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <figcaption className="p-2.5 flex flex-col gap-0.5">
                  <span className="rc-technical text-[9px] text-[#ffe71c]">{m.code}</span>
                  <span className="text-[11px] font-semibold text-white truncate">{m.title}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          ACT 6: CLOSING MARQUEE CALLOUT (#ffe71c)
      ========================================================= */}
      <section className="bg-[#ffe71c] text-black py-20 sm:py-24 px-5 sm:px-10 border-t-2 border-black">
        <div className="max-w-5xl mx-auto text-center space-y-8">
          <p className="rc-technical text-black/75">// Ready for Launch</p>
          <h2 className="rc-h1 text-5xl sm:text-7xl lg:text-8xl text-black">
            Suit up. <br />
            Cook loud.
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 max-w-3xl mx-auto">
            <RechabiteFlipButton
              label="Solo Adventure"
              href="/play?mode=solo"
              frontBg="#000000"
              frontText="#ffffff"
              hoverBg="#ff5598"
              hoverText="#000000"
              size="lg"
              dir={1}
              className="w-full"
              icon={<Rocket className="w-4 h-4" />}
            />
            <RechabiteFlipButton
              label="Mini-Game Arcade"
              href="/arcade"
              frontBg="#ffffff"
              hoverBg="#7ec3f7"
              size="lg"
              dir={-1}
              className="w-full"
              icon={<Gamepad2 className="w-4 h-4" />}
            />
            <RechabiteFlipButton
              label="Leaderboard"
              href="/leaderboard"
              frontBg="#ffffff"
              hoverBg="#00ddb9"
              size="lg"
              dir={1}
              className="w-full"
              icon={<Trophy className="w-4 h-4" />}
            />
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-[3px] border-2 border-black bg-white rc-technical text-[11px]">
            <Users className="w-3.5 h-3.5" />
            <span>Duo Co-op Multiplayer — Coming Soon</span>
          </div>
        </div>
      </section>
    </div>
  );
}
