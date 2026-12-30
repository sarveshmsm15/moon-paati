"use client";

import React from "react";
import { DAYLIGHT_PRESETS, WEATHER_PRESETS, type DaylightPhaseId, type WeatherId } from "@moon-paati/game-core";

interface MoonExpansionBatch41Props {
  weatherId?: WeatherId;
  rainWetness?: number;
  fogEnabled?: boolean;
  iblIntensity?: number;
  daylightPhaseId?: DaylightPhaseId;
}

/**
 * Phases 201–205 3D Atmospheric Weather, Wet-Puddle PBR Slab & Daylight Color Calibration Rig
 */
export function MoonExpansionBatch41_3D({
  weatherId = "clear",
  rainWetness = 0.25,
  fogEnabled = true,
  iblIntensity = 0.85,
  daylightPhaseId = "noon",
}: MoonExpansionBatch41Props) {
  const weather = WEATHER_PRESETS.find((w) => w.id === weatherId) ?? WEATHER_PRESETS[0];
  const daylight = DAYLIGHT_PRESETS.find((d) => d.id === daylightPhaseId) ?? DAYLIGHT_PRESETS[1];

  return (
    <group position={[36, 0, -64]} name="moon-expansion-batch41-atmosphere-rig">
      <hemisphereLight args={[daylight.sunHex, daylight.ambientHex, iblIntensity * 0.45]} />
      <mesh position={[0, 0.15, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.3, 4.4]} />
        <meshPhysicalMaterial
          color="#1E293B"
          metalness={0.35 + rainWetness * 0.4}
          roughness={Math.max(0.08, 0.7 - rainWetness * 0.58)}
          clearcoat={rainWetness}
          clearcoatRoughness={0.08}
        />
      </mesh>
      <mesh position={[0, 1.8, 0]} castShadow>
        <sphereGeometry args={[0.65, 16, 16]} />
        <meshStandardMaterial
          color={daylight.sunHex}
          emissive={daylight.sunHex}
          emissiveIntensity={daylight.sunIntensity * 0.6}
        />
      </mesh>
      {fogEnabled && (
        <mesh position={[0, 0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.6, 3.3, 24]} />
          <meshStandardMaterial
            color={weather.fogColorHex}
            emissive={weather.fogColorHex}
            emissiveIntensity={0.6}
            transparent
            opacity={0.55}
          />
        </mesh>
      )}
    </group>
  );
}
