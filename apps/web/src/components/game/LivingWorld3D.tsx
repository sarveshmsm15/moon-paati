"use client";

import React, { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type * as THREE from "three";
import { LIVING_NPCS, type LivingNpcDef } from "@moon-paati/game-core";
import { GlbModel } from "./GlbModel";

interface LivingWorld3DProps {
  isCompact?: boolean;
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  botMode: "patrol" | "follow";
  botSpeedMult?: number;
  activeWaypoint: [number, number, number] | null;
}

function LivingNpcActor({ npc }: { npc: LivingNpcDef }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    const ang = t * npc.speed * 0.45 + npc.home[0] * 0.37;
    const x = npc.home[0] + Math.cos(ang) * npc.patrolRadius;
    const z = npc.home[2] + Math.sin(ang) * npc.patrolRadius;
    ref.current.position.set(x, 0.08 + Math.abs(Math.sin(t * 4.2 + npc.home[2])) * 0.09, z);
    ref.current.rotation.y = -ang;
  });

  return (
    <group ref={ref} position={npc.home}>
      {/* Lightweight stylized lunar citizen body */}
      <mesh position={[0, 0.56, 0]}>
        <capsuleGeometry args={[0.24, 0.56, 6, 8]} />
        <meshStandardMaterial color={npc.color} roughness={0.48} metalness={0.22} />
      </mesh>
      <mesh position={[0, 1.18, 0]}>
        <sphereGeometry args={[0.22, 12, 10]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.2, 0.14]}>
        <sphereGeometry args={[0.14, 10, 8]} />
        <meshStandardMaterial color="#0F172A" metalness={0.85} roughness={0.12} />
      </mesh>
      <Html position={[0, 1.72, 0]} center zIndexRange={[10, 0]}>
        <div
          className="px-1.5 py-0.5 bg-[#070B14]/88 rounded-full border text-[8px] font-display font-bold uppercase whitespace-nowrap pointer-events-none"
          style={{ borderColor: npc.color, color: npc.color }}
        >
          {npc.emoji} {npc.name}
        </div>
      </Html>
    </group>
  );
}

/**
 * Living NPC crowd + Autonomous Delivery Bot & Flying Cargo Drone.
 * Uses pure ref-driven motion inside useFrame (zero React re-renders, 60 FPS on phones).
 */
function LivingWorld3DInner({
  isCompact = false,
  playerPosRef,
  botMode,
  botSpeedMult = 1.0,
  activeWaypoint,
}: LivingWorld3DProps) {
  const botRef = useRef<THREE.Group>(null);
  const droneRef = useRef<THREE.Group>(null);
  const npcList = isCompact ? LIVING_NPCS.slice(0, 5) : LIVING_NPCS;

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    // Autonomous Delivery Bot (follows player smoothly OR patrols Paati's Express Bay)
    if (botRef.current) {
      const targetX = botMode === "follow" ? playerPosRef.current.x + 2.0 : 9.2 + Math.cos(t * 0.48) * 5.8;
      const targetZ = botMode === "follow" ? playerPosRef.current.z + 1.4 : -1.8 + Math.sin(t * 0.48) * 5.8;
      const dx = targetX - botRef.current.position.x;
      const dz = targetZ - botRef.current.position.z;
      const dist = Math.hypot(dx, dz);
      const speed = (botMode === "follow" ? 10.5 : 4.2) * Math.max(0.5, Math.min(5.0, botSpeedMult));
      if (dist > 0.25) {
        botRef.current.position.x += (dx / dist) * Math.min(dist, speed * dt);
        botRef.current.position.z += (dz / dist) * Math.min(dist, speed * dt);
        botRef.current.rotation.y = Math.atan2(dx, dz);
      }
      botRef.current.position.y =
        (botMode === "follow" ? playerPosRef.current.y : 0) + 0.08 + Math.abs(Math.sin(t * 3.5)) * 0.04;
    }

    // Autonomous Flying Delivery Drone (flies overhead toward active delivery or circles base)
    if (droneRef.current) {
      const baseX = activeWaypoint ? (activeWaypoint[0] * 0.14 + playerPosRef.current.x * 0.86) : playerPosRef.current.x - 2.2;
      const baseZ = activeWaypoint ? (activeWaypoint[2] * 0.14 + playerPosRef.current.z * 0.86) : playerPosRef.current.z + 2.1;
      const tx = baseX + Math.cos(t * 0.8) * 2.8;
      const tz = baseZ + Math.sin(t * 0.8) * 2.8;
      const ty = playerPosRef.current.y + 3.4 + Math.sin(t * 2.1) * 0.35;
      droneRef.current.position.lerp(
        { x: tx, y: ty, z: tz } as THREE.Vector3,
        1 - Math.exp(-3.0 * dt)
      );
      droneRef.current.rotation.y = t * 0.45;
    }
  });

  return (
    <group>
      {/* Living Patrolling NPCs */}
      {npcList.map((npc) => (
        <LivingNpcActor key={npc.id} npc={npc} />
      ))}

      {/* Autonomous Wheeled Delivery Bot (reusing sf_delivery_bot.glb) */}
      <group ref={botRef} position={[10.5, 0.08, -1.5]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_delivery_bot.glb" />
        </Suspense>
        <Html position={[0, 1.85, 0]} center zIndexRange={[10, 0]}>
          <div className="px-1.5 py-0.5 bg-[#291706]/90 border border-[#F59E0B] rounded-full text-[8px] font-display font-bold uppercase text-[#FCD34D] whitespace-nowrap pointer-events-none">
            {botMode === "follow" ? "BOT • FOLLOWING" : "BOT • EXPRESS"}
          </div>
        </Html>
      </group>

      {/* Autonomous Flying Delivery Drone (reusing sf_delivery_drone.glb) */}
      <group ref={droneRef} position={[6, 3.6, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_delivery_drone.glb" />
        </Suspense>
      </group>
    </group>
  );
}

export const LivingWorld3D = React.memo(LivingWorld3DInner);
