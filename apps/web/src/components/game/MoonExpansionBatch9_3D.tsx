"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  ABANDONED_SPACECRAFT,
  ALIEN_TRANSMISSIONS,
  LUNAR_COMM_TOWERS,
  LUNAR_RESEARCH_LABS,
} from "@moon-paati/game-core";

interface MoonExpansionBatch9Props {
  alignedTowerIds?: string[];
  triangulatedSignalIds?: string[];
}

/**
 * Phases 041–045 3D Lunar Systems:
 * - Phase 041: Lunar Observatory Dome & Slewing Optical Telescope
 * - Phase 042: Pressurized Lunar Research Laboratories
 * - Phase 043: Crashed/Abandoned Spacecraft Wrecks
 * - Phase 044: Alien Transmission Pylons & Harmonic Rings
 * - Phase 045: Lunar Deep-Space Communication Towers
 */
export function MoonExpansionBatch9_3D({
  alignedTowerIds = [],
  triangulatedSignalIds = [],
}: MoonExpansionBatch9Props) {
  const telescopeTurretRef = useRef<THREE.Group | null>(null);
  const alienRingRefs = useRef<Array<THREE.Mesh | null>>([]);
  const dishRefs = useRef<Array<THREE.Group | null>>([]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (telescopeTurretRef.current) {
      telescopeTurretRef.current.rotation.y = Math.sin(t * 0.18) * 0.65 + 0.4;
    }
    alienRingRefs.current.forEach((ring, idx) => {
      if (ring) {
        const sigId = ALIEN_TRANSMISSIONS[idx]?.id;
        const locked = sigId ? triangulatedSignalIds.includes(sigId) : false;
        ring.rotation.y += delta * (locked ? 2.4 : 0.85);
        ring.rotation.x = Math.sin(t * 0.7 + idx) * 0.35;
      }
    });
    dishRefs.current.forEach((dish, idx) => {
      if (dish) {
        const towerId = LUNAR_COMM_TOWERS[idx]?.id;
        const aligned = towerId ? alignedTowerIds.includes(towerId) : false;
        dish.rotation.y = aligned ? 0.35 : Math.sin(t * 0.5 + idx) * 0.55;
      }
    });
  });

  return (
    <group name="moon-expansion-batch9">
      {/* Phase 041: Lunar Observatory Dome & Optical Telescope */}
      <group position={[36, 0, -108]} name="lunar-observatory">
        {/* Foundation Ring */}
        <mesh position={[0, 0.45, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[6.4, 7.0, 0.9, 24]} />
          <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.6} />
        </mesh>
        {/* Cylindrical Observatory Drum */}
        <mesh position={[0, 2.5, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[5.4, 5.6, 3.4, 24]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.4} roughness={0.35} />
        </mesh>
        {/* Rotating Dome & Telescope Turret */}
        <group ref={telescopeTurretRef} position={[0, 4.2, 0]}>
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[5.35, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.75} roughness={0.25} />
          </mesh>
          {/* Optical Telescope Barrel */}
          <group position={[0, 2.1, 1.4]} rotation={[-0.58, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.72, 0.88, 5.2, 18]} />
              <meshStandardMaterial color="#1E293B" metalness={0.85} roughness={0.22} />
            </mesh>
            {/* Coated Glass Objective Lens */}
            <mesh position={[0, 2.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.68, 0.68, 0.12, 18]} />
              <meshPhysicalMaterial
                color="#38BDF8"
                emissive="#0284C7"
                emissiveIntensity={0.35}
                roughness={0.05}
                metalness={0.1}
                clearcoat={1}
                clearcoatRoughness={0.04}
                transmission={0.45}
                thickness={0.4}
              />
            </mesh>
          </group>
        </group>
        <pointLight position={[0, 6.5, 2]} color="#7DD3FC" intensity={2.4} distance={18} />
      </group>

      {/* Phase 042: Pressurized Lunar Research Laboratories */}
      {LUNAR_RESEARCH_LABS.map((lab) => (
        <group key={lab.id} position={lab.pos} name={`lunar-lab-${lab.id}`}>
          {/* Pressurized Cylinder */}
          <mesh position={[0, 2.1, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
            <cylinderGeometry args={[2.1, 2.1, 8.2, 18]} />
            <meshStandardMaterial color="#F1F5F9" metalness={0.45} roughness={0.32} />
          </mesh>
          {/* Gold Thermal Foil Collar */}
          <mesh position={[0, 2.1, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[2.16, 2.16, 2.2, 18]} />
            <meshStandardMaterial color="#D97706" metalness={0.88} roughness={0.24} />
          </mesh>
          {/* Airlock Module */}
          <mesh position={[0, 1.35, 2.4]} castShadow receiveShadow>
            <boxGeometry args={[2.2, 2.6, 2.0]} />
            <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.4} />
          </mesh>
          {/* Illuminated Lab Viewport */}
          <mesh position={[-2.2, 2.35, 2.08]}>
            <boxGeometry args={[1.6, 0.55, 0.1]} />
            <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.6} />
          </mesh>
          {/* Dual Solar Radiator Wings */}
          {[-5.2, 5.2].map((wx) => (
            <mesh key={wx} position={[wx, 2.2, 0]} rotation={[0.25, 0, 0]} castShadow>
              <boxGeometry args={[2.2, 0.08, 4.4]} />
              <meshStandardMaterial color="#1E3A8A" metalness={0.6} roughness={0.2} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Phase 043: Abandoned / Crashed Spacecraft Wrecks */}
      {ABANDONED_SPACECRAFT.map((wreck) => (
        <group
          key={wreck.id}
          position={wreck.pos}
          rotation={[0.18, 0.65, -0.24]}
          name={`abandoned-wreck-${wreck.id}`}
        >
          {/* Scorched Hull Fuselage */}
          <mesh position={[0, 1.1, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.35, 1.85, 6.4, 14]} />
            <meshStandardMaterial color="#64748B" metalness={0.7} roughness={0.72} />
          </mesh>
          {/* Buckled Wing Panel */}
          <mesh position={[2.3, 0.8, -0.4]} rotation={[0.1, 0.2, -0.45]} castShadow>
            <boxGeometry args={[3.2, 0.1, 1.8]} />
            <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.6} />
          </mesh>
          {/* Distress Beacon */}
          <mesh position={[0, 2.35, 1.2]}>
            <sphereGeometry args={[0.22, 10, 10]} />
            <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={2.2} />
          </mesh>
        </group>
      ))}

      {/* Phase 044: Alien Transmission Pylons */}
      {ALIEN_TRANSMISSIONS.map((sig, idx) => {
        const locked = triangulatedSignalIds.includes(sig.id);
        return (
          <group key={sig.id} position={sig.pos} name={`alien-signal-${sig.id}`}>
            {/* Obsidian Monolith */}
            <mesh position={[0, 3.2, 0]} castShadow receiveShadow>
              <octahedronGeometry args={[1.15, 0]} />
              <meshStandardMaterial color="#0F172A" metalness={0.85} roughness={0.18} />
            </mesh>
            {/* Rotating Harmonic Ring */}
            <mesh
              ref={(el) => {
                alienRingRefs.current[idx] = el;
              }}
              position={[0, 3.4, 0]}
            >
              <torusGeometry args={[2.1, 0.1, 10, 28]} />
              <meshStandardMaterial
                color={locked ? "#10B981" : "#A855F7"}
                emissive={locked ? "#10B981" : "#A855F7"}
                emissiveIntensity={2.0}
                metalness={0.5}
                roughness={0.2}
              />
            </mesh>
            <pointLight
              position={[0, 3.6, 0]}
              color={locked ? "#10B981" : "#C084FC"}
              intensity={2.6}
              distance={14}
            />
          </group>
        );
      })}

      {/* Phase 045: Lunar Deep-Space Communication Towers */}
      {LUNAR_COMM_TOWERS.map((tower, idx) => {
        const aligned = alignedTowerIds.includes(tower.id);
        return (
          <group key={tower.id} position={tower.pos} name={`comm-tower-${tower.id}`}>
            {/* Base Anchor */}
            <mesh position={[0, 0.35, 0]} receiveShadow castShadow>
              <boxGeometry args={[3.4, 0.7, 3.4]} />
              <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.5} />
            </mesh>
            {/* Lattice Mast */}
            <mesh position={[0, 4.5, 0]} castShadow>
              <cylinderGeometry args={[0.28, 0.65, 8.2, 8]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.25} />
            </mesh>
            {/* Steerable Parabolic Dish */}
            <group
              ref={(el) => {
                dishRefs.current[idx] = el;
              }}
              position={[0, 8.6, 0]}
            >
              <mesh rotation={[Math.PI * 0.35, 0, 0]} castShadow>
                <coneGeometry args={[2.1, 0.85, 20, 1, true]} />
                <meshStandardMaterial color="#F8FAFC" metalness={0.55} roughness={0.28} side={THREE.DoubleSide} />
              </mesh>
              <mesh position={[0, 0.75, 0.65]}>
                <sphereGeometry args={[0.2, 10, 10]} />
                <meshStandardMaterial
                  color={aligned ? "#10B981" : "#F59E0B"}
                  emissive={aligned ? "#10B981" : "#F59E0B"}
                  emissiveIntensity={2.4}
                />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}
