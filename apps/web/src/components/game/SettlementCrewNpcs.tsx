"use client";

import React, { Suspense } from "react";
import { Html } from "@react-three/drei";
import { GlbModel } from "./GlbModel";

function SettlementCrewNpcsInner() {
  return (
    <group>
      {/* Sous-Chef Mani in Paati's Kitchen (3D Blender GLB) */}
      <group position={[-2.5, 0, -6.2]} rotation={[0, 0.4, 0]}>
        <Html position={[0, 2.25, 0]} center zIndexRange={[10, 0]}>
          <div className="px-1.5 py-0.5 bg-[#000015]/85 border border-[#F59E0B]/70 rounded text-[9px] font-orbitron uppercase text-[#FCD052] whitespace-nowrap pointer-events-none">
            MANI • CHEF
          </div>
        </Html>
        <Suspense fallback={null}>
          <GlbModel file="chef.glb" />
        </Suspense>
      </group>

      {/* Botanist Kavya in Lunar Greenhouse (3D Blender GLB) */}
      <group position={[15.5, 0, -2.8]} rotation={[0, -0.5, 0]}>
        <Html position={[0, 2.25, 0]} center zIndexRange={[10, 0]}>
          <div className="px-1.5 py-0.5 bg-[#000015]/85 border border-[#1DE29B]/70 rounded text-[9px] font-orbitron uppercase text-[#1DE29B] whitespace-nowrap pointer-events-none">
            KAVYA • BOTANIST
          </div>
        </Html>
        <Suspense fallback={null}>
          <GlbModel file="botanist.glb" />
        </Suspense>
      </group>

      {/* Commander Vikram at Supply Station (3D Blender GLB) */}
      <group position={[-15.2, 0, -2.4]} rotation={[0, -0.45, 0]}>
        <Html position={[0, 2.25, 0]} center zIndexRange={[10, 0]}>
          <div className="px-1.5 py-0.5 bg-[#000015]/85 border border-[#38BDF8]/70 rounded text-[9px] font-orbitron uppercase text-[#38BDF8] whitespace-nowrap pointer-events-none">
            COMMANDER VIKRAM
          </div>
        </Html>
        <Suspense fallback={null}>
          <GlbModel file="commander.glb" />
        </Suspense>
      </group>

      {/* Dr. Meera at Research Deck (3D Blender GLB) */}
      <group position={[-20.4, 0, -2.0]} rotation={[0, 0.55, 0]}>
        <Html position={[0, 2.2, 0]} center zIndexRange={[10, 0]}>
          <div className="px-1.5 py-0.5 bg-[#000015]/85 border border-white/60 rounded text-[9px] font-orbitron uppercase text-white whitespace-nowrap pointer-events-none">
            DR. MEERA
          </div>
        </Html>
        <Suspense fallback={null}>
          <GlbModel file="scientist.glb" />
        </Suspense>
      </group>
    </group>
  );
}

export const SettlementCrewNpcs = React.memo(SettlementCrewNpcsInner);
