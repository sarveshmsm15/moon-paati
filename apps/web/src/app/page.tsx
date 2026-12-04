"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ButtonDnd } from "@/components/ui/ButtonDnd";

const SpaceBackdropCanvas = dynamic(
  () => import("@/components/SpaceBackdropCanvas").then((m) => m.SpaceBackdropCanvas),
  { ssr: false }
);
import { CornerDecoration } from "@/components/ui/CornerDecoration";
import { HeroScrollIndicator } from "@/components/ui/HeroScrollIndicator";
import { OrnateDivider } from "@/components/ui/OrnateDivider";
import { ChevronLeft, ChevronRight, Sparkles, Users, Gamepad2, Utensils } from "lucide-react";

const HERO_SLIDES = [
  {
    subtitle: "Lunar Settlement • Sector 7",
    title: "MOON PAATI",
    copy: "Humanity built a research base on the Moon. Paati built a traditional kitchen inside it. Suit up, forage cosmic spices, and cook before zero-gravity chaos takes over.",
    ctaLabel: "Play Now",
    ctaHref: "/play",
    panelTag: "LIVE 3D SETTLEMENT",
    panelQuote: "“Dei astronaut, Moon-ku vandha velaiya paaru da!”",
  },
  {
    subtitle: "Two-Player Cooperative Mode",
    title: "DUO CO-OP",
    copy: "Generate a secure MP-XXXXXX room code, team up with a friend, repair the Oxygen Console together, and race the timer in Paati's Kitchen.",
    ctaLabel: "Launch Duo Co-op",
    ctaHref: "/play?mode=duo",
    panelTag: "AUTHORITATIVE SYNC",
    panelQuote: "“Rendu perum serndhu vandheenga, aana oruthanum onion kandupidikkala!”",
  },
  {
    subtitle: "Hydroponic Greenhouse & Crater",
    title: "FORAGE & COOK",
    copy: "Grow Starlight Rice and Moon Curry Leaves under glass domes, brave low-gravity craters for Crater Onions, and master Lunar Masala Dosa.",
    ctaLabel: "Customize Astronaut",
    ctaHref: "/profile",
    panelTag: "PERSISTENT PROGRESSION",
    panelQuote: "“Paati sonna recipe-ku Google review thevai illa!”",
  },
  {
    subtitle: "Original Challenges",
    title: "MINI-GAME ARCADE",
    copy: "Test your reflexes in Ingredient Crush and Spice Sorting. Every high score awards server-validated XP and Lunar Coins.",
    ctaLabel: "Open Arcade",
    ctaHref: "/arcade",
    panelTag: "PLAYABLE NOW",
    panelQuote: "“Ingredient edukkura speed paatha, nee rocket vida fast!”",
  },
];

