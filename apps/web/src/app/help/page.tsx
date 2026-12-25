import React from "react";
import { RechabiteFlipButton } from "@/components/ui/RechabiteFlipButton";

export default function HelpPage() {
  return (
    <main className="min-h-screen pt-36 pb-20 px-5 sm:px-8 bg-[#0f0f0f] text-white">
      <div className="max-w-4xl mx-auto space-y-10">
        <div className="text-center space-y-3">
          <span className="inline-block px-3 py-1 rounded-[3px] bg-[#ffe71c] text-black border border-black rc-technical text-[11px]">
            // Flight &amp; Kitchen Manual
          </span>
          <h1 className="rc-h1 text-5xl sm:text-7xl text-white">
            Controls &amp; Help
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-[#7ec3f7] text-black border-2 border-black rounded-[6px] p-7 space-y-4">
            <h2 className="rc-h2 text-3xl sm:text-4xl text-black">
              Desktop Controls
            </h2>
            <ul className="space-y-2.5 text-sm font-semibold text-black/85">
              <li><strong>W A S D / Arrow Keys:</strong> Float &amp; steer across the Moon</li>
              <li><strong>Shift:</strong> Sprint / Boost thrusters</li>
              <li><strong>Space:</strong> Low-Gravity Lunar Jump</li>
              <li><strong>E:</strong> Interact (Talk to Paati, Collect, Irrigate, Cook, Vehicles)</li>
              <li><strong>F / Click:</strong> Fire Hand-Locked Stun Blaster</li>
              <li><strong>M:</strong> Toggle GTA Minimap Size</li>
              <li><strong>Q:</strong> Toggle Ingredient Pantry Box</li>
              <li><strong>Mouse Drag / Wheel:</strong> Orbit Camera &amp; Zoom</li>
            </ul>
          </div>

          <div className="bg-[#ffe71c] text-black border-2 border-black rounded-[6px] p-7 space-y-4">
            <h2 className="rc-h2 text-3xl sm:text-4xl text-black">
              Mobile &amp; Tablet
            </h2>
            <ul className="space-y-2.5 text-sm font-semibold text-black/85">
              <li><strong>Landscape Mode:</strong> Automatic widescreen rotation prompt on phones</li>
              <li><strong>Single-Circle Joystick:</strong> Smooth 360° directional floating pad</li>
              <li><strong>Action Buttons:</strong> Dedicated Fire, Collect, Jump, Sprint &amp; Heal controls</li>
              <li><strong>Settings Gear:</strong> Customize joystick side (Left/Right) &amp; button size</li>
              <li><strong>Duo Co-op:</strong> Currently <span className="font-bold underline">Coming Soon</span> while Solo Adventure leads!</li>
            </ul>
          </div>
        </div>

        <div className="flex justify-center pt-4">
          <RechabiteFlipButton
            label="Play Solo Now"
            href="/play?mode=solo"
            frontBg="#ff5598"
            hoverBg="#ffe71c"
            size="lg"
            className="min-w-[240px]"
          />
        </div>
      </div>
    </main>
  );
}
