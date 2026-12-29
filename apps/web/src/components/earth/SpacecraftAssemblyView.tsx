"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function ProgressiveSpacecraftModel({ completedStages }: { completedStages: number[] }) {
  const groupRef = useRef<THREE.Group>(null);
  const has = (s: number) => completedStages.includes(s);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.45;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.4, 0]}>
      {/* Assembly platform */}
      <mesh position={[0, -1.65, 0]} receiveShadow>
        <cylinderGeometry args={[3.2, 3.6, 0.3, 24]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.45} />
      </mesh>
      <mesh position={[0, -1.49, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.3, 2.55, 32]} />
        <meshBasicMaterial color={has(7) ? "#22c55e" : "#38bdf8"} side={THREE.DoubleSide} />
      </mesh>

      {/* Holographic wireframe blueprint before Stage 1 */}
      {!has(1) && (
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.95, 1.05, 3.4, 12, 1, true]} />
          <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.35} />
        </mesh>
      )}

      {/* Stage 1: Primary Structural Frame */}
      {has(1) && (
        <group>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.88, 0.96, 3.4, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} wireframe={!has(2)} />
          </mesh>
          <mesh position={[0, 2.25, 0]}>
            <coneGeometry args={[0.88, 0.95, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.35} wireframe={!has(2)} />
          </mesh>
        </group>
      )}

      {/* Stage 2: Outer Hull & Thermal Shield */}
      {has(2) && (
        <group>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.98, 1.08, 3.1, 20]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.45} roughness={0.35} />
          </mesh>
          <mesh position={[0, -1.2, 0]}>
            <cylinderGeometry args={[1.08, 1.18, 0.35, 20]} />
            <meshStandardMaterial color="#1e293b" metalness={0.35} roughness={0.65} />
          </mesh>
        </group>
      )}

      {/* Stage 3: Propulsion Section */}
      {has(3) && (
        <group position={[0, -1.35, 0]}>
          <mesh position={[0, 0, 0]}>
            <coneGeometry args={[0.72, 0.6, 16, 1, true]} />
            <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.28} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.15, 0]}>
            <sphereGeometry args={[0.28, 12, 12]} />
            <meshBasicMaterial color="#f97316" />
          </mesh>
        </group>
      )}

      {/* Stage 4: Power System & Dual Solar Arrays */}
      {has(4) && (
        <group position={[0, 0.15, 0]}>
          <mesh position={[-2.15, 0, 0]}>
            <boxGeometry args={[2.1, 0.08, 0.95]} />
            <meshStandardMaterial color="#1d4ed8" metalness={0.7} roughness={0.22} />
          </mesh>
          <mesh position={[2.15, 0, 0]}>
            <boxGeometry args={[2.1, 0.08, 0.95]} />
            <meshStandardMaterial color="#1d4ed8" metalness={0.7} roughness={0.22} />
          </mesh>
        </group>
      )}

      {/* Stage 5: Guidance, Sensors & High-Gain Antenna */}
      {has(5) && (
        <group position={[0, 2.75, 0]}>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.05, 0.07, 0.75, 8]} />
            <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshBasicMaterial color="#22c55e" />
          </mesh>
        </group>
      )}

      {/* Stage 6: Crew Life-Support Ring & Windows */}
      {has(6) && (
        <group position={[0, 1.15, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.01, 0.09, 10, 24]} />
            <meshStandardMaterial color="#a855f7" emissive="#7e22ce" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}

      {/* Stage 7: Four Shock-Absorbing Landing Gear Assemblies */}
      {has(7) &&
        [0, 1, 2, 3].map((i) => {
          const ang = (i * Math.PI) / 2 + Math.PI / 4;
          return (
            <group key={i} position={[Math.cos(ang) * 1.18, -1.25, Math.sin(ang) * 1.18]} rotation={[0, -ang, 0]}>
              <mesh position={[0.25, -0.1, 0]} rotation={[0, 0, -0.5]}>
                <boxGeometry args={[0.12, 0.85, 0.14]} />
                <meshStandardMaterial color="#eab308" metalness={0.7} roughness={0.3} />
              </mesh>
              <mesh position={[0.48, -0.45, 0]}>
                <cylinderGeometry args={[0.22, 0.24, 0.08, 12]} />
                <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.5} />
              </mesh>
            </group>
          );
        })}
    </group>
  );
}

export default function SpacecraftAssemblyView({ completedStages }: { completedStages: number[] }) {
  return (
    <div className="w-full h-[220px] sm:h-[260px] rounded-2xl overflow-hidden border border-sky-500/35 bg-gradient-to-b from-[#071120] to-[#020617]">
      <Canvas camera={{ position: [0, 1.5, 6.2], fov: 46 }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.7} />
        <hemisphereLight args={["#bae6fd", "#0f172a", 0.55]} />
        <directionalLight position={[6, 9, 6]} intensity={1.3} />
        <ProgressiveSpacecraftModel completedStages={completedStages} />
      </Canvas>
    </div>
  );
}
