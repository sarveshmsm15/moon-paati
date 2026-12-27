"use client";

import React, { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GlbModel } from "@/components/game/GlbModel";

export type LaunchCamMode = "pad" | "tower" | "wide" | "follow";

export interface LaunchVfxSceneProps {
  launchStep: number; // 1..20
  hasEngineFault: boolean;
  hasElectricalFault: boolean;
  hasActiveFire: boolean;
  camMode: LaunchCamMode;
  windStrength?: number;
}

const SMOKE_COUNT = 120;
const FLAME_COUNT = 64;
const SPARK_COUNT = 42;

/**
 * Reusable Rocket Exhaust, Ground Smoke, Steam, Electrical Spark & Fire VFX
 * mounted directly beneath the real Blender-optimized `ws_falcon9_pad.glb`.
 */
function RocketVfxCluster({
  ignitionLevel,
  ascentY,
  hasEngineFault,
  hasElectricalFault,
  hasActiveFire,
  windStrength = 1.0,
}: {
  ignitionLevel: number; // 0 = idle, 0.35 = test/hold, 1 = full liftoff
  ascentY: number;
  hasEngineFault: boolean;
  hasElectricalFault: boolean;
  hasActiveFire: boolean;
  windStrength: number;
}) {
  const smokeRef = useRef<THREE.InstancedMesh | null>(null);
  const flameRef = useRef<THREE.InstancedMesh | null>(null);
  const sparkRef = useRef<THREE.InstancedMesh | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const smokeSeeds = useMemo(
    () =>
      Array.from({ length: SMOKE_COUNT }, (_, i) => ({
        angle: (i / SMOKE_COUNT) * Math.PI * 2 + Math.random() * 0.6,
        phase: Math.random(),
        radius: 1.5 + Math.random() * 14,
        speed: 0.25 + Math.random() * 0.45,
        size: 1.8 + Math.random() * 4.2,
      })),
    []
  );

  const flameSeeds = useMemo(
    () =>
      Array.from({ length: FLAME_COUNT }, () => ({
        angle: Math.random() * Math.PI * 2,
        phase: Math.random(),
        spread: Math.random() * 1.4,
        speed: 2.2 + Math.random() * 1.8,
        size: 0.6 + Math.random() * 1.4,
      })),
    []
  );

  const sparkSeeds = useMemo(
    () =>
      Array.from({ length: SPARK_COUNT }, () => ({
        angle: Math.random() * Math.PI * 2,
        phase: Math.random(),
        speed: 1.6 + Math.random() * 2.1,
        radius: 0.8 + Math.random() * 3.5,
      })),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // 1. Dense Rolling Ground Smoke & Steam Clouds
    if (smokeRef.current) {
      const smokeActive = ignitionLevel > 0.05 || hasActiveFire;
      for (let i = 0; i < SMOKE_COUNT; i++) {
        const s = smokeSeeds[i];
        const life = (s.phase + t * s.speed * (0.4 + ignitionLevel * 0.9)) % 1;
        if (!smokeActive && life > 0.15) {
          dummy.scale.set(0, 0, 0);
        } else {
          const expand = 2.0 + life * s.radius * (0.55 + ignitionLevel * 1.15);
          const x = Math.cos(s.angle) * expand + life * 4.5 * windStrength;
          const z = Math.sin(s.angle) * expand * 0.85;
          const y = hasActiveFire && ignitionLevel < 0.2 ? 1.5 + life * 9 : 0.4 + life * (6 + ignitionLevel * 5);
          const puffScale = s.size * (0.35 + life * 1.3) * (1 - Math.max(0, life - 0.72) / 0.28);
          const vis = smokeActive ? puffScale : puffScale * 0.3;
          dummy.position.set(x, y, z);
          dummy.scale.set(vis, vis * 0.65, vis);
        }
        dummy.updateMatrix();
        smokeRef.current.setMatrixAt(i, dummy.matrix);
      }
      smokeRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Layered Hot Rocket Exhaust Plume / Equipment Fire
    if (flameRef.current) {
      const showFlame = ignitionLevel > 0.1 || hasActiveFire;
      for (let i = 0; i < FLAME_COUNT; i++) {
        const f = flameSeeds[i];
        if (!showFlame) {
          dummy.scale.set(0, 0, 0);
        } else {
          const life = (f.phase + t * f.speed) % 1;
          const r = f.spread * (0.3 + life * 1.4);
          const fx = Math.cos(f.angle + t * 2) * r;
          const fz = Math.sin(f.angle + t * 2) * r;
          const fy = hasActiveFire && ignitionLevel < 0.15
            ? 2.2 + life * 5.2
            : ascentY + 1.2 - life * (4.5 + ignitionLevel * 7.5);
          const sc = f.size * (hasEngineFault ? 0.55 + Math.sin(t * 28 + i) * 0.35 : 0.9 + ignitionLevel * 0.95) * (1 - life * 0.72);
          dummy.position.set(fx, Math.max(0.2, fy), fz);
          dummy.scale.set(sc, sc * 2.1, sc);
        }
        dummy.updateMatrix();
        flameRef.current.setMatrixAt(i, dummy.matrix);
      }
      flameRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. Electrical Short-Circuit Sparks (only when electrical/engine fault active!)
    if (sparkRef.current) {
      const showSparks = hasElectricalFault || hasEngineFault;
      for (let i = 0; i < SPARK_COUNT; i++) {
        const sp = sparkSeeds[i];
        if (!showSparks) {
          dummy.scale.set(0, 0, 0);
        } else {
          const life = (sp.phase + t * sp.speed) % 1;
          const sx = Math.cos(sp.angle) * sp.radius * life + (hasElectricalFault ? 4.2 : 0);
          const sz = Math.sin(sp.angle) * sp.radius * life;
          const sy = (hasElectricalFault ? 4.0 : 2.2) + Math.sin(life * Math.PI) * 3.8;
          const sc = 0.24 * (1 - life * 0.8);
          dummy.position.set(sx, sy, sz);
          dummy.scale.set(sc, sc, sc);
        }
        dummy.updateMatrix();
        sparkRef.current.setMatrixAt(i, dummy.matrix);
      }
      sparkRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Rolling Smoke & Steam Cloud InstancedMesh */}
      <instancedMesh ref={smokeRef} args={[undefined, undefined, SMOKE_COUNT]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={hasActiveFire ? "#52525b" : "#e2e8f0"}
          roughness={0.95}
          metalness={0}
          transparent
          opacity={0.56}
          depthWrite={false}
        />
      </instancedMesh>

      {/* Hot Engine Exhaust Plume / Fire InstancedMesh */}
      <instancedMesh ref={flameRef} args={[undefined, undefined, FLAME_COUNT]}>
        <coneGeometry args={[0.9, 1.8, 7]} />
        <meshBasicMaterial
          color={hasEngineFault ? "#fb7185" : hasActiveFire ? "#ef4444" : "#f59e0b"}
          transparent
          opacity={0.86}
          depthWrite={false}
        />
      </instancedMesh>

      {/* Electrical Sparks InstancedMesh */}
      <instancedMesh ref={sparkRef} args={[undefined, undefined, SPARK_COUNT]}>
        <octahedronGeometry args={[0.8, 0]} />
        <meshBasicMaterial color="#fde047" />
      </instancedMesh>

      {/* Dynamic Engine Ground Illumination */}
      {(ignitionLevel > 0.1 || hasActiveFire) && (
        <pointLight
          position={[0, Math.max(2, ascentY + 1.5), 0]}
          color={hasEngineFault ? "#fb7185" : "#fb923c"}
          intensity={14 + ignitionLevel * 28}
          distance={55}
          decay={2}
        />
      )}
    </group>
  );
}

function LaunchRig({
  launchStep,
  hasEngineFault,
  hasElectricalFault,
  hasActiveFire,
  camMode,
  windStrength = 1,
}: LaunchVfxSceneProps) {
  const { camera } = useThree();
  const rocketRef = useRef<THREE.Group | null>(null);
  const ascentRef = useRef(0);

  const ignitionLevel =
    launchStep >= 12 ? 1.0 : launchStep >= 10 ? 0.55 : hasEngineFault ? 0.3 : 0.0;
  const targetAscent =
    launchStep >= 17 ? 52 : launchStep >= 14 ? 32 : launchStep >= 13 ? 18 : launchStep >= 12 ? 8 : 0;

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    ascentRef.current += (targetAscent - ascentRef.current) * (1 - Math.exp(-1.6 * dt));

    if (rocketRef.current) {
      const shake = ignitionLevel * 0.18 + (hasEngineFault ? 0.12 : 0);
      rocketRef.current.position.set(
        Math.sin(t * 42) * shake,
        ascentRef.current,
        Math.cos(t * 37) * shake
      );
    }

    // Smooth camera presets with subtle vibration during ignition
    const vib = ignitionLevel * 0.14 * Math.sin(t * 35);
    const camPos: [number, number, number] =
      camMode === "pad"
        ? [22 + vib, 6.5 + vib, 24]
        : camMode === "tower"
        ? [10 + vib, 18 + ascentRef.current * 0.45, 16]
        : camMode === "follow"
        ? [24, 14 + ascentRef.current * 0.9, 28]
        : [46, 22 + ascentRef.current * 0.3, 46];

    camera.position.lerp(new THREE.Vector3(...camPos), 1 - Math.exp(-3.2 * dt));
    camera.lookAt(0, 9 + ascentRef.current * 0.85, 0);
  });

  return (
    <group>
      {/* Concrete Launch Pad & Safety Apron */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <circleGeometry args={[68, 48]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} metalness={0.15} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[12.5, 13.6, 36]} />
        <meshBasicMaterial color={hasEngineFault || hasActiveFire ? "#ef4444" : "#d4af37"} side={THREE.DoubleSide} />
      </mesh>

      {/* Real Blender-optimized Sketchfab Falcon 9 & Launch Pad */}
      <group ref={rocketRef}>
        <Suspense fallback={null}>
          <GlbModel file="ws_falcon9_pad.glb" scale={1.0} />
        </Suspense>
      </group>

      {/* Mission Control Hologram Console & Space Capsule Props */}
      <group position={[-15, 0, 12]} rotation={[0, 0.6, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="ws_hologram_console.glb" scale={1.25} />
        </Suspense>
      </group>
      <group position={[18, 0, 10]} rotation={[0, -0.5, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="ws_space_capsule.glb" scale={1.1} />
        </Suspense>
      </group>

      {/* Reusable Exhaust, Smoke, Steam, Fire & Spark Effects */}
      <RocketVfxCluster
        ignitionLevel={ignitionLevel}
        ascentY={ascentRef.current}
        hasEngineFault={hasEngineFault}
        hasElectricalFault={hasElectricalFault}
        hasActiveFire={hasActiveFire}
        windStrength={windStrength}
      />

      {/* Dramatic Sunset / Night Launch Lighting */}
      <ambientLight intensity={0.45} color="#cbd5e1" />
      <directionalLight position={[40, 60, 30]} intensity={1.8} color="#fff7ed" />
      <directionalLight position={[-30, 20, -40]} intensity={0.6} color="#38bdf8" />
    </group>
  );
}

export function LaunchVfxScene(props: LaunchVfxSceneProps) {
  return (
    <div className="w-full h-[300px] sm:h-[390px] rounded-2xl overflow-hidden border border-slate-700/70 bg-[#050914] relative">
      <Canvas camera={{ position: [22, 6.5, 24], fov: 48, near: 0.5, far: 400 }} dpr={[1, 1.5]}>
        <color attach="background" args={["#050a18"]} />
        <fog attach="fog" args={["#050a18", 55, 190]} />
        <LaunchRig {...props} />
      </Canvas>
    </div>
  );
}
