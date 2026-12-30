"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { WindPresetId } from "@moon-paati/game-core";

interface MoonExpansionBatch43Props {
  windPresetId?: WindPresetId;
  fracturedPropCount?: number;
  lastImpulseMeters?: number;
}

/**
 * Phases 211–215 3D Instanced Wind-Responsive Bio-Flora, Destructible Crust & Mass Cargo Block
 */
export function MoonExpansionBatch43_3D({
  windPresetId = "coastal-breeze",
  fracturedPropCount = 0,
  lastImpulseMeters = 0,
}: MoonExpansionBatch43Props) {
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const bladeCount = 16;

  useEffect(() => {
    if (!instancedRef.current) return;
    for (let i = 0; i < bladeCount; i++) {
      const col = i % 4;
      const row = Math.floor(i / 4);
      dummy.position.set((col - 1.5) * 0.55, 0.55, (row - 1.5) * 0.55);
      dummy.rotation.set(0, (i * 0.4) % Math.PI, 0);
      dummy.updateMatrix();
      instancedRef.current.setMatrixAt(i, dummy.matrix);
    }
    instancedRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  useFrame((state) => {
    if (!instancedRef.current) return;
    const swayAmp = windPresetId === "monsoon-gust" ? 0.22 : windPresetId === "coastal-breeze" ? 0.1 : 0.03;
    const t = state.clock.elapsedTime * 2.2;
    for (let i = 0; i < bladeCount; i++) {
      const col = i % 4;
      const row = Math.floor(i / 4);
      dummy.position.set((col - 1.5) * 0.55, 0.55, (row - 1.5) * 0.55);
      dummy.rotation.set(Math.sin(t + i) * swayAmp, (i * 0.4) % Math.PI, Math.cos(t + i) * swayAmp);
      dummy.updateMatrix();
      instancedRef.current.setMatrixAt(i, dummy.matrix);
    }
    instancedRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group position={[54, 0, -54]} name="moon-expansion-batch43-env-physics">
      {/* Phase 211: Instanced Wind-Responsive Bio-Flora Planter */}
      <mesh position={[0, 0.15, 0]} receiveShadow>
        <boxGeometry args={[3.0, 0.3, 3.0]} />
        <meshStandardMaterial color="#1E293B" metalness={0.65} roughness={0.38} />
      </mesh>
      <instancedMesh ref={instancedRef} args={[undefined, undefined, bladeCount]} castShadow>
        <coneGeometry args={[0.12, 0.9, 6]} />
        <meshStandardMaterial color="#10B981" roughness={0.55} />
      </instancedMesh>

      {/* Phases 213 & 214: Selective Destructible Crust & Weighted Cargo Block */}
      <mesh position={[3.6, fracturedPropCount > 0 ? 0.35 : 0.7, 0]} castShadow>
        <dodecahedronGeometry args={[fracturedPropCount > 0 ? 0.42 : 0.72, 0]} />
        <meshPhysicalMaterial
          color={fracturedPropCount > 0 ? "#38BDF8" : "#BAE6FD"}
          roughness={0.18}
          clearcoat={0.9}
        />
      </mesh>
      <mesh position={[Math.min(2.5, lastImpulseMeters * 0.25), 0.55, 3.2]} castShadow>
        <boxGeometry args={[0.9, 0.9, 0.9]} />
        <meshStandardMaterial color="#F59E0B" metalness={0.7} roughness={0.35} />
      </mesh>
    </group>
  );
}
