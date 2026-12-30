"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface MoonExpansionBatch21Props {
  activeSpeakerId?: "rex" | "mitu" | "gautham" | "losh" | "npc" | null;
}

const SPEAKER_COLOR_MAP: Record<string, string> = {
  rex: "#38BDF8",
  mitu: "#2DD4BF",
  gautham: "#F59E0B",
  losh: "#F472B6",
  npc: "#A78BFA",
};

/**
 * Phases 101–105 3D Acoustic Comms & Voice Telemetry Beacon
 */
export function MoonExpansionBatch21_3D({ activeSpeakerId = null }: MoonExpansionBatch21Props) {
  const pulseRingRef = useRef<THREE.Mesh | null>(null);

  useFrame((state) => {
    if (pulseRingRef.current) {
      const t = state.clock.elapsedTime;
      const scale = activeSpeakerId ? 1 + Math.sin(t * 6) * 0.18 : 1;
      pulseRingRef.current.scale.set(scale, scale, 1);
    }
  });

  const color = activeSpeakerId ? SPEAKER_COLOR_MAP[activeSpeakerId] ?? "#38BDF8" : "#475569";

  return (
    <group position={[0, 0, -28]} name="moon-voice-comms-array">
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.1, 1.4, 0.8, 16]} />
        <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh ref={pulseRingRef} position={[0, 1.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.1, 0.08, 10, 28]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={activeSpeakerId ? 2.0 : 0.4} />
      </mesh>
    </group>
  );
}
