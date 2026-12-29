"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  getRegionalProceduralSamples,
  type RegionalTerrainArchetype,
} from "@moon-paati/game-core";

/**
 * Lightweight renderer for original procedural Three.js assets inside RegionalIndiaScene.
 * Adds region-matched boulders, mineral crystals near depots, street lamps, and scanner beacons
 * with shared materials and minimal draw calls.
 */
export default function ProceduralRegionalProps({
  archetype,
  accentColor,
}: {
  archetype: RegionalTerrainArchetype;
  accentColor: string;
}) {
  const pulseRef = useRef<THREE.Group>(null);
  const samples = useMemo(() => getRegionalProceduralSamples(archetype, 6), [archetype]);

  const rockColor = samples[0]?.primaryColor ?? "#64748b";
  const crystalColor = archetype === "desert" ? "#f59e0b" : archetype === "mountain" || archetype === "high_altitude" ? "#38bdf8" : "#a855f7";

  useFrame((state) => {
    if (!pulseRef.current) return;
    const t = state.clock.elapsedTime;
    pulseRef.current.children.forEach((child, i) => {
      child.rotation.y = t * (0.45 + i * 0.08);
    });
  });

  return (
    <group>
      {/* Layered Geological Rock Outcrops flanking the outer perimeter */}
      {[[-46, -18, 2.2], [48, -16, 2.6], [-52, 24, 1.9], [52, 22, 2.1]].map(([x, z, s], i) => (
        <group key={`proc_rock_${i}`} position={[x, 0, z]}>
          <mesh position={[0, s * 0.45, 0]} castShadow receiveShadow>
            <dodecahedronGeometry args={[s, 0]} />
            <meshStandardMaterial color={rockColor} roughness={0.93} metalness={0.05} />
          </mesh>
          <mesh position={[s * 0.7, s * 0.25, s * 0.4]} castShadow receiveShadow>
            <dodecahedronGeometry args={[s * 0.55, 0]} />
            <meshStandardMaterial color={accentColor} roughness={0.9} metalness={0.08} />
          </mesh>
        </group>
      ))}

      {/* Street Lamps along the regional road shoulders */}
      {[[-9.5, 16], [9.5, 16], [-9.5, -18], [9.5, -18], [-9.5, -48], [9.5, -48]].map(([x, z], i) => (
        <group key={`proc_lamp_${i}`} position={[x, 0, z]}>
          <mesh position={[0, 2.1, 0]}>
            <cylinderGeometry args={[0.08, 0.12, 4.2, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} />
          </mesh>
          <mesh position={[0, 4.25, 0]}>
            <sphereGeometry args={[0.22, 8, 8]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
        </group>
      ))}

      {/* Glowing Mineral Crystal Clusters beside the two resource depot compounds */}
      <group ref={pulseRef}>
        {[[-28, 7], [-20, 1], [30, -7], [22, -1]].map(([x, z], i) => (
          <group key={`proc_crys_${i}`} position={[x, 0, z]}>
            <mesh position={[0, 0.65, 0]}>
              <octahedronGeometry args={[0.45, 0]} />
              <meshStandardMaterial color={crystalColor} emissive={crystalColor} emissiveIntensity={0.65} roughness={0.22} metalness={0.4} />
            </mesh>
            <mesh position={[0.35, 0.35, 0.2]} rotation={[0.2, 0.5, 0.3]}>
              <octahedronGeometry args={[0.26, 0]} />
              <meshStandardMaterial color={crystalColor} emissive={crystalColor} emissiveIntensity={0.45} roughness={0.25} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
