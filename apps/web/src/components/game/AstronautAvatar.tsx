"use client";

import React, { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type * as THREE from "three";
import type { AnimationState, AstronautCustomization } from "@moon-paati/shared-types";
import { GlbModel } from "./GlbModel";

interface AstronautAvatarProps {
  position: [number, number, number];
  rotationY: number;
  animation: AnimationState;
  customization: AstronautCustomization;
  label?: string;
  showCompanionDrone?: boolean;
}

export function AstronautAvatar({
  position,
  rotationY,
  animation,
  label,
  showCompanionDrone = false,
}: AstronautAvatarProps) {
  const bodyRef = useRef<THREE.Group>(null);
  const droneRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (bodyRef.current) {
      if (animation === "run") {
        bodyRef.current.position.y = Math.abs(Math.sin(t * 11)) * 0.14;
        bodyRef.current.rotation.z = Math.sin(t * 11) * 0.05;
      } else if (animation === "walk") {
        bodyRef.current.position.y = Math.abs(Math.sin(t * 7)) * 0.07;
        bodyRef.current.rotation.z = Math.sin(t * 7) * 0.025;
      } else {
        bodyRef.current.position.y = 0;
        bodyRef.current.rotation.z = 0;
      }
    }
    if (droneRef.current) {
      droneRef.current.position.y = 1.65 + Math.sin(t * 3.2) * 0.14;
      droneRef.current.rotation.y = Math.sin(t * 0.9) * 0.25;
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {label && (
        <Html position={[0, 2.4, 0]} center distanceFactor={14}>
          <div className="px-2 py-0.5 bg-[#070B14]/85 border border-[#DE8435]/60 text-[11px] font-condensed uppercase tracking-wider text-[#F4EFE6] whitespace-nowrap">
            {label}
          </div>
        </Html>
      )}

      {/* Blender-Exported PBR Astronaut GLB */}
      <group ref={bodyRef}>
        <Suspense fallback={null}>
          <GlbModel file="astronaut.glb" />
        </Suspense>
      </group>

      {/* Hovering Companion Drone Bot (from Image 15) */}
      {showCompanionDrone && (
        <group ref={droneRef} position={[-0.95, 1.65, -0.3]}>
          <mesh castShadow>
            <sphereGeometry args={[0.24, 20, 20]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.25} metalness={0.3} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.245, 0.02, 8, 24]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.02, 0.18]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color="#0F172A" emissive="#38BDF8" emissiveIntensity={0.7} />
          </mesh>
          <mesh position={[0, -0.32, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.09, 0.22, 12]} />
            <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.6} transparent opacity={0.85} />
          </mesh>
        </group>
      )}
    </group>
  );
}