export default function HomePage() {
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(id);
  }, []);

  const active = HERO_SLIDES[slideIdx];

  return (
    <div className="relative min-h-screen">
      <SpaceBackdropCanvas />

      <main className="relative z-10">
        {/* HERO SECTION */}
        <section className="min-h-screen flex flex-col justify-between pt-28 pb-10 px-6 max-w-7xl mx-auto">
          <div className="my-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="font-condensed uppercase tracking-[0.26em] text-sm text-[#DE8435]">
                {active.subtitle}
              </p>
              <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-[0.06em] text-[#F4EFE6] drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)]">
                {active.title}
              </h1>
              <p className="text-[#BDD6E6]/90 text-base sm:text-lg leading-relaxed max-w-xl">
                {active.copy}
              </p>
              <div className="pt-3 flex flex-wrap items-center gap-4">
                <ButtonDnd label={active.ctaLabel} href={active.ctaHref} />
                <Link
                  href="/register"
                  className="font-condensed uppercase tracking-[0.18em] text-xs text-[#BDD6E6] hover:text-[#DE8435] underline underline-offset-4 px-3 py-2"
                >
                  Create Free Account
                </Link>
              </div>
            </div>

            {/* Ornate Video/Preview Panel with Color-Dodge Corner Filigree */}
            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-lg bg-[#111726]/85 border border-[#BDD6E6]/25 p-8 backdrop-blur-sm shadow-2xl">
                <CornerDecoration position="top-right" color="#DE8435" />
                <CornerDecoration position="top-left" color="#DE8435" />
                <div className="flex items-center justify-between mb-4">
                  <span className="font-condensed uppercase tracking-[0.22em] text-xs text-[#DE8435]">
                    {active.panelTag}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[#E40712] animate-pulse" />
                </div>
                <p className="font-display text-xl sm:text-2xl text-[#F4EFE6] leading-snug mb-6">
                  {active.panelQuote}
                </p>
                <OrnateDivider />
                <div className="mt-5 grid grid-cols-3 gap-3 text-center font-condensed uppercase tracking-[0.14em] text-xs text-[#BDD6E6]/80">
                  <div className="border border-[#BDD6E6]/15 py-2 px-1 bg-[#070B14]/60">
                    3D R3F World
                  </div>
                  <div className="border border-[#BDD6E6]/15 py-2 px-1 bg-[#070B14]/60">
                    MP-XXXXXX Co-op
                  </div>
                  <div className="border border-[#BDD6E6]/15 py-2 px-1 bg-[#070B14]/60">
                    Thunglish AI
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Swiper-style controls + Scroll Indicator */}
          <div className="flex items-end justify-between pt-8">
            <div className="flex items-center gap-4">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => setSlideIdx((slideIdx - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                className="p-2 border border-[#BDD6E6]/30 hover:border-[#DE8435] text-[#BDD6E6] hover:text-[#DE8435] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2">
                {HERO_SLIDES.map((s, i) => (
                  <button
                    key={s.title}
                    type="button"
                    aria-label={`Go to slide ${i + 1}`}
                    onClick={() => setSlideIdx(i)}
                    className={`h-1.5 transition-all ${
                      i === slideIdx ? "w-8 bg-[#DE8435]" : "w-3 bg-[#BDD6E6]/35 hover:bg-[#BDD6E6]/60"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => setSlideIdx((slideIdx + 1) % HERO_SLIDES.length)}
                className="p-2 border border-[#BDD6E6]/30 hover:border-[#DE8435] text-[#BDD6E6] hover:text-[#DE8435] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="hidden sm:block">
              <HeroScrollIndicator />
            </div>
          </div>
        </section>

        {/* DISCOVER SECTION */}
        <section id="discover" className="py-24 px-6 max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <span className="font-condensed uppercase tracking-[0.28em] text-xs text-[#DE8435]">
              The Lunar Settlement
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#F4EFE6] mt-2">
              DISCOVER MOON PAATI
            </h2>
            <OrnateDivider />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Utensils,
                title: "Paati's Kitchen",
                desc: "Cook Lunar Masala Dosa, Astronaut Rasam, and Zero-G Filter Coffee with animated feedback.",
              },
              {
                icon: Sparkles,
                title: "Greenhouse & Crater",
                desc: "Forage Starlight Rice, Moon Curry Leaves, and Crater Onions across low-gravity zones.",
              },
              {
                icon: Users,
                title: "Duo Co-op Rooms",
                desc: "Share an MP-XXXXXX code, repair the Oxygen Console together, and beat the mission timer.",
              },
              {
                icon: Gamepad2,
                title: "Arcade Challenges",
                desc: "Play Ingredient Crush & Spice Sorting to earn server-validated XP and Lunar Coins.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="relative bg-[#111726]/85 border border-[#BDD6E6]/20 p-6 hover:border-[#DE8435]/60 transition-colors"
              >
                <card.icon className="w-7 h-7 text-[#DE8435] mb-4" />
                <h3 className="font-display text-lg font-bold text-[#F4EFE6] mb-2">{card.title}</h3>
                <p className="text-sm text-[#BDD6E6]/80 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="border-t border-[#BDD6E6]/15 bg-[#070B14]/90 py-10 px-6">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#BDD6E6]/65 font-condensed uppercase tracking-[0.16em]">
            <span>MOON PAATI • Browser 3D Multiplayer Game</span>
            <div className="flex items-center gap-6">
              <Link href="/help" className="hover:text-[#DE8435]">Controls</Link>
              <Link href="/leaderboard" className="hover:text-[#DE8435]">Leaderboard</Link>
              <Link href="/privacy" className="hover:text-[#DE8435]">Privacy &amp; Terms</Link>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
