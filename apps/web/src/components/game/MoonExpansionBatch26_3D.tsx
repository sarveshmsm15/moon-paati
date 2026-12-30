"use client";

import React from "react";
import { GROUND_VEHICLE_FLEET } from "@moon-paati/game-core";

interface MoonExpansionBatch26Props {
  activeVehicleId?: string;
}

/**
 * Phases 126–130 3D PBR Vehicles & Transit Showcase Bay:
 * - Wildarion Apex GT Sports Car (clearcoat MeshPhysicalMaterial)
 * - Volt-Streak Electric Motorcycle
 * - Transit Beacon Pylon
 */
export function MoonExpansionBatch26_3D({ activeVehicleId = "veh_sedan" }: MoonExpansionBatch26Props) {
  const activeSpec =
    GROUND_VEHICLE_FLEET.find((v) => v.id === activeVehicleId) ?? GROUND_VEHICLE_FLEET[0];

  return (
    <group position={[34, 0, -16]} name="moon-vehicles-transit-bay">
      {/* Showcase Pad */}
      <mesh position={[0, 0.15, 0]} receiveShadow>
        <cylinderGeometry args={[4.2, 4.5, 0.3, 24]} />
        <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.45} />
      </mesh>

      {/* PBR Clearcoat Vehicle Chassis */}
      <group position={[0, 0.55, 0]}>
        <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.8, 0.55, 3.8]} />
          <meshPhysicalMaterial
            color={activeSpec.colorHex}
            metalness={0.75}
            roughness={0.18}
            clearcoat={1}
            clearcoatRoughness={0.08}
          />
        </mesh>
        {/* Tinted Cockpit Canopy */}
        <mesh position={[0, 0.72, -0.15]} castShadow>
          <boxGeometry args={[1.35, 0.42, 1.85]} />
          <meshPhysicalMaterial
            color="#0F172A"
            roughness={0.08}
            clearcoat={1}
            transmission={0.35}
          />
        </mesh>
        {/* LED Headlight Bar */}
        <mesh position={[0, 0.38, 1.92]}>
          <boxGeometry args={[1.5, 0.1, 0.06]} />
          <meshStandardMaterial color="#FEF08A" emissive="#FEF08A" emissiveIntensity={2.0} />
        </mesh>
        {/* 4 Alloy Wheels */}
        {[
          [-0.95, 0.05, 1.2],
          [0.95, 0.05, 1.2],
          [-0.95, 0.05, -1.2],
          [0.95, 0.05, -1.2],
        ].map(([wx, wy, wz], idx) => (
          <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.38, 0.38, 0.28, 16]} />
            <meshStandardMaterial color="#0F172A" metalness={0.5} roughness={0.65} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
