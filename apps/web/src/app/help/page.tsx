import React from "react";
import { OrnateDivider } from "@/components/ui/OrnateDivider";
import { ButtonDnd } from "@/components/ui/ButtonDnd";

export default function HelpPage() {
  return (
    <main className="min-h-screen pt-28 pb-16 px-6 max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <p className="font-condensed uppercase tracking-[0.24em] text-xs text-[#DE8435]">
          Flight &amp; Kitchen Manual
        </p>
        <h1 className="font-display text-4xl font-bold text-[#F4EFE6] mt-1">Controls &amp; Help</h1>
        <OrnateDivider />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#111726] border border-[#BDD6E6]/20 p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-[#DE8435]">Desktop Controls</h2>
          <ul className="space-y-2 text-sm text-[#BDD6E6]">
            <li><strong className="text-[#F4EFE6]">W A S D / Arrow Keys:</strong> Move Astronaut</li>
            <li><strong className="text-[#F4EFE6]">Shift:</strong> Sprint across lunar terrain</li>
            <li><strong className="text-[#F4EFE6]">Space:</strong> Low-Gravity Lunar Jump</li>
            <li><strong className="text-[#F4EFE6]">E:</strong> Interact (Talk to Paati, Collect, Repair, Cook)</li>
            <li><strong className="text-[#F4EFE6]">Mouse Drag:</strong> Orbit Third-Person Camera</li>
            <li><strong className="text-[#F4EFE6]">Esc:</strong> Pause / Settings</li>
          </ul>
        </div>

        <div className="bg-[#111726] border border-[#BDD6E6]/20 p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-[#DE8435]">Mobile &amp; Duo Co-op</h2>
          <ul className="space-y-2 text-sm text-[#BDD6E6]">
            <li><strong className="text-[#F4EFE6]">On-Screen D-Pad:</strong> Touch movement pad in bottom-left</li>
            <li><strong className="text-[#F4EFE6]">Jump / Interact Buttons:</strong> Bottom-right touch actions</li>
            <li><strong className="text-[#F4EFE6]">Duo Co-op:</strong> Select Duo mode in Play, create a room to get an <code className="text-[#DE8435]">MP-XXXXXX</code> code, and share it with your teammate!</li>
          </ul>
        </div>
      </div>

      <div className="text-center pt-4">
        <ButtonDnd label="Enter 3D Settlement" href="/play" />
      </div>
    </main>
  );
}
