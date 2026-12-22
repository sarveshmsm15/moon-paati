import React from "react";
import Link from "next/link";

export default function HelpPage() {
  return (
    <main className="min-h-screen pt-28 pb-16 px-6 bg-[#AA33FF] text-[#FFFFF5]">
      <div className="max-w-4xl mx-auto space-y-10">
        <div className="text-center space-y-2">
          <span className="inline-block px-4 py-1 rounded-full bg-[#FFD400] text-[#212121] border-2 border-[#212121] font-display text-xs font-bold uppercase">
            Flight &amp; Kitchen Manual
          </span>
          <h1 className="sp-headline text-4xl sm:text-6xl text-[#FFFFF5] drop-shadow-[0_4px_0_#212121]">
            Controls &amp; Help
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#F9F9ED] text-[#212121] border-4 border-[#212121] rounded-3xl p-7 space-y-4 shadow-[0_8px_0_0_#212121]">
            <h2 className="font-display text-2xl font-bold text-[#E61A66]">
              Desktop Controls
            </h2>
            <ul className="space-y-2.5 text-sm font-semibold text-[#212121]/85">
              <li><strong>W A S D / Arrow Keys:</strong> Move Astronaut</li>
              <li><strong>Shift:</strong> Sprint across lunar terrain</li>
              <li><strong>Space:</strong> Low-Gravity Lunar Jump</li>
              <li><strong>E:</strong> Interact (Talk to Paati, Collect, Irrigate, Cook)</li>
              <li><strong>F / Click:</strong> Fire Stun Blaster at Aliens</li>
              <li><strong>M:</strong> Toggle GTA Minimap Size</li>
              <li><strong>Mouse Drag:</strong> Orbit Third-Person Camera</li>
            </ul>
          </div>

          <div className="bg-[#FFD400] text-[#212121] border-4 border-[#212121] rounded-3xl p-7 space-y-4 shadow-[0_8px_0_0_#EB8D00]">
            <h2 className="font-display text-2xl font-bold text-[#212121]">
              Mobile &amp; Solo Adventure
            </h2>
            <ul className="space-y-2.5 text-sm font-semibold text-[#212121]/85">
              <li><strong>On-Screen D-Pad:</strong> Touch movement pad in bottom-left</li>
              <li><strong>Stun / Pick Up / Jump:</strong> Bottom-right touch action buttons</li>
              <li><strong>GTA Minimap:</strong> Tap to expand or zoom in/out on Greenhouse, Crater Zone, and Paati&apos;s Kitchen</li>
              <li><strong>Duo Co-op:</strong> Currently marked <span className="text-[#E61A66] font-bold">Coming Soon</span> while Solo Adventure leads the expedition!</li>
            </ul>
          </div>
        </div>

        <div className="flex justify-center pt-4">
          <Link href="/play?mode=solo" className="sp-btn-yellow sp-shine px-8 py-4 text-lg uppercase">
            Play Now
          </Link>
        </div>
      </div>
    </main>
  );
}
