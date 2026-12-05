import React from "react";
import { Ev2HexButton } from "@/components/ui/Ev2Button";

export default function HelpPage() {
  return (
    <main className="min-h-screen pt-28 pb-16 px-6 bg-[#000015] text-white">
      <div className="max-w-4xl mx-auto space-y-10">
        <div className="text-center">
          <p className="font-orbitron uppercase tracking-[0.24em] text-xs font-bold text-[#D91F40]">
            Flight &amp; Kitchen Manual
          </p>
          <h1 className="section-title section-title--large text-white mt-2">
            Controls &amp; Help
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#151026] border border-white/10 rounded-3xl p-7 space-y-4">
            <h2 className="font-orbitron text-lg font-bold uppercase text-[#1DE29B]">
              Desktop Controls
            </h2>
            <ul className="space-y-2.5 text-sm text-white/75 font-roboto">
              <li><strong className="text-white">W A S D / Arrow Keys:</strong> Move Astronaut</li>
              <li><strong className="text-white">Shift:</strong> Sprint across lunar terrain</li>
              <li><strong className="text-white">Space:</strong> Low-Gravity Lunar Jump</li>
              <li><strong className="text-white">E:</strong> Interact (Talk to Paati, Collect, Irrigate, Cook)</li>
              <li><strong className="text-white">F / Click:</strong> Fire Stun Blaster at Aliens</li>
              <li><strong className="text-white">M:</strong> Toggle GTA Minimap Size</li>
              <li><strong className="text-white">Mouse Drag:</strong> Orbit Third-Person Camera</li>
            </ul>
          </div>

          <div className="bg-[#151026] border border-white/10 rounded-3xl p-7 space-y-4">
            <h2 className="font-orbitron text-lg font-bold uppercase text-[#FCD052]">
              Mobile &amp; Solo Adventure
            </h2>
            <ul className="space-y-2.5 text-sm text-white/75 font-roboto">
              <li><strong className="text-white">On-Screen D-Pad:</strong> Touch movement pad in bottom-left</li>
              <li><strong className="text-white">Stun / Pick Up / Jump:</strong> Bottom-right touch action buttons</li>
              <li><strong className="text-white">GTA Minimap:</strong> Tap to expand or zoom in/out on Greenhouse, Crater Zone, and Paati&apos;s Kitchen</li>
              <li><strong className="text-white">Duo Co-op:</strong> Currently marked <span className="text-[#8840E6] font-bold">Coming Soon</span> while Solo Adventure leads the expedition!</li>
            </ul>
          </div>
        </div>

        <div className="flex justify-center pt-4">
          <Ev2HexButton label="Play Now" href="/play?mode=solo" variant="red" size="lg" />
        </div>
      </div>
    </main>
  );
}
