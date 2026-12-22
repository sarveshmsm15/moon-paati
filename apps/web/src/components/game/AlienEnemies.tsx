"use client";

import React, { Suspense } from "react";
import { Html } from "@react-three/drei";
import type { AlienEnemyState } from "@moon-paati/shared-types";
import { GlbModel } from "./GlbModel";

export function AlienEnemies({ aliens }: { aliens: AlienEnemyState[] }) {
  const now = Date.now();

  return (
    <group>
      {aliens.map((alien) => {
        if (alien.defeatedUntil > now) return null;
        const isStunned = alien.stunnedUntil > now;
        const hpPct = Math.max(0, Math.round((alien.hp / alien.maxHp) * 100));

        const bodyColor =
          alien.type === "green_patrol"
            ? "#4D7C0F"
            : alien.type === "purple_crater"
            ? "#9333EA"
            : alien.type === "armored_rock"
            ? "#57534E"
            : alien.type === "flying_scout"
            ? "#0EA5E9"
            : "#DC2626";

        const scale = alien.type === "alien_guardian" ? 1.45 : alien.type === "armored_rock" ? 1.2 : 1;

        return (
          <group
            key={alien.id}
            position={[alien.position.x, alien.position.y, alien.position.z]}
            rotation={[0, alien.rotationY, 0]}
            scale={scale}
          >
            {/* Compact Floating HP Bar */}
            <Html position={[0, 2.05, 0]} center distanceFactor={9}>
              <div className="flex flex-col items-center gap-0.5 pointer-events-none">
                <span className="text-[8px] font-orbitron uppercase tracking-wider text-white bg-[#000015]/85 px-1.5 py-0.5 rounded whitespace-nowrap">
                  {alien.name} {isStunned ? "⚡STUNNED" : ""}
                </span>
                <div className="w-12 h-1 bg-black/85 border border-white/25 overflow-hidden rounded-full">
                  <div
                    className="h-full bg-[#D91F40] transition-all"
                    style={{ width: `${hpPct}%` }}
                  />
                </div>
              </div>
            </Html>

            {/* Body — Blender GLB for green_patrol, stylized PBR meshes for other classes */}
            {alien.type === "green_patrol" ? (
              <Suspense fallback={null}>
                <GlbModel file="green_alien.glb" />
              </Suspense>
            ) : (
              <>
                <mesh position={[0, 0.72, 0]} castShadow>
                  <sphereGeometry args={[0.42, 18, 18]} />
                  <meshStandardMaterial
                    color={isStunned ? "#FACC15" : bodyColor}
                    roughness={0.45}
                    emissive={isStunned ? "#FACC15" : "#000000"}
                    emissiveIntensity={isStunned ? 0.35 : 0}
                  />
                </mesh>
                {alien.type === "alien_guardian" && (
                  <mesh position={[0, 1.22, 0]}>
                    <octahedronGeometry args={[0.2, 0]} />
                    <meshStandardMaterial color="#C084FC" emissive="#9333EA" emissiveIntensity={1.2} />
                  </mesh>
                )}
                <mesh position={[0, 0.82, 0.36]}>
                  <sphereGeometry args={[0.14, 14, 14]} />
                  <meshStandardMaterial color="#FFFFFF" />
                </mesh>
                <mesh position={[0, 0.82, 0.48]}>
                  <sphereGeometry args={[0.06, 10, 10]} />
                  <meshStandardMaterial color="#0F172A" />
                </mesh>
                {alien.type !== "flying_scout" && (
                  <>
                    <mesh position={[-0.18, 0.16, 0.04]}>
                      <boxGeometry args={[0.18, 0.24, 0.28]} />
                      <meshStandardMaterial color="#0284C7" />
                    </mesh>
                    <mesh position={[0.18, 0.16, 0.04]}>
                      <boxGeometry args={[0.18, 0.24, 0.28]} />
                      <meshStandardMaterial color="#0284C7" />
                    </mesh>
                  </>
                )}
                <mesh position={[0.45, 0.68, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.05, 0.08, 0.32, 10]} />
                  <meshStandardMaterial color="#E2E8F0" />
                </mesh>
              </>
            )}
          </group>
        );
      })}
    </group>
  );
}
