"use client";

import React, { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { GlbModel } from "@/components/game/GlbModel";

export type LaunchCamMode = "pad" | "tower" | "wide" | "follow" | "free";

export interface LaunchVfxSceneProps {
  launchStep: number; // 1..20
  hasEngineFault: boolean;
  hasElectricalFault: boolean;
  hasActiveFire: boolean;
  camMode: LaunchCamMode;
  windStrength?: number;
}

const SMOKE_COUNT = 210;
const DARK_SMOKE_COUNT = 90;
const FLAME_CORE_COUNT = 54;
const FLAME_OUTER_COUNT = 72;
const EMBER_COUNT = 85;

/**
 * Upgraded High-Drama Rocket Exhaust, Multi-Layer Billowing Smoke,
 * Dark Fire Plume, Floating Embers & Electrical Sparks
 * beneath `ws_falcon9_pad.glb`.
 */
function RocketVfxCluster({
  ignitionLevel,
  ascentY,
  hasEngineFault,
  hasElectricalFault,
  hasActiveFire,
  windStrength = 1.0,
}: {
  ignitionLevel: number;
  ascentY: number;
  hasEngineFault: boolean;
  hasElectricalFault: boolean;
  hasActiveFire: boolean;
  windStrength: number;
}) {
  const smokeRef = useRef<THREE.InstancedMesh | null>(null);
  const darkSmokeRef = useRef<THREE.InstancedMesh | null>(null);
  const coreFlameRef = useRef<THREE.InstancedMesh | null>(null);
  const outerFlameRef = useRef<THREE.InstancedMesh | null>(null);
  const emberRef = useRef<THREE.InstancedMesh | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const smokeSeeds = useMemo(
    () =>
      Array.from({ length: SMOKE_COUNT }, (_, i) => ({
        angle: (i / SMOKE_COUNT) * Math.PI * 2 + Math.random() * 0.7,
        phase: Math.random(),
        radius: 2.0 + Math.random() * 20,
        speed: 0.2 + Math.random() * 0.42,
        size: 2.1 + Math.random() * 4.8,
      })),
    []
  );

  const darkSeeds = useMemo(
    () =>
      Array.from({ length: DARK_SMOKE_COUNT }, (_, i) => ({
        angle: (i / DARK_SMOKE_COUNT) * Math.PI * 2 + Math.random(),
        phase: Math.random(),
        radius: 1.5 + Math.random() * 12,
        speed: 0.22 + Math.random() * 0.35,
        size: 1.8 + Math.random() * 3.8,
      })),
    []
  );

  const coreSeeds = useMemo(
    () =>
      Array.from({ length: FLAME_CORE_COUNT }, () => ({
        angle: Math.random() * Math.PI * 2,
        phase: Math.random(),
        spread: Math.random() * 0.9,
        speed: 2.8 + Math.random() * 2.2,
        size: 0.7 + Math.random() * 1.1,
      })),
    []
  );

  const outerSeeds = useMemo(
    () =>
      Array.from({ length: FLAME_OUTER_COUNT }, () => ({
        angle: Math.random() * Math.PI * 2,
        phase: Math.random(),
        spread: 0.5 + Math.random() * 2.1,
        speed: 2.0 + Math.random() * 2.0,
        size: 0.9 + Math.random() * 1.8,
      })),
    []
  );

  const emberSeeds = useMemo(
    () =>
      Array.from({ length: EMBER_COUNT }, () => ({
        angle: Math.random() * Math.PI * 2,
        phase: Math.random(),
        speed: 0.9 + Math.random() * 1.9,
        radius: 1.2 + Math.random() * 8.5,
      })),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const activeSmoke = ignitionLevel > 0.05 || hasActiveFire;
    const activeFire = ignitionLevel > 0.08 || hasActiveFire;

    // 1. Massive White-Grey Rolling Steam & Pad Smoke Cloud
    if (smokeRef.current) {
      for (let i = 0; i < SMOKE_COUNT; i++) {
        const s = smokeSeeds[i];
        const life = (s.phase + t * s.speed * (0.45 + ignitionLevel * 0.95)) % 1;
        if (!activeSmoke && life > 0.2) {
          dummy.scale.set(0, 0, 0);
        } else {
          const expand = 2.0 + life * s.radius * (0.7 + ignitionLevel * 1.25);
          const x = Math.cos(s.angle) * expand + life * 6.5 * windStrength;
          const z = Math.sin(s.angle) * expand * 0.9;
          const y = 0.6 + life * (8 + ignitionLevel * 7);
          const puff = s.size * (0.45 + life * 1.45) * (1 - Math.max(0, life - 0.72) / 0.28);
          const sc = activeSmoke ? puff : puff * 0.35;
          dummy.position.set(x, y, z);
          dummy.scale.set(sc, sc * 0.68, sc);
        }
        dummy.updateMatrix();
        smokeRef.current.setMatrixAt(i, dummy.matrix);
      }
      smokeRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Rising Dark Billowing Fire Smoke Plume
    if (darkSmokeRef.current) {
      for (let i = 0; i < DARK_SMOKE_COUNT; i++) {
        const s = darkSeeds[i];
        const life = (s.phase + t * s.speed) % 1;
        if (!hasActiveFire && !hasEngineFault) {
          dummy.scale.set(0, 0, 0);
        } else {
          const x = Math.cos(s.angle) * (1.2 + life * s.radius * 0.65) + life * 5.0 * windStrength;
          const z = Math.sin(s.angle) * (1.2 + life * s.radius * 0.65);
          const y = 3.5 + life * 18;
          const sc = s.size * (0.5 + life * 1.25) * (1 - life * 0.65);
          dummy.position.set(x, y, z);
          dummy.scale.set(sc, sc * 0.85, sc);
        }
        dummy.updateMatrix();
        darkSmokeRef.current.setMatrixAt(i, dummy.matrix);
      }
      darkSmokeRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. White-Hot Inner Rocket Exhaust Core
    if (coreFlameRef.current) {
      for (let i = 0; i < FLAME_CORE_COUNT; i++) {
        const f = coreSeeds[i];
        if (!activeFire) {
          dummy.scale.set(0, 0, 0);
        } else {
          const life = (f.phase + t * f.speed) % 1;
          const r = f.spread * (0.25 + life * 0.8);
          const fy = hasActiveFire && ignitionLevel < 0.15
            ? 1.8 + life * 4.8
            : ascentY + 1.6 - life * (5.2 + ignitionLevel * 8.5);
          const sc = f.size * (0.95 + ignitionLevel * 0.9) * (1 - life * 0.7);
          dummy.position.set(Math.cos(f.angle + t * 3) * r, Math.max(0.2, fy), Math.sin(f.angle + t * 3) * r);
          dummy.scale.set(sc, sc * 2.4, sc);
        }
        dummy.updateMatrix();
        coreFlameRef.current.setMatrixAt(i, dummy.matrix);
      }
      coreFlameRef.current.instanceMatrix.needsUpdate = true;
    }

    // 4. Outer Layered Orange/Red Fire & Exhaust Expansion
    if (outerFlameRef.current) {
      for (let i = 0; i < FLAME_OUTER_COUNT; i++) {
        const f = outerSeeds[i];
        if (!activeFire) {
          dummy.scale.set(0, 0, 0);
        } else {
          const life = (f.phase + t * f.speed) % 1;
          const r = f.spread * (0.4 + life * 1.6);
          const fy = hasActiveFire && ignitionLevel < 0.15
            ? 1.5 + life * 6.4
            : ascentY + 1.2 - life * (4.8 + ignitionLevel * 7.8);
          const flicker = hasEngineFault ? 0.6 + Math.sin(t * 28 + i) * 0.38 : 1.0;
          const sc = f.size * flicker * (0.85 + ignitionLevel * 1.05) * (1 - life * 0.68);
          dummy.position.set(Math.cos(f.angle + t * 2) * r, Math.max(0.2, fy), Math.sin(f.angle + t * 2) * r);
          dummy.scale.set(sc, sc * 2.2, sc);
        }
        dummy.updateMatrix();
        outerFlameRef.current.setMatrixAt(i, dummy.matrix);
      }
      outerFlameRef.current.instanceMatrix.needsUpdate = true;
    }

    // 5. Floating Glowing Embers & Electrical Sparks
    if (emberRef.current) {
      const showEmbers = activeFire || hasElectricalFault || hasEngineFault;
      for (let i = 0; i < EMBER_COUNT; i++) {
        const e = emberSeeds[i];
        if (!showEmbers) {
          dummy.scale.set(0, 0, 0);
        } else {
          const life = (e.phase + t * e.speed) % 1;
          const sx = Math.cos(e.angle) * e.radius * life + (hasElectricalFault ? 3.5 : 0) + life * 2.5 * windStrength;
          const sz = Math.sin(e.angle) * e.radius * life;
          const sy = 1.4 + life * 14 + Math.sin(t * 6 + i) * 0.6;
          const sc = 0.28 * (1 - life * 0.78);
          dummy.position.set(sx, sy, sz);
          dummy.scale.set(sc, sc, sc);
        }
        dummy.updateMatrix();
        emberRef.current.setMatrixAt(i, dummy.matrix);
      }
      emberRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <instancedMesh ref={smokeRef} args={[undefined, undefined, SMOKE_COUNT]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.95} transparent opacity={0.58} depthWrite={false} />
      </instancedMesh>

      <instancedMesh ref={darkSmokeRef} args={[undefined, undefined, DARK_SMOKE_COUNT]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#334155" roughness={0.98} transparent opacity={0.62} depthWrite={false} />
      </instancedMesh>

      <instancedMesh ref={coreFlameRef} args={[undefined, undefined, FLAME_CORE_COUNT]}>
        <coneGeometry args={[0.85, 2.0, 7]} />
        <meshBasicMaterial color="#fef08a" transparent opacity={0.92} depthWrite={false} />
      </instancedMesh>

      <instancedMesh ref={outerFlameRef} args={[undefined, undefined, FLAME_OUTER_COUNT]}>
        <coneGeometry args={[1.05, 2.1, 7]} />
        <meshBasicMaterial color={hasActiveFire ? "#ef4444" : "#f97316"} transparent opacity={0.82} depthWrite={false} />
      </instancedMesh>

      <instancedMesh ref={emberRef} args={[undefined, undefined, EMBER_COUNT]}>
        <octahedronGeometry args={[0.85, 0]} />
        <meshBasicMaterial color="#fde047" />
      </instancedMesh>

      {(ignitionLevel > 0.08 || hasActiveFire) && (
        <pointLight
          position={[0, Math.max(2.5, ascentY + 2), 0]}
          color="#fb923c"
          intensity={28 + ignitionLevel * 45}
          distance={75}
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
    launchStep >= 12 ? 1.0 : launchStep >= 10 ? 0.65 : hasEngineFault ? 0.35 : 0.0;
  const targetAscent =
    launchStep >= 17 ? 52 : launchStep >= 14 ? 32 : launchStep >= 13 ? 18 : launchStep >= 12 ? 8 : 0;

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    ascentRef.current += (targetAscent - ascentRef.current) * (1 - Math.exp(-1.6 * dt));

    if (rocketRef.current) {
      const shake = ignitionLevel * 0.22 + (hasEngineFault ? 0.14 : 0);
      rocketRef.current.position.set(
        Math.sin(t * 42) * shake,
        ascentRef.current,
        Math.cos(t * 37) * shake
      );
    }

    if (camMode !== "free") {
      const vib = ignitionLevel * 0.16 * Math.sin(t * 35);
      const camPos: [number, number, number] =
        camMode === "pad"
          ? [24 + vib, 7 + vib, 26]
          : camMode === "tower"
          ? [11 + vib, 19 + ascentRef.current * 0.45, 17]
          : camMode === "follow"
          ? [26, 15 + ascentRef.current * 0.9, 30]
          : [48, 24 + ascentRef.current * 0.3, 48];
      camera.position.lerp(new THREE.Vector3(...camPos), 1 - Math.exp(-3.2 * dt));
      camera.lookAt(0, 9 + ascentRef.current * 0.85, 0);
    }
  });

  return (
    <group>
      {/* Concrete Launch Pad & Safety Apron */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <circleGeometry args={[72, 48]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} metalness={0.15} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[12.5, 13.8, 36]} />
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

      {/* Launch Complex Ground Support Vehicles, Floodlights & Radar Dish (CC BY 4.0) */}
      <group position={[-20, 0, -6]} rotation={[0, 1.1, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="ws_fire_truck.glb" scale={1.2} />
        </Suspense>
      </group>
      <group position={[19, 0, -8]} rotation={[0, -1.2, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="ws_fuel_tanker.glb" scale={1.25} />
        </Suspense>
      </group>
      <group position={[-14, 0, -16]} rotation={[0, 0.7, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="ws_floodlight.glb" scale={1.3} />
        </Suspense>
      </group>
      <group position={[14, 0, -17]} rotation={[0, -0.7, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="ws_floodlight.glb" scale={1.3} />
        </Suspense>
      </group>
      <group position={[-28, 0, 14]} rotation={[0, 0.9, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="ws_satellite_dish.glb" scale={1.15} />
        </Suspense>
      </group>

      {/* Upgraded Fire, Exhaust, Smoke, Steam, Dark Plume & Embers */}
      <RocketVfxCluster
        ignitionLevel={ignitionLevel}
        ascentY={ascentRef.current}
        hasEngineFault={hasEngineFault}
        hasElectricalFault={hasElectricalFault}
        hasActiveFire={hasActiveFire}
        windStrength={windStrength}
      />

      {/* Hand-drag / pinch / scroll 360° camera control */}
      <OrbitControls enableDamping dampingFactor={0.07} maxPolarAngle={Math.PI * 0.49} minDistance={8} maxDistance={110} />

      <ambientLight intensity={0.48} color="#cbd5e1" />
      <directionalLight position={[40, 60, 30]} intensity={1.9} color="#fff7ed" />
      <directionalLight position={[-30, 20, -40]} intensity={0.65} color="#38bdf8" />
    </group>
  );
}

export function LaunchVfxScene(props: LaunchVfxSceneProps) {
  return (
    <div className="w-full h-[320px] sm:h-[410px] rounded-2xl overflow-hidden border border-slate-700/70 bg-[#050914] relative">
      <Canvas camera={{ position: [24, 7, 26], fov: 48, near: 0.5, far: 400 }} dpr={[1, 1.5]}>
        <color attach="background" args={["#050a18"]} />
        <fog attach="fog" args={["#050a18", 55, 200]} />
        <LaunchRig {...props} />
      </Canvas>
      <div className="pointer-events-none absolute bottom-2 left-3 text-[10px] uppercase tracking-wider text-slate-300/80 bg-black/50 px-2.5 py-1 rounded-full">
        Drag to orbit 360° • Scroll / Pinch to zoom
      </div>
    </div>
  );
}
