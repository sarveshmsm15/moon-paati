"use client";

import React from "react";
import type { HostingEnvId } from "@moon-paati/game-core";

interface MoonExpansionBatch51Props {
  activeEnv?: HostingEnvId;
  bundleCacheGeneration?: number;
}

/**
 * Phases 251–255 3D Production CDN & Cloud Backup Telemetry Relay
 */
export function MoonExpansionBatch51_3D({
  activeEnv = "production",
  bundleCacheGeneration = 1,
}: MoonExpansionBatch51Props) {
  const envColor = activeEnv === "production" ? "#10B981" : activeEnv === "testing" ? "#38BDF8" : "#F59E0B";

  return (
    <group position={[-22, 0, -78]} name="moon-expansion-batch51-hosting-relay">
      <mesh position={[0, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.5, 0.75, 2.5, 12]} />
        <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.75, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.8 + Math.min(0.4, bundleCacheGeneration * 0.05), 0.08, 8, 22]} />
        <meshStandardMaterial color={envColor} emissive={envColor} emissiveIntensity={1.5} />
      </mesh>
    </group>
  );
}
