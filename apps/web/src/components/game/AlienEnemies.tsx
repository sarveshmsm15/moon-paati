"use client";

import React, { Suspense } from "react";
import { Html } from "@react-three/drei";
import type { AlienEnemyState } from "@moon-paati/shared-types";
import { GlbModel } from "./GlbModel";

function AlienEnemiesInner({ aliens }: { aliens: AlienEnemyState[] }) {
  const now = Date.now();

  return (
    <group>
      {aliens.map((alien) => {
        if (alien.defeatedUntil > now) return null;
        const isStunned = alien.stunnedUntil > now;
        const hpPct = Math.max(0, Math.round((alien.hp / alien.maxHp) * 100));

        const accentColor =
          alien.type === "green_patrol"
            ? "#22C55E"
            : alien.type === "purple_crater"
            ? "#A855F7"
            : alien.type === "armored_rock"
            ? "#F59E0B"
            : alien.type === "flying_scout"
            ? "#38BDF8"
            : "#D91F40";

        const scale =
          alien.type === "alien_guardian"
            ? 1.45
            : alien.type === "armored_rock"
            ? 1.22
            : alien.type === "flying_scout"
            ? 0.92
            : 1.0;

        const hoverY = alien.type === "flying_scout" ? 0.55 : 0;

        return (
          <group
            key={alien.id}
            position={[alien.position.x, alien.position.y + hoverY, alien.position.z]}
            rotation={[0, alien.rotationY, 0]}
            scale={scale}
          >
            {/* Compact Floating HP Bar (only mounted when discovered, damaged, or stunned to cut DOM thrashing) */}
            {(alien.discovered || isStunned || alien.hp < alien.maxHp) && (
              <Html position={[0, 2.1, 0]} center zIndexRange={[10, 0]}>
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
            )}

            {/* Blender GLB Alien Character for ALL alien classes + class-specific 3D gear */}
            <Suspense fallback={null}>
              <GlbModel file="green_alien.glb" />
            </Suspense>

            {/* Class-specific glowing tactical ring & armor/crown accents */}
            <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.52, 0.64, 24]} />
              <meshBasicMaterial
                color={isStunned ? "#FACC15" : accentColor}
                transparent
                opacity={0.7}
                side={2}
              />
            </mesh>

            {alien.type === "alien_guardian" && (
              <mesh position={[0, 1.85, 0]}>
                <octahedronGeometry args={[0.24, 0]} />
                <meshStandardMaterial
                  color="#FCD052"
                  emissive="#D91F40"
                  emissiveIntensity={1.4}
                  metalness={0.7}
                  roughness={0.2}
                />
              </mesh>
            )}

            {alien.type === "armored_rock" && (
              <mesh position={[0, 0.95, 0]}>
                <torusGeometry args={[0.45, 0.1, 8, 16]} />
                <meshStandardMaterial
                  color="#64748B"
                  metalness={0.8}
                  roughness={0.3}
                />
              </mesh>
            )}

            {alien.type === "flying_scout" && (
              <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.5, 0.06, 8, 24]} />
                <meshStandardMaterial
                  color="#38BDF8"
                  emissive="#38BDF8"
                  emissiveIntensity={1.5}
                />
              </mesh>
            )}

            {isStunned && (
              <mesh position={[0, 1.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.42, 0.04, 8, 24]} />
                <meshStandardMaterial
                  color="#FACC15"
                  emissive="#FACC15"
                  emissiveIntensity={2.0}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

export const AlienEnemies = React.memo(AlienEnemiesInner);
