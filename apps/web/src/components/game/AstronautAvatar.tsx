"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type * as THREE from "three";
import type { AnimationState, AstronautCustomization } from "@moon-paati/shared-types";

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
  customization,
  label,
  showCompanionDrone = false,
}: AstronautAvatarProps) {
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const droneRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const speed = animation === "run" ? 12 : animation === "walk" ? 7 : 1.5;
    const amp = animation === "run" ? 0.68 : animation === "walk" ? 0.44 : 0.04;

    if (leftLegRef.current && rightLegRef.current) {
      if (animation === "jump") {
        leftLegRef.current.rotation.x = 0.38;
        rightLegRef.current.rotation.x = -0.28;
      } else {
        leftLegRef.current.rotation.x = Math.sin(t * speed) * amp;
        rightLegRef.current.rotation.x = -Math.sin(t * speed) * amp;
      }
    }
    if (leftArmRef.current && rightArmRef.current) {
      if (animation === "cook" || animation === "interact" || animation === "stun") {
        rightArmRef.current.rotation.x = -1.25 + Math.sin(t * 10) * 0.2;
        leftArmRef.current.rotation.x = -0.5;
      } else {
        leftArmRef.current.rotation.x = -Math.sin(t * speed) * amp * 0.8;
        rightArmRef.current.rotation.x = Math.sin(t * speed) * amp * 0.8;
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

      {/* White/Navy/Gold Jetpack */}
      <mesh position={[0, 1.06, -0.28]} castShadow>
        <boxGeometry args={[0.48, 0.6, 0.26]} />
        <meshStandardMaterial color="#1E293B" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.08, -0.42]}>
        <cylinderGeometry args={[0.13, 0.13, 0.04, 16]} />
        <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.4} />
      </mesh>

      {/* Torso (White & Navy Armor) */}
      <mesh position={[0, 1.06, 0]} castShadow>
        <boxGeometry args={[0.58, 0.72, 0.36]} />
        <meshStandardMaterial color={customization.suitColor} roughness={0.4} metalness={0.15} />
      </mesh>
      {/* Navy & Gold Harness */}
      <mesh position={[0, 0.82, 0]}>
        <boxGeometry args={[0.6, 0.14, 0.38]} />
        <meshStandardMaterial color="#0F172A" metalness={0.4} />
      </mesh>
      <mesh position={[0, 1.14, 0.19]}>
        <boxGeometry args={[0.22, 0.16, 0.02]} />
        <meshStandardMaterial color="#DE8435" metalness={0.7} />
      </mesh>

      {/* Helmet & Reflective Visor */}
      <mesh position={[0, 1.66, 0]} castShadow>
        <sphereGeometry args={[0.32, 24, 24]} />
        <meshStandardMaterial color={customization.suitColor} roughness={0.3} metalness={0.2} />
      </mesh>
      <mesh position={[0, 1.66, 0.17]}>
        <sphereGeometry args={[0.23, 20, 20]} />
        <meshStandardMaterial
          color={customization.visorTint}
          metalness={0.9}
          roughness={0.1}
          emissive={customization.visorTint}
          emissiveIntensity={0.22}
        />
      </mesh>

      {/* Arms */}
      <mesh ref={leftArmRef} position={[-0.4, 1.04, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.42, 6, 10]} />
        <meshStandardMaterial color={customization.suitColor} roughness={0.45} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.4, 1.04, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.42, 6, 10]} />
        <meshStandardMaterial color={customization.suitColor} roughness={0.45} />
      </mesh>

      {/* Stun Blaster in Right Hand */}
      <mesh position={[0.42, 0.92, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 0.28, 10]} />
        <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={0.7} />
      </mesh>

      {/* Legs */}
      <mesh ref={leftLegRef} position={[-0.16, 0.38, 0]} castShadow>
        <capsuleGeometry args={[0.12, 0.46, 6, 10]} />
        <meshStandardMaterial color={customization.suitColor} roughness={0.5} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.16, 0.38, 0]} castShadow>
        <capsuleGeometry args={[0.12, 0.46, 6, 10]} />
        <meshStandardMaterial color={customization.suitColor} roughness={0.5} />
      </mesh>

      {/* Hovering Companion Drone Bot (from Image 15) */}
      {showCompanionDrone && (
        <group ref={droneRef} position={[-0.95, 1.65, -0.3]}>
          <mesh castShadow>
            <sphereGeometry args={[0.24, 20, 20]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.25} metalness={0.3} />
          </mesh>
          {/* Gold Trim Ring */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.245, 0.02, 8, 24]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Glowing Cyan Face Screen */}
          <mesh position={[0, 0.02, 0.18]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color="#0F172A" emissive="#38BDF8" emissiveIntensity={0.7} />
          </mesh>
          {/* Blue Thruster Flame */}
          <mesh position={[0, -0.32, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.09, 0.22, 12]} />
            <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.6} transparent opacity={0.85} />
          </mesh>
        </group>
      )}
    </group>
  );
}
