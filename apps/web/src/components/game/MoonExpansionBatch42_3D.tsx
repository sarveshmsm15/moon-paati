"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import type { SuspensionProfileId } from "@moon-paati/game-core";

interface MoonExpansionBatch42Props {
  suspensionProfileId?: SuspensionProfileId;
  footprintsEnabled?: boolean;
  waterRippleCount?: number;
}

/**
 * Phases 206–210 3D Suspension Articulation Rig, Footprint Strip & Reflective Water Basin
 */
export function MoonExpansionBatch42_3D({
  suspensionProfileId = "moon-rock-crawler",
  footprintsEnabled = true,
  waterRippleCount = 1,
}: MoonExpansionBatch42Props) {
  const chassisRef = useRef<THREE.Mesh>(null);
  const rippleRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const bounceAmp = suspensionProfileId === "polar-soft-damp" ? 0.14 : 0.07;
    if (chassisRef.current) {
      chassisRef.current.position.y = 1.05 + Math.sin(state.clock.elapsedTime * 2.4) * bounceAmp;
    }
    if (rippleRef.current) {
      const s = 1 + ((state.clock.elapsedTime * 0.8) % 1) * 0.8;
      rippleRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group position={[-52, 0, -34]} name="moon-expansion-batch42-physics-water">
      {/* Phase 206: Suspension Articulation Rig */}
      <group name="suspension-test-rig">
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <boxGeometry args={[3.4, 0.4, 3.8]} />
          <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.35} />
        </mesh>
        <mesh ref={chassisRef} position={[0, 1.05, 0]} castShadow>
          <boxGeometry args={[1.6, 0.45, 2.4]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.65} roughness={0.28} />
        </mesh>
      </group>

      {/* Phase 207: Footprint Regolith Strip */}
      {footprintsEnabled && (
        <group position={[3.2, 0.05, 0]} name="footprint-strip">
          {[0, 0.8, 1.6, 2.4].map((zOff, i) => (
            <mesh key={i} position={[i % 2 === 0 ? -0.22 : 0.22, 0, zOff - 1.2]} receiveShadow>
              <boxGeometry args={[0.26, 0.06, 0.42]} />
              <meshStandardMaterial color="#475569" roughness={0.9} />
            </mesh>
          ))}
        </group>
      )}

      {/* Phase 210: Water Interaction Basin */}
      <group position={[0, 0.1, 4.5]} name="water-interaction-basin">
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[2.2, 24]} />
          <meshPhysicalMaterial
            color="#0284C7"
            metalness={0.15}
            roughness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.05}
            transparent
            opacity={0.85}
          />
        </mesh>
        {waterRippleCount > 0 && (
          <mesh ref={rippleRef} position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.45, 0.58, 24]} />
            <meshStandardMaterial color="#BAE6FD" emissive="#38BDF8" emissiveIntensity={1.2} />
          </mesh>
        )}
      </group>
    </group>
  );
}
