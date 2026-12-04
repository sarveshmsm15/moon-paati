"use client";

import React, { Suspense } from "react";
import { Html } from "@react-three/drei";
import { GlbModel } from "./GlbModel";

export function SettlementCrewNpcs() {
  return (
    <group>
      {/* Sous-Chef Mani in Paati's Kitchen */}
      <group position={[-2.2, 0, -6.2]}>
        <Html position={[0, 2.25, 0]} center distanceFactor={15}>
          <div className="px-2 py-0.5 bg-[#111726]/85 border border-[#F59E0B]/60 text-[10px] font-condensed uppercase text-[#F4EFE6] whitespace-nowrap">
            Sous-Chef Mani
          </div>
        </Html>
        <Suspense fallback={null}>
          <GlbModel file="chef.glb" />
        </Suspense>
      </group>

      {/* Botanist Kavya in Lunar Greenhouse */}
      <group position={[16.2, 0, -3.5]}>
        <Html position={[0, 2.25, 0]} center distanceFactor={15}>
          <div className="px-2 py-0.5 bg-[#111726]/85 border border-[#4ADE80]/60 text-[10px] font-condensed uppercase text-[#4ADE80] whitespace-nowrap">
            Botanist Kavya
          </div>
        </Html>
        <Suspense fallback={null}>
          <GlbModel file="botanist.glb" />
        </Suspense>
      </group>

      {/* Commander Vikram at Supply Station */}
      <group position={[-16.2, 0, -3.5]}>
        <Html position={[0, 2.25, 0]} center distanceFactor={15}>
          <div className="px-2 py-0.5 bg-[#111726]/85 border border-[#38BDF8]/60 text-[10px] font-condensed uppercase text-[#38BDF8] whitespace-nowrap">
            Commander Vikram
          </div>
        </Html>
        <Suspense fallback={null}>
          <GlbModel file="commander.glb" />
        </Suspense>
      </group>

      {/* Dr. Meera & Helper Robot Unit-7 */}
      <group position={[-19.2, 0, -2.0]}>
        <Html position={[0, 2.15, 0]} center distanceFactor={15}>
          <div className="px-2 py-0.5 bg-[#111726]/85 border border-[#F4EFE6]/50 text-[10px] font-condensed uppercase text-[#F4EFE6] whitespace-nowrap">
            Dr. Meera &amp; Unit-7
          </div>
        </Html>
        <mesh position={[0, 0.85, 0]} castShadow>
          <capsuleGeometry args={[0.21, 0.68, 8, 12]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.48, 0]}>
          <sphereGeometry args={[0.19, 16, 16]} />
          <meshStandardMaterial color="#C68642" />
        </mesh>
        <group position={[1.1, 0, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="helper_robot.glb" />
          </Suspense>
        </group>
      </group>
    </group>
  );
}
