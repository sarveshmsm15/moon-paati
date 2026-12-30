"use client";

import React from "react";

interface MoonExpansionBatch30Props {
  paintHex?: string;
  underglowHex?: string;
}

/**
 * Phases 146–150 3D Customizer Garage Bay & Lunar Rover Slalom Checkpoints
 */
export function MoonExpansionBatch30_3D({
  paintHex = "#F59E0B",
  underglowHex = "#38BDF8",
}: MoonExpansionBatch30Props) {
  return (
    <group name="moon-expansion-batch30">
      {/* Customizer Garage Bay */}
      <group position={[26, 0, -48]} name="customizer-garage-bay">
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <cylinderGeometry args={[3.4, 3.8, 0.4, 24]} />
          <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.9, 0]} castShadow>
          <boxGeometry args={[1.8, 0.7, 3.4]} />
          <meshPhysicalMaterial
            color={paintHex}
            metalness={0.8}
            roughness={0.18}
            clearcoat={1}
            clearcoatRoughness={0.06}
          />
        </mesh>
        <mesh position={[0, 0.44, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.1, 2.35, 24]} />
          <meshStandardMaterial color={underglowHex} emissive={underglowHex} emissiveIntensity={1.8} />
        </mesh>
      </group>

      {/* Lunar Rover Slalom Checkpoints */}
      {[
        [48, 0, -48],
        [54, 0, -42],
      ].map(([cx, cy, cz], idx) => (
        <mesh key={idx} position={[cx, cy + 2.0, cz]} rotation={[0, Math.PI / 4, 0]}>
          <torusGeometry args={[1.8, 0.12, 10, 24]} />
          <meshStandardMaterial color="#FACC15" emissive="#F59E0B" emissiveIntensity={1.5} />
        </mesh>
      ))}
    </group>
  );
}
