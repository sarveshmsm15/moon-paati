"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Gamepad2, Rocket, Trophy, Users } from "lucide-react";
import { getAssetPath } from "@/lib/assetPath";
import { playSfx } from "@/lib/audio";

const CREW_CARDS = [
  {
    name: "Arjun — Striker",
    role: "MMU EVA Astronaut",
    desc: "Suited up in pressurized white EVA gear with twin thrusters and a stun blaster for Crater patrols.",
    img: "/images/astronaut-eva.jpg",
    badge: "SOLO HERO",
    bg: "#C2EFFF",
  },
  {
    name: "Paati — Head Chef",
    role: "Lunar Kitchen Commander",
    desc: "Wielding her slotted spatula and dosa flipper, Paati turns lunar harvests into legendary feasts.",
    img: "/images/paati-ref.jpg",
    badge: "KITCHEN",
    bg: "#FFE14C",
  },
  {
    name: "Ananya — Scout",
    role: "Hydroponics Specialist",
    desc: "Navigates the Glass Greenhouse & Crater Exploration Zone with GTA radar precision.",
    img: "/images/nasa-earthrise.jpg",
    badge: "GREENHOUSE",
    bg: "#FFFFFF",
  },
];

const MOON_GALLERY = [
  { src: "/images/moon-surface.jpg", title: "Mare Orientale Basin" },
  { src: "/images/full-moon.png", title: "Orbital Full Moon" },
  { src: "/images/nasa-earthrise.jpg", title: "Apollo 8 Earthrise" },
  { src: "/images/nasa-fullmoon.jpg", title: "High-Contrast Lunar Disc" },
  { src: "/images/moon-globe.jpg", title: "South Pole Moon Globe" },
  { src: "/images/apollo-surface.jpg", title: "Apollo EVA Surface" },
];

