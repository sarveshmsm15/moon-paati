"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  LUNAR_DUST_STORM_PRESETS,
  LUNAR_LAVA_TUBES,
  OXYGEN_REFILL_STATIONS,
  RADIATION_ZONES,
  type LunarDustStormLevel,
} from "@moon-paati/game-core";

export function MoonExpansionBatch7_3D({ dustStorm = "clear" }: { dustStorm?: LunarDustStormLevel }) {
  const dustRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const count = LUNAR_DUST_STORM_PRESETS[dustStorm].particleCount;

  const seeds = useMemo(() => {
    const arr: Array<{ x: number; y: number; z: number; s: number; spd: number }> = [];
    for (let i = 0; i < 420; i++) {
      const a = i * 2.39996;
      const r = 8 + ((i * 17) % 160);
      arr.push({
        x: Math.cos(a) * r,
        y: 0.4 + ((i * 7) % 45) * 0.12,
        z: Math.sin(a) * r,
        s: 0.12 + (i % 4) * 0.05,
        spd: 1.5 + (i % 5) * 0.5,
      });
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (!dustRef.current || count === 0) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const p = seeds[i];
      dummy.position.set(
        p.x + Math.sin(t * p.spd + i) * 6,
        p.y + Math.cos(t * 1.4 + i) * 0.35,
        p.z + Math.cos(t * p.spd + i) * 6
      );
      dummy.scale.setScalar(p.s);
      dummy.updateMatrix();
      dustRef.current.setMatrixAt(i, dummy.matrix);
    }
    dustRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Phase 031: Lunar Lava Tubes (Volcanic Basalt Arches & Magma Thermal Vents) */}
      {LUNAR_LAVA_TUBES.map((tube) => (
        <group key={tube.id} position={tube.pos}>
          {[-8, 0, 8].map((oz, idx) => (
            <mesh key={`arch_${idx}`} position={[0, 2.5, oz]} castShadow receiveShadow>
              <torusGeometry args={[4.2, 1.05, 10, 20, Math.PI]} />
              <meshStandardMaterial color="#27272a" roughness={0.94} metalness={0.12} />
            </mesh>
          ))}
          <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[2.6, 16]} />
            <meshStandardMaterial color="#f97316" emissive="#ea580c" emissiveIntensity={1.5} />
          </mesh>
        </group>
      ))}

      {/* Phase 032: Instanced Lunar Dust Storm Particles */}
      {count > 0 && (
        <instancedMesh ref={dustRef} args={[undefined, undefined, count]} frustumCulled={false}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#cbd5e1" transparent opacity={0.42} roughness={0.95} />
        </instancedMesh>
      )}

      {/* Phase 034: Oxygen Refill Stations */}
      {OXYGEN_REFILL_STATIONS.map((st) => (
        <group key={st.id} position={st.pos}>
          <mesh position={[0, 1.4, 0]} castShadow>
            <cylinderGeometry args={[0.75, 0.9, 2.8, 12]} />
            <meshPhysicalMaterial color="#e2e8f0" roughness={0.25} metalness={0.65} clearcoat={0.5} />
          </mesh>
          <mesh position={[0, 2.95, 0]}>
            <sphereGeometry args={[0.45, 12, 10]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.8} />
          </mesh>
        </group>
      ))}

      {/* Phase 035: Radiation Hazard Zone Rings */}
      {RADIATION_ZONES.map((rz) => (
        <mesh key={rz.id} position={[rz.pos[0], 0.08, rz.pos[2]]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[rz.radiusM - 0.8, rz.radiusM, 36]} />
          <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={1.2} transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  );
}
