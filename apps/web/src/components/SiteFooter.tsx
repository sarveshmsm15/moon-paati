"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith("/play") || pathname?.startsWith("/campaign") || pathname?.startsWith("/orbit") || pathname?.startsWith("/earth")) return null;

  return (
    <footer className="relative bg-black text-white pt-16 pb-10 px-5 sm:px-8 border-t border-white/10">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr] gap-10 pb-12">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#3b82f6] to-[#7425b0] flex items-center justify-center border border-white/25">
                <span className="text-xs font-extrabold italic">MP</span>
              </span>
              <span className="font-extrabold italic uppercase text-xl tracking-tight">
                MOON PAATI
              </span>
            </div>
            <p className="text-sm text-[#bfbccd] max-w-sm leading-relaxed mb-5">
              A 2400m × 2400m futuristic lunar adventure uniting South Indian cooking,
              30+ explorable cities, 197 optimized 3D models, companions, vehicles, and
              arcade party mini-games right in your browser.
            </p>
            <p className="text-xs text-white/55">
              Built &amp; published by{" "}
              <a
                href="https://wildariontechnologies.win/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white underline hover:text-[#e7b4f6]"
              >
                Wildarion Technologies
              </a>{" "}
              • © 2026 All rights reserved.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Explore</h3>
            <ul className="space-y-2.5 text-sm text-white/60">
              <li><Link href="/campaign" className="hover:text-white transition-colors">Earth Campaign (Start)</Link></li>
              <li><Link href="/play?mode=solo" className="hover:text-white transition-colors">Moon Free Roam</Link></li>
              <li><Link href="/#worlds" className="hover:text-white transition-colors">30+ Lunar Cities</Link></li>
              <li><Link href="/arcade" className="hover:text-white transition-colors">Mini-Game Arcade</Link></li>
              <li><Link href="/leaderboard" className="hover:text-white transition-colors">Leaderboard</Link></li>
              <li><Link href="/help" className="hover:text-white transition-colors">Controls &amp; Help</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Legal &amp; Consent</h3>
            <ul className="space-y-2.5 text-sm text-white/60">
              <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link></li>
              <li><Link href="/cookies" className="hover:text-white transition-colors">Cookie Policy</Link></li>
              <li><Link href="/refund" className="hover:text-white transition-colors">Refund Policy</Link></li>
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event("mp-reset-cookie-consent"))}
                  className="px-4 py-2 rounded-full border border-white/40 text-xs font-medium text-white hover:bg-white/10 hover:border-white transition-colors cursor-pointer"
                >
                  Clear Cookie Consent
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/45">
          <span>MOON PAATI • South Pole Sector 7</span>
          <span>197 Optimized GLB Assets • Desktop &amp; Mobile WebGL</span>
        </div>
      </div>
    </footer>
  );
}
