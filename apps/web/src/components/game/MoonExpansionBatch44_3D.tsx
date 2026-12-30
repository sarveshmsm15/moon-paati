"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { VISOR_COATINGS, type VisorCoatingId } from "@moon-paati/game-core";

interface MoonExpansionBatch44Props {
  visorCoatingId?: VisorCoatingId;
  suitIntegrityPct?: number;
}

/**
 * Phases 216–220 3D Helmet Reflection Stand, Inspection Pedestal & Cockpit Instrument Console
 */
export function MoonExpansionBatch44_3D({
  visorCoatingId = "gold-iri-shield",
  suitIntegrityPct = 86,
}: MoonExpansionBatch44Props) {
  const artifactRef = useRef<THREE.Mesh>(null);
  const coating = VISOR_COATINGS.find((c) => c.id === visorCoatingId) ?? VISOR_COATINGS[0];

  useFrame((_, delta) => {
    if (artifactRef.current) {
      artifactRef.current.rotation.y += delta * 0.9;
    }
  });

  return (
    <group position={[-18, 0, -68]} name="moon-expansion-batch44-visor-cockpit">
      {/* Phases 217–219: Astronaut Helmet Visor Reflection & Suit Stand */}
      <mesh position={[0, 0.2, 0]} receiveShadow>
        <cylinderGeometry args={[1.9, 2.2, 0.4, 18]} />
        <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.32} />
      </mesh>
      <mesh position={[0, 1.35, 0]} castShadow>
        <sphereGeometry args={[0.72, 20, 16]} />
        <meshPhysicalMaterial
          color={coating.tintHex}
          metalness={coating.metalness}
          roughness={coating.roughness}
          clearcoat={1}
          clearcoatRoughness={0.04}
        />
      </mesh>
      <mesh position={[0, 0.65, 0]}>
        <torusGeometry args={[0.85, 0.08, 8, 22]} />
        <meshStandardMaterial
          color={suitIntegrityPct >= 100 ? "#10B981" : "#F59E0B"}
          emissive={suitIntegrityPct >= 100 ? "#059669" : "#D97706"}
          emissiveIntensity={1.4}
        />
      </mesh>

      {/* Phases 216 & 220: Close-Range Inspection Artifact & Cockpit Instrument Console */}
      <mesh ref={artifactRef} position={[3.0, 1.15, 0]} castShadow>
        <octahedronGeometry args={[0.45, 0]} />
        <meshPhysicalMaterial color="#38BDF8" clearcoat={1} emissive="#0284C7" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[-3.0, 0.85, 0]} rotation={[-0.35, 0, 0]} castShadow>
        <boxGeometry args={[1.8, 0.9, 0.9]} />
        <meshStandardMaterial color="#0F172A" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[-3.0, 1.05, 0.42]} rotation={[-0.35, 0, 0]}>
        <planeGeometry args={[1.45, 0.55]} />
        <meshStandardMaterial color="#22D3EE" emissive="#06B6D4" emissiveIntensity={1.4} />
      </mesh>
    </group>
  );
}
