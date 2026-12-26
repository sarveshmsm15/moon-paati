"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, useAnimations, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { getAssetPath } from "@/lib/assetPath";
import { GlbModel } from "./GlbModel";

// 8 Brand-New Wide-Open Outer-Ring Lunar Cities & Major Districts (spread for 2400m×2400m Moon!)
export const NEO_TOKYO_POS: [number, number, number] = [0, 0, -790];
export const CITADEL_POS: [number, number, number] = [0, 0, 810];
export const SPACEPORT_POS: [number, number, number] = [-350, 0, -800];
export const CASTLE_POS: [number, number, number] = [360, 0, -790];
export const STADIUM_POS: [number, number, number] = [830, 0, -210];
export const MINING_POS: [number, number, number] = [-830, 0, 210];
export const LIGHTHOUSE_POS: [number, number, number] = [530, 0, 660];
export const ARCTIC_POS: [number, number, number] = [-350, 0, 800];

function AnimatedGlb({ file, scale = 1, clipHint }: { file: string; scale?: number; clipHint?: RegExp }) {
  const url = getAssetPath(`/models/${file}`);
  const { scene, animations } = useGLTF(url);
  const ref = useRef<THREE.Group>(null);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const { actions, names } = useAnimations(animations, ref);
  useEffect(() => {
    if (!names.length) return;
    const clip = (clipHint && names.find((n) => clipHint.test(n))) || names[0];
    const act = actions[clip];
    act?.reset().fadeIn(0.2).play();
    return () => {
      act?.fadeOut(0.15);
    };
  }, [actions, names, clipHint]);
  return (
    <group ref={ref} scale={scale}>
      <primitive object={cloned} />
    </group>
  );
}

function DistrictPlaza({
  pos,
  radius,
  floorColor,
  ringColor,
  emissiveColor,
  label,
  labelBg,
  labelText,
  labelY = 26,
  children,
}: {
  pos: [number, number, number];
  radius: number;
  floorColor: string;
  ringColor: string;
  emissiveColor: string;
  label: string;
  labelBg: string;
  labelText: string;
  labelY?: number;
  children: React.ReactNode;
}) {
  return (
    <group position={pos}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[radius, radius + 2.6, 0.14, 48]} />
        <meshStandardMaterial color={floorColor} roughness={0.72} metalness={0.28} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius - 0.2, 0.28, 8, 64]} />
        <meshStandardMaterial color={ringColor} emissive={emissiveColor} emissiveIntensity={1.35} />
      </mesh>
      {children}
      <Html position={[0, labelY, 0]} center zIndexRange={[10, 0]}>
        <div
          className="px-3.5 py-1 border-2 rounded-full text-xs font-display font-bold uppercase whitespace-nowrap shadow-xl pointer-events-none"
          style={{ backgroundColor: labelBg, borderColor: ringColor, color: labelText }}
        >
          {label}
        </div>
      </Html>
    </group>
  );
}

