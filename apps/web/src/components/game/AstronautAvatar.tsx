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
}

export function AstronautAvatar({
  position,
  rotationY,
  animation,
  customization,
  label,
}: AstronautAvatarProps) {
  const groupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const speed = animation === "run" ? 11 : animation === "walk" ? 6.5 : 1.5;
    const amp = animation === "run" ? 0.65 : animation === "walk" ? 0.42 : 0.04;

    if (leftLegRef.current && rightLegRef.current) {
      if (animation === "jump") {
        leftLegRef.current.rotation.x = 0.35;
        rightLegRef.current.rotation.x = -0.25;
      } else {
        leftLegRef.current.rotation.x = Math.sin(t * speed) * amp;
        rightLegRef.current.rotation.x = -Math.sin(t * speed) * amp;
      }
    }
    if (leftArmRef.current && rightArmRef.current) {
      if (animation === "cook" || animation === "interact") {
        rightArmRef.current.rotation.x = -1.1 + Math.sin(t * 8) * 0.25;
        leftArmRef.current.rotation.x = -0.6;
      } else {
        leftArmRef.current.rotation.x = -Math.sin(t * speed) * amp * 0.8;
        rightArmRef.current.rotation.x = Math.sin(t * speed) * amp * 0.8;
      }
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={[0, rotationY, 0]}>
      {label && (
        <Html position={[0, 2.35, 0]} center distanceFactor={12}>
          <div className="px-2 py-0.5 bg-[#070B14]/85 border border-[#DE8435]/60 text-[11px] font-condensed uppercase tracking-wider text-[#F4EFE6] whitespace-nowrap">
            {label}
          </div>
        </Html>
      )}

      {/* Jetpack */}
      <mesh position={[0, 1.05, -0.28]} castShadow>
        <boxGeometry args={[0.46, 0.58, 0.24]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[-0.12, 0.72, -0.28]}>
        <cylinderGeometry args={[0.06, 0.08, 0.14, 10]} />
        <meshStandardMaterial color={customization.accentColor} emissive={customization.accentColor} emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0.12, 0.72, -0.28]}>
        <cylinderGeometry args={[0.06, 0.08, 0.14, 10]} />
        <meshStandardMaterial color={customization.accentColor} emissive={customization.accentColor} emissiveIntensity={0.6} />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 1.05, 0]} castShadow>
        <boxGeometry args={[0.58, 0.7, 0.36]} />
        <meshStandardMaterial color={customization.suitColor} roughness={0.5} />
      </mesh>
      {/* Chest Badge */}
      <mesh position={[0, 1.12, 0.19]}>
        <boxGeometry args={[0.24, 0.16, 0.02]} />
        <meshStandardMaterial color={customization.accentColor} />
      </mesh>

      {/* Helmet */}
      <mesh position={[0, 1.66, 0]} castShadow>
        <sphereGeometry args={[0.32, 24, 24]} />
        <meshStandardMaterial color={customization.suitColor} roughness={0.35} />
      </mesh>
      {/* Visor */}
      <mesh position={[0, 1.66, 0.17]}>
        <sphereGeometry args={[0.23, 20, 20]} />
        <meshStandardMaterial
          color={customization.visorTint}
          metalness={0.85}
          roughness={0.15}
          emissive={customization.visorTint}
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* Arms */}
      <mesh ref={leftArmRef} position={[-0.4, 1.04, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.42, 6, 10]} />
        <meshStandardMaterial color={customization.suitColor} roughness={0.5} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.4, 1.04, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.42, 6, 10]} />
        <meshStandardMaterial color={customization.suitColor} roughness={0.5} />
      </mesh>

      {/* Legs */}
      <mesh ref={leftLegRef} position={[-0.16, 0.38, 0]} castShadow>
        <capsuleGeometry args={[0.12, 0.46, 6, 10]} />
        <meshStandardMaterial color={customization.suitColor} roughness={0.55} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.16, 0.38, 0]} castShadow>
        <capsuleGeometry args={[0.12, 0.46, 6, 10]} />
        <meshStandardMaterial color={customization.suitColor} roughness={0.55} />
      </mesh>
    </group>
  );
}
