"use client";

import React from "react";
import { Html } from "@react-three/drei";

export function SettlementCrewNpcs() {
  return (
    <group>
      {/* Sous-Chef Uncle (Image 8) in Paati's Kitchen */}
      <group position={[-2.2, 0, -6.2]}>
        <Html position={[0, 2.25, 0]} center distanceFactor={15}>
          <div className="px-2 py-0.5 bg-[#111726]/85 border border-[#F59E0B]/60 text-[10px] font-condensed uppercase text-[#F4EFE6] whitespace-nowrap">
            Sous-Chef Mani
          </div>
        </Html>
        <mesh position={[0, 0.85, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.32, 0.95, 16]} />
          <meshStandardMaterial color="#78350F" roughness={0.65} />
        </mesh>
        <mesh position={[0, 1.5, 0]} castShadow>
          <sphereGeometry args={[0.22, 16, 16]} />
          <meshStandardMaterial color="#C68642" />
        </mesh>
        {/* Chef Hat */}
        <mesh position={[0, 1.82, 0]}>
          <cylinderGeometry args={[0.24, 0.18, 0.3, 16]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
      </group>

      {/* Botanist (Image 7) in Lunar Greenhouse */}
      <group position={[16.2, 0, -3.5]}>
        <Html position={[0, 2.25, 0]} center distanceFactor={15}>
          <div className="px-2 py-0.5 bg-[#111726]/85 border border-[#4ADE80]/60 text-[10px] font-condensed uppercase text-[#4ADE80] whitespace-nowrap">
            Botanist Kavya
          </div>
        </Html>
        <mesh position={[0, 0.85, 0]} castShadow>
          <capsuleGeometry args={[0.22, 0.7, 8, 12]} />
          <meshStandardMaterial color="#4D7C0F" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.5, 0]} castShadow>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial color="#C68642" />
        </mesh>
        {/* Potted Plant in hand */}
        <mesh position={[0.3, 1.1, 0.2]}>
          <cylinderGeometry args={[0.08, 0.06, 0.12, 10]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
        <mesh position={[0.3, 1.24, 0.2]}>
          <sphereGeometry args={[0.1, 10, 10]} />
          <meshStandardMaterial color="#4ADE80" emissive="#22C55E" emissiveIntensity={0.4} />
        </mesh>
      </group>

      {/* Commander (Image 12) & Dr. Scientist (Image 13) & Helper Robot (Image 14) at Supply Station */}
      <group position={[-16.2, 0, -3.5]}>
        <Html position={[0, 2.25, 0]} center distanceFactor={15}>
          <div className="px-2 py-0.5 bg-[#111726]/85 border border-[#38BDF8]/60 text-[10px] font-condensed uppercase text-[#38BDF8] whitespace-nowrap">
            Commander Vikram
          </div>
        </Html>
        <mesh position={[0, 0.88, 0]} castShadow>
          <capsuleGeometry args={[0.24, 0.75, 8, 12]} />
          <meshStandardMaterial color="#1E3A8A" roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.52, 0]} castShadow>
          <sphereGeometry args={[0.21, 16, 16]} />
          <meshStandardMaterial color="#B4763E" />
        </mesh>
      </group>

      <group position={[-19.2, 0, -2.0]}>
        <Html position={[0, 2.15, 0]} center distanceFactor={15}>
          <div className="px-2 py-0.5 bg-[#111726]/85 border border-[#F4EFE6]/50 text-[10px] font-condensed uppercase text-[#F4EFE6] whitespace-nowrap">
            Dr. Meera &amp; Unit-7
          </div>
        </Html>
        {/* Dr. Meera */}
        <mesh position={[0, 0.85, 0]} castShadow>
          <capsuleGeometry args={[0.21, 0.68, 8, 12]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.48, 0]}>
          <sphereGeometry args={[0.19, 16, 16]} />
          <meshStandardMaterial color="#C68642" />
        </mesh>
        {/* Humanoid Helper Robot (Image 14) */}
        <group position={[1.1, 0, 0.3]}>
          <mesh position={[0, 0.8, 0]} castShadow>
            <boxGeometry args={[0.42, 0.6, 0.28]} />
            <meshStandardMaterial color="#F8FAFC" metalness={0.35} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.32, 0]} castShadow>
            <boxGeometry args={[0.38, 0.3, 0.26]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.6} />
          </mesh>
          <mesh position={[0, 1.32, 0.14]}>
            <boxGeometry args={[0.28, 0.18, 0.02]} />
            <meshStandardMaterial color="#0F172A" emissive="#38BDF8" emissiveIntensity={1.1} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