function NeoTokyoCity3DInner() {
  return (
    <DistrictPlaza
      pos={NEO_TOKYO_POS}
      radius={48}
      floorColor="#0F172A"
      ringColor="#38BDF8"
      emissiveColor="#0284C7"
      label="NEO-LUNAR METROPOLIS • N"
      labelBg="rgba(8,47,73,0.92)"
      labelText="#7DD3FC"
      labelY={29}
    >
      <group position={[0, 0.14, -4]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_city_neo_tokyo.glb" />
        </Suspense>
      </group>
      <group position={[-12, 0.14, 24]} rotation={[0, 0.3, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_holo_sign.glb" />
        </Suspense>
      </group>
      <group position={[12, 0.14, 24]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_plaza_fountain.glb" />
        </Suspense>
      </group>
      <group position={[0, 0.14, 28]} rotation={[0, 0.7, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_supercar.glb" />
        </Suspense>
      </group>
      <group position={[-6, 0.14, 20]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_vending_machine.glb" />
        </Suspense>
      </group>
      {[-22, 22].map((lx) => (
        <group key={lx} position={[lx, 0.14, 18]}>
          <Suspense fallback={null}>
            <GlbModel file="sf_lantern_post.glb" />
          </Suspense>
        </group>
      ))}
    </DistrictPlaza>
  );
}

function DesertCitadel3DInner() {
  return (
    <DistrictPlaza
      pos={CITADEL_POS}
      radius={44}
      floorColor="#5C442B"
      ringColor="#FBBF24"
      emissiveColor="#B45309"
      label="ANCIENT CITADEL RUINS • S"
      labelBg="rgba(69,26,3,0.92)"
      labelText="#FDE68A"
      labelY={34}
    >
      <group position={[0, 0.14, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_city_citadel.glb" />
        </Suspense>
      </group>
      <group position={[22, 0.14, -14]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_crystal_monolith.glb" />
        </Suspense>
      </group>
      <group position={[-18, 0.14, 18]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_plaza_fountain.glb" scale={0.75} />
        </Suspense>
      </group>
    </DistrictPlaza>
  );
}

function SpaceportBase3DInner() {
  const vtolRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!vtolRef.current) return;
    const t = clock.getElapsedTime();
    vtolRef.current.position.set(
      Math.cos(t * 0.28) * 26,
      20 + Math.sin(t * 1.4) * 1.6,
      Math.sin(t * 0.28) * 26
    );
    vtolRef.current.rotation.y = -t * 0.28;
  });

  return (
    <DistrictPlaza
      pos={SPACEPORT_POS}
      radius={44}
      floorColor="#1E293B"
      ringColor="#F97316"
      emissiveColor="#C2410C"
      label="LUNAR SPACEPORT • NNW"
      labelBg="rgba(67,20,7,0.92)"
      labelText="#FED7AA"
      labelY={32}
    >
      <group position={[0, 0.14, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_city_spaceport.glb" />
        </Suspense>
      </group>
      <group position={[-18, 0.14, -12]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_rocket.glb" />
        </Suspense>
      </group>
      <group ref={vtolRef}>
        <Suspense fallback={null}>
          <GlbModel file="sf_vtol_heli.glb" />
        </Suspense>
      </group>
    </DistrictPlaza>
  );
}

function FantasyCastle3DInner() {
  const birdRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!birdRef.current) return;
    const t = clock.getElapsedTime();
    birdRef.current.position.set(
      Math.cos(t * 0.42) * 28,
      22 + Math.sin(t * 1.6) * 2.5,
      Math.sin(t * 0.42) * 28
    );
    birdRef.current.rotation.y = -t * 0.42 + Math.PI / 2;
  });

  return (
    <DistrictPlaza
      pos={CASTLE_POS}
      radius={46}
      floorColor="#1E293B"
      ringColor="#A78BFA"
      emissiveColor="#6D28D9"
      label="SKYHOLD CASTLE • NNE"
      labelBg="rgba(46,16,101,0.92)"
      labelText="#DDD6FE"
      labelY={30}
    >
      <group position={[0, 0.14, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_city_castle.glb" />
        </Suspense>
      </group>
      <group ref={birdRef}>
        <Suspense fallback={null}>
          <AnimatedGlb file="sf_dragon.glb" scale={1.1} />
        </Suspense>
      </group>
    </DistrictPlaza>
  );
}

function DomeStadium3DInner() {
  return (
    <DistrictPlaza
      pos={STADIUM_POS}
      radius={44}
      floorColor="#0F172A"
      ringColor="#22D3EE"
      emissiveColor="#0891B2"
      label="STAR DOME STADIUM • ENE"
      labelBg="rgba(8,51,68,0.92)"
      labelText="#A5F3FC"
      labelY={34}
    >
      <group position={[0, 0.14, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_city_stadium.glb" />
        </Suspense>
      </group>
      {[-34, 34].map((tx) => (
        <group key={tx} position={[tx, 0.14, -18]}>
          <Suspense fallback={null}>
            <AnimatedGlb file="sf_wind_turbine.glb" />
          </Suspense>
        </group>
      ))}
    </DistrictPlaza>
  );
}

function MiningOutpost3DInner() {
  return (
    <DistrictPlaza
      pos={MINING_POS}
      radius={44}
      floorColor="#27272A"
      ringColor="#FACC15"
      emissiveColor="#CA8A04"
      label="TITAN MINING OUTPOST • WSW"
      labelBg="rgba(66,32,6,0.92)"
      labelText="#FEF08A"
      labelY={31}
    >
      <group position={[0, 0.14, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_city_mining.glb" />
        </Suspense>
      </group>
      <group position={[20, 0.14, 18]} rotation={[0, -0.7, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_giant_mech.glb" />
        </Suspense>
      </group>
      <group position={[-18, 0.14, 24]} rotation={[0, 0.4, 0]}>
        <Suspense fallback={null}>
          <AnimatedGlb file="sf_scifi_arch.glb" />
        </Suspense>
      </group>
    </DistrictPlaza>
  );
}

function LighthouseHarbor3DInner() {
  return (
    <DistrictPlaza
      pos={LIGHTHOUSE_POS}
      radius={38}
      floorColor="#0C4A6E"
      ringColor="#67E8F9"
      emissiveColor="#06B6D4"
      label="LIGHTHOUSE HARBOR • SSE"
      labelBg="rgba(8,51,68,0.92)"
      labelText="#CFFAFE"
      labelY={28}
    >
      <group position={[0, 0.14, 0]}>
        <Suspense fallback={null}>
          <AnimatedGlb file="sf_city_lighthouse.glb" />
        </Suspense>
      </group>
    </DistrictPlaza>
  );
}

function ArcticStation3DInner() {
  return (
    <DistrictPlaza
      pos={ARCTIC_POS}
      radius={40}
      floorColor="#CBD5E1"
      ringColor="#93C5FD"
      emissiveColor="#2563EB"
      label="ARCTIC RESEARCH BASE • SSW"
      labelBg="rgba(23,37,84,0.92)"
      labelText="#DBEAFE"
      labelY={30}
    >
      <group position={[0, 0.14, 0]}>
        <Suspense fallback={null}>
          <AnimatedGlb file="sf_city_arctic.glb" />
        </Suspense>
      </group>
      <group position={[24, 0.14, 12]}>
        <Suspense fallback={null}>
          <AnimatedGlb file="sf_wind_turbine.glb" scale={0.85} />
        </Suspense>
      </group>
    </DistrictPlaza>
  );
}

export const NeoTokyoCity3D = React.memo(NeoTokyoCity3DInner);
export const DesertCitadel3D = React.memo(DesertCitadel3DInner);
export const SpaceportBase3D = React.memo(SpaceportBase3DInner);
export const FantasyCastle3D = React.memo(FantasyCastle3DInner);
export const DomeStadium3D = React.memo(DomeStadium3DInner);
export const MiningOutpost3D = React.memo(MiningOutpost3DInner);
export const LighthouseHarbor3D = React.memo(LighthouseHarbor3DInner);
export const ArcticStation3D = React.memo(ArcticStation3DInner);