export default function HomePage() {
  const [selectedCrew, setSelectedCrew] = useState(0);

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* =========================================================
          ACT 0: SUPERPLAY MAGENTA HERO (#E61A66)
      ========================================================= */}
      <section className="relative min-h-screen bg-[#E61A66] text-[#FFFFF5] pt-28 pb-20 px-5 sm:px-10 flex flex-col items-center justify-center overflow-hidden">
        {/* Floating Moon & Character Medallions */}
        <div
          aria-hidden="true"
          className="sp-float hidden md:block absolute top-28 left-[6%] w-28 h-28 rounded-full border-4 border-[#212121] shadow-[0_8px_0_0_#212121] overflow-hidden bg-black"
        >
          <img
            src={getAssetPath("/images/full-moon.png")}
            alt=""
            className="w-full h-full object-cover"
          />
        </div>

        <div
          aria-hidden="true"
          className="sp-float hidden md:block absolute bottom-20 left-[9%] w-24 h-24 rounded-3xl rotate-[-8deg] border-4 border-[#212121] shadow-[0_8px_0_0_#212121] overflow-hidden bg-white"
          style={{ animationDelay: "1.1s" }}
        >
          <img
            src={getAssetPath("/images/paati-ref.jpg")}
            alt=""
            className="w-full h-full object-cover"
          />
        </div>

        <div
          aria-hidden="true"
          className="sp-float hidden md:block absolute top-32 right-[7%] w-28 h-28 rounded-3xl rotate-[8deg] border-4 border-[#212121] shadow-[0_8px_0_0_#212121] overflow-hidden bg-[#212121]"
          style={{ animationDelay: "0.7s" }}
        >
          <img
            src={getAssetPath("/images/astronaut-eva.jpg")}
            alt=""
            className="w-full h-full object-cover"
          />
        </div>

        <div
          aria-hidden="true"
          className="sp-float hidden lg:flex absolute bottom-24 right-[10%] w-20 h-20 rounded-full bg-[#FFD400] border-4 border-[#212121] shadow-[0_6px_0_0_#EB8D00] items-center justify-center font-display text-3xl text-[#212121]"
          style={{ animationDelay: "1.8s" }}
        >
          🪙
        </div>

        <div className="relative z-10 max-w-5xl mx-auto text-center flex flex-col items-center gap-6">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFFF5] text-[#212121] border-2 border-[#212121] shadow-[0_4px_0_0_#212121] font-display text-xs sm:text-sm font-bold uppercase tracking-wider">
            🌙 MOON PAATI • 3D LUNAR ADVENTURE
          </span>

          <h1 className="sp-headline text-5xl sm:text-7xl lg:text-8xl text-[#FFFFF5] drop-shadow-[0_6px_0_#212121]">
            It&apos;s only fun <br />
            if you&apos;re{" "}
            <span className="inline-block bg-[#FFD400] text-[#212121] px-5 py-1 rounded-3xl border-4 border-[#212121] shadow-[0_8px_0_0_#EB8D00] rotate-[-2deg]">
              winning!
            </span>
          </h1>

          <p className="max-w-2xl text-base sm:text-xl font-semibold text-[#FFFFF5]/95 leading-relaxed">
            Explore 4 lunar zones with your live GTA-style minimap, stun mischievous aliens, harvest
            hydroponic crops, and cook Special Dosa with Paati!
          </p>

          {/* Hero Dual Character Showcase */}
          <div className="flex items-center justify-center gap-4 sm:gap-6 pt-2">
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl bg-white border-4 border-[#212121] shadow-[0_6px_0_0_#212121] overflow-hidden rotate-[-4deg]">
              <img
                src={getAssetPath("/images/paati-ref.jpg")}
                alt="Paati Head Chef"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-black border-4 border-[#212121] shadow-[0_8px_0_0_#212121] overflow-hidden">
              <img
                src={getAssetPath("/images/full-moon.png")}
                alt="Full Moon"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl bg-[#212121] border-4 border-[#212121] shadow-[0_6px_0_0_#212121] overflow-hidden rotate-[4deg]">
              <img
                src={getAssetPath("/images/astronaut-eva.jpg")}
                alt="NASA EVA Astronaut"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
            <Link
              href="/play?mode=solo"
              onClick={() => playSfx("click")}
              className="sp-btn-yellow sp-shine px-9 py-4 text-lg sm:text-xl uppercase inline-flex items-center gap-3"
            >
              <Rocket className="w-5 h-5" />
              Play Now
            </Link>
            <Link
              href="/arcade"
              onClick={() => playSfx("click")}
              className="sp-btn-blue px-7 py-4 text-base sm:text-lg uppercase inline-flex items-center gap-2"
            >
              <Gamepad2 className="w-5 h-5" />
              Mini-Game Arcade
            </Link>
          </div>

          {/* SuperPlay Scroll Pill */}
          <a
            href="#about"
            aria-label="Scroll down"
            className="mt-6 w-12 h-18 rounded-full border-2 border-[#FFFFF5] flex items-start justify-center p-2"
          >
            <span className="sp-scroll-bounce w-2 h-4 rounded-full bg-[#FFD400]" />
          </a>
        </div>
      </section>

      {/* =========================================================
          ACT 1: SUPERPLAY ELECTRIC PURPLE (#AA33FF)
      ========================================================= */}
      <section
        id="about"
        className="relative bg-[#AA33FF] text-[#FFFFF5] py-24 sm:py-32 px-5 sm:px-10 overflow-hidden"
      >
        <div className="max-w-6xl mx-auto text-center space-y-12">
          <h2 className="sp-headline text-4xl sm:text-6xl lg:text-7xl drop-shadow-[0_5px_0_#212121]">
            BEING SUPER <br />
            means{" "}
            <span className="inline-block bg-[#FFD400] text-[#212121] px-4 py-0.5 rounded-2xl border-4 border-[#212121] shadow-[0_6px_0_0_#EB8D00] rotate-[2deg]">
              WE
            </span>{" "}
            love to <br />
            PUSH OUR LIMITS
          </h2>

          <p className="max-w-2xl mx-auto text-base sm:text-lg font-medium text-[#FFFFF5]/95">
            Four distinct 3D lunar zones built with Blender PBR models, cratered regolith terrain,
            floating dust motes, and fast third-person combat.
          </p>

          {/* SuperPlay Fragment Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
            {[
              {
                title: "Paati's Kitchen",
                desc: "Deliver ingredients to Paati & cook Special Dosa.",
                tag: "ZONE 01",
                color: "#FFD400",
              },
              {
                title: "Lunar Greenhouse",
                desc: "Activate irrigation & harvest tomatoes, rice & curry.",
                tag: "ZONE 02",
                color: "#C2EFFF",
              },
              {
                title: "Research Station",
                desc: "Repair oxygen locks with Commander Vikram & Dr. Meera.",
                tag: "ZONE 03",
                color: "#FFFFF5",
              },
              {
                title: "Crater & Aliens",
                desc: "Dodge patrols, fire your stun blaster & grab Crater Onions.",
                tag: "ZONE 04",
                color: "#FFE14C",
              },
            ].map((z, idx) => (
              <div
                key={z.title}
                className="rounded-3xl p-6 text-[#212121] border-4 border-[#212121] shadow-[0_8px_0_0_#212121] transition-transform hover:-translate-y-1.5"
                style={{
                  backgroundColor: z.color,
                  transform: `rotate(${idx % 2 === 0 ? "-1.5deg" : "1.5deg"})`,
                }}
              >
                <span className="inline-block px-3 py-1 rounded-full bg-[#212121] text-[#FFFFF5] font-display text-[11px] font-bold mb-3">
                  {z.tag}
                </span>
                <h3 className="font-display text-2xl font-bold">{z.title}</h3>
                <p className="text-sm font-semibold mt-2 text-[#212121]/85">{z.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          ACT 2: SUPERPLAY SUNNY YELLOW (#FFD400) — CREW & GALLERY
      ========================================================= */}
      <section
        id="crew"
        className="relative bg-[#FFD400] text-[#212121] py-24 sm:py-32 px-5 sm:px-10"
      >
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center space-y-5">
            <h2 className="sp-headline text-4xl sm:text-6xl lg:text-7xl">
              And we aim to find{" "}
              <span className="inline-block bg-[#E61A66] text-[#FFFFF5] px-4 py-0.5 rounded-2xl border-4 border-[#212121] shadow-[0_6px_0_0_#212121] rotate-[-2deg]">
                heroes
              </span>{" "}
              who feel the same way
            </h2>
            <p className="max-w-2xl mx-auto text-base sm:text-lg font-semibold text-[#212121]/85">
              Meet the Blender-crafted MOON PAATI crew leading the South Pole Solo Adventure.
            </p>
          </div>

          {/* Crew Selector Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CREW_CARDS.map((c, idx) => {
              const active = idx === selectedCrew;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => {
                    playSfx("click");
                    setSelectedCrew(idx);
                  }}
                  className={`text-left rounded-3xl p-6 border-4 border-[#212121] transition-all ${
                    active
                      ? "bg-[#FFFFF5] shadow-[0_10px_0_0_#212121] -translate-y-2"
                      : "bg-[#F9F9ED]/90 shadow-[0_6px_0_0_#EB8D00] hover:-translate-y-1"
                  }`}
                >
                  <div className="aspect-[4/3] rounded-2xl overflow-hidden border-2 border-[#212121] mb-4 bg-white">
                    <img
                      src={getAssetPath(c.img)}
                      alt={c.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="inline-block px-3 py-0.5 rounded-full bg-[#E61A66] text-[#FFFFF5] font-display text-[11px] font-bold">
                    {c.badge}
                  </span>
                  <h3 className="font-display text-2xl font-bold mt-2">{c.name}</h3>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#E61A66] mt-0.5">
                    {c.role}
                  </p>
                  <p className="text-sm font-medium text-[#212121]/80 mt-2">{c.desc}</p>
                </button>
              );
            })}
          </div>

          {/* Moon Surface Gallery */}
          <div id="gallery" className="pt-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="font-display text-3xl sm:text-4xl font-bold">
                Lunar Surface &amp; Moon Archive
              </h3>
              <span className="px-4 py-1.5 rounded-full bg-[#212121] text-[#FFD400] font-display text-xs font-bold uppercase">
                6 Real Moon References
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {MOON_GALLERY.map((m) => (
                <div
                  key={m.src}
                  className="rounded-2xl overflow-hidden border-3 border-2 border-[#212121] bg-[#212121] shadow-[0_5px_0_0_#EB8D00]"
                >
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={getAssetPath(m.src)}
                      alt={m.title}
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <p className="p-2 text-[11px] font-display font-bold text-[#FFFFF5] text-center truncate">
                    {m.title}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          ACT 3: SUPERPLAY MAGENTA GET EXPLORING + ANGLED CREAM FOOTER
      ========================================================= */}
      <section className="relative bg-[#E61A66] text-[#FFFFF5] pt-24 overflow-hidden">
        <div className="max-w-6xl mx-auto px-5 sm:px-10 text-center space-y-10 pb-20">
          <h2 className="sp-headline text-4xl sm:text-6xl lg:text-7xl drop-shadow-[0_5px_0_#212121]">
            Because it takes winners <br />
            to build winning{" "}
            <span className="inline-block bg-[#C2EFFF] text-[#212121] px-4 py-0.5 rounded-2xl border-4 border-[#212121] shadow-[0_6px_0_0_#6DBAED] rotate-[2deg]">
              games
            </span>
          </h2>

          <p className="font-display text-3xl sm:text-5xl font-bold text-[#FFD400]">
            Get exploring!
          </p>

          {/* SuperPlay Tilted Yellow Explore Pill Buttons */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 pt-4">
            <Link
              href="/play?mode=solo"
              onClick={() => playSfx("click")}
              className="sp-btn-yellow sp-shine px-8 py-5 text-xl sm:text-2xl inline-flex items-center gap-4 rotate-[-1.65deg] w-full md:w-auto justify-center"
            >
              <span>Solo Adventure</span>
              <ArrowRight className="w-6 h-6" />
            </Link>

            <Link
              href="/arcade"
              onClick={() => playSfx("click")}
              className="sp-btn-yellow sp-shine px-8 py-5 text-xl sm:text-2xl inline-flex items-center gap-4 rotate-[1.4deg] w-full md:w-auto justify-center"
            >
              <Gamepad2 className="w-6 h-6" />
              <span>Mini-Game Arcade</span>
            </Link>

            <Link
              href="/leaderboard"
              onClick={() => playSfx("click")}
              className="sp-btn-yellow sp-shine px-8 py-5 text-xl sm:text-2xl inline-flex items-center gap-4 rotate-[-1.2deg] w-full md:w-auto justify-center"
            >
              <Trophy className="w-6 h-6" />
              <span>Leaderboard</span>
            </Link>
          </div>

          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#212121]/30 border border-white/25 text-xs font-display font-bold uppercase tracking-wider">
            <Users className="w-4 h-4 text-[#FFD400]" />
            <span>Duo Co-op Multiplayer — Coming Soon</span>
          </div>
        </div>

        {/* SuperPlay Slanted Warm Cream Footer (.home-site-footer) */}
        <footer className="sp-footer-slant bg-[#F9F9ED] text-[#212121] pt-16 pb-10 px-5 sm:px-10">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-3">
              <span className="w-4 h-4 rounded-full bg-[#E61A66] border-2 border-[#212121]" />
              <span className="font-display text-2xl font-bold">MOON PAATI</span>
            </div>

            <nav className="flex flex-wrap items-center justify-center gap-6 font-display text-sm font-bold">
              <Link href="/play?mode=solo" className="hover:text-[#E61A66] transition-colors">
                Solo 3D
              </Link>
              <Link href="/arcade" className="hover:text-[#E61A66] transition-colors">
                Arcade
              </Link>
              <Link href="/leaderboard" className="hover:text-[#E61A66] transition-colors">
                Leaderboard
              </Link>
              <Link href="/help" className="hover:text-[#E61A66] transition-colors">
                Controls
              </Link>
              <Link href="/privacy" className="hover:text-[#E61A66] transition-colors">
                Privacy Policy
              </Link>
            </nav>

            <p className="text-xs font-semibold text-[#212121]/70 text-center md:text-right">
              All Rights Reserved to MOON PAATI • South Pole Lunar Base
            </p>
          </div>
        </footer>
      </section>
    </div>
  );
}
