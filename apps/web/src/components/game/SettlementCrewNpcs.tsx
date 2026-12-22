"use client";

import React, { Suspense } from "react";
import { Html } from "@react-three/drei";
import { GlbModel } from "./GlbModel";

export function SettlementCrewNpcs() {
  return (
    <group>
      {/* Sous-Chef Mani in Paati's Kitchen */}
      <group position={[-2.5, 0, -6.2]} rotation={[0, 0.4, 0]}>
        <Html position={[0, 2.25, 0]} center distanceFactor={10}>
          <div className="px-1.5 py-0.5 bg-[#000015]/80 border border-[#F59E0B]/60 rounded text-[9px] font-orbitron uppercase text-[#FCD052] whitespace-nowrap pointer-events-none">
            Mani
          </div>
        </Html>
        <Suspense fallback={null}>
          <GlbModel file="chef.glb" />
        </Suspense>
      </group>

      {/* Botanist Kavya in Lunar Greenhouse */}
      <group position={[15.5, 0, -2.8]} rotation={[0, -0.5, 0]}>
        <Html position={[0, 2.25, 0]} center distanceFactor={10}>
          <div className="px-1.5 py-0.5 bg-[#000015]/80 border border-[#1DE29B]/60 rounded text-[9px] font-orbitron uppercase text-[#1DE29B] whitespace-nowrap pointer-events-none">
            Kavya
          </div>
        </Html>
        <Suspense fallback={null}>
          <GlbModel file="botanist.glb" />
        </Suspense>
      </group>

      {/* Commander Vikram at Supply Station */}
      <group position={[-15.2, 0, -2.4]} rotation={[0, -0.45, 0]}>
        <Html position={[0, 2.25, 0]} center distanceFactor={10}>
          <div className="px-1.5 py-0.5 bg-[#000015]/80 border border-[#38BDF8]/60 rounded text-[9px] font-orbitron uppercase text-[#38BDF8] whitespace-nowrap pointer-events-none">
            Vikram
          </div>
        </Html>
        <Suspense fallback={null}>
          <GlbModel file="commander.glb" />
        </Suspense>
      </group>

      {/* Dr. Meera & Helper Robot Unit-7 (spaced cleanly on west deck) */}
      <group position={[-20.6, 0, -2.0]} rotation={[0, 0.55, 0]}>
        <Html position={[0, 2.2, 0]} center distanceFactor={10}>
          <div className="px-1.5 py-0.5 bg-[#000015]/80 border border-white/40 rounded text-[9px] font-orbitron uppercase text-white whitespace-nowrap pointer-events-none">
            Dr. Meera
          </div>
        </Html>
        <Suspense fallback={null}>
          <GlbModel file="scientist.glb" />
        </Suspense>
      </group>

      <group position={[-19.2, 0, -0.6]} rotation={[0, 0.35, 0]}>
        <Html position={[0, 1.75, 0]} center distanceFactor={10}>
          <div className="px-1.5 py-0.5 bg-[#000015]/80 border border-[#1DE29B]/50 rounded text-[9px] font-orbitron uppercase text-[#1DE29B] whitespace-nowrap pointer-events-none">
            Unit-7
          </div>
        </Html>
        <Suspense fallback={null}>
          <GlbModel file="helper_robot.glb" />
        </Suspense>
      </group>
    </group>
  );
}
