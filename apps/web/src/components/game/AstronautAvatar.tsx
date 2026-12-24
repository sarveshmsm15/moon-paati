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
  isFloating?: boolean;
  isFiring?: boolean;
}

export function AstronautAvatar({
  position,
  rotationY,
  animation,
  customization,
  label,
  showCompanionDrone = false,
  isFloating = true,
  isFiring = false,
}: AstronautAvatarProps) {
  const bodyRef = useRef<THREE.Group>(null);
  const droneRef = useRef<THREE.Group>(null);
  const recoilRef = useRef(0);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (isFiring) {
      recoilRef.current = 0.24;
    } else {
      recoilRef.current *= 0.82;
    }
    if (bodyRef.current) {
      if (isFloating) {
        // Low-gravity lunar EVA floating outside Paati's Kitchen
        bodyRef.current.position.y = 0.52 + Math.sin(t * 2.4) * 0.16;
        bodyRef.current.position.z = -recoilRef.current * 0.45;
        const targetTilt = (animation === "run" ? 0.34 : animation === "walk" ? 0.2 : 0.06) - recoilRef.current * 0.3;
        bodyRef.current.rotation.x += (targetTilt - bodyRef.current.rotation.x) * 0.18;
        bodyRef.current.rotation.z = Math.sin(t * 1.6) * 0.05;
      } else {
        // Walking inside Paati's pressurized Kitchen
        bodyRef.current.position.z = -recoilRef.current * 0.3;
        bodyRef.current.rotation.x += (-recoilRef.current * 0.2 - bodyRef.current.rotation.x) * 0.18;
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
    }
    if (droneRef.current) {
      droneRef.current.position.y = 1.65 + Math.sin(t * 3.2) * 0.14;
      droneRef.current.rotation.y = Math.sin(t * 0.9) * 0.25;
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {label && (
        <Html position={[0, isFloating ? 2.85 : 2.35, 0]} center distanceFactor={10}>
          <div className="px-2 py-0.5 bg-[#000015]/85 border border-[#D91F40]/70 rounded text-[9px] font-orbitron font-bold uppercase tracking-wider text-white whitespace-nowrap pointer-events-none">
            {label}
          </div>
        </Html>
      )}

      {/* Optimized Sketchfab CC-BY Rigged PBR Astronaut GLB */}
      <group ref={bodyRef}>
        <Suspense fallback={<GlbModel file="astronaut.glb" />}>
          <GlbModel file="astronaut_hq.glb" />
        </Suspense>
        {isFiring && (
          <mesh position={[0.36, 0.96, 0.92]}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshStandardMaterial color="#FEF08A" emissive="#38BDF8" emissiveIntensity={4} transparent opacity={0.95} />
          </mesh>
        )}
        {isFloating && (
          <group position={[0, 0.72, -0.32]}>
            <mesh position={[-0.18, 0, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.06, 0.28, 10]} />
              <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={2.2} transparent opacity={0.8} />
            </mesh>
            <mesh position={[0.18, 0, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.06, 0.28, 10]} />
              <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={2.2} transparent opacity={0.8} />
            </mesh>
          </group>
        )}
      </group>

      {/* Hero Tactical Ring */}
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.52, 0.62, 24]} />
        <meshBasicMaterial
          color={customization.visorTint || "#38BDF8"}
          transparent
          opacity={0.75}
          side={2}
        />
      </mesh>

      {/* Hovering Companion Drone Bot (Blender GLB) */}
      {showCompanionDrone && (
        <group ref={droneRef} position={[-0.95, 1.65, -0.3]}>
          <Suspense fallback={null}>
            <GlbModel file="drone.glb" />
          </Suspense>
          <mesh position={[0, -0.32, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.09, 0.22, 12]} />
            <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.6} transparent opacity={0.85} />
          </mesh>
        </group>
      )}
    </group>
  );
}
