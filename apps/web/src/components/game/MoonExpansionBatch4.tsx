"use client";

import React, { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { DistanceCull } from "./DistanceCull";
import { GlbModel } from "./GlbModel";

/**
 * Batch 4 CC BY 4.0 Sketchfab Expansion (16 verified models):
 * Orbiting Chandrayaan-2 & UFO fleet, futuristic skyscrapers, glowing obelisks,
 * sci-fi bridge/lamps/benches, bonsai garden, alien plant, and Paati's coffee props.
 */
function MoonExpansionBatch4Inner() {
  const chandrayaanRef = useRef<Group>(null);
  const ufoARef = useRef<Group>(null);
  const ufoBRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (chandrayaanRef.current) {
      chandrayaanRef.current.position.set(
        Math.cos(t * 0.12 + 0.8) * 108,
        34 + Math.sin(t * 0.35) * 3,
        Math.sin(t * 0.12 + 0.8) * 108
      );
      chandrayaanRef.current.rotation.y = -t * 0.12;
    }
    if (ufoARef.current) {
      ufoARef.current.position.set(
        Math.cos(-t * 0.28 + 1.4) * 58,
        19 + Math.sin(t * 1.1) * 2.5,
        Math.sin(-t * 0.28 + 1.4) * 58
      );
      ufoARef.current.rotation.y = t * 1.2;
    }
    if (ufoBRef.current) {
      ufoBRef.current.position.set(
        Math.cos(t * 0.19 + 4.2) * 74,
        24 + Math.cos(t * 0.8) * 2.8,
        Math.sin(t * 0.19 + 4.2) * 74
      );
      ufoBRef.current.rotation.y = -t * 1.5;
    }
  });

  return (
    <group>
      {/* Orbiting Chandrayaan-2 & Dual UFO Fleet */}
      <group ref={chandrayaanRef}>
        <Suspense fallback={null}><GlbModel file="se4_chandrayaan2.glb" scale={1.4} /></Suspense>
      </group>
      <group ref={ufoARef}>
        <Suspense fallback={null}><GlbModel file="se4_ufo_lp.glb" scale={1.35} /></Suspense>
      </group>
      <group ref={ufoBRef}>
        <Suspense fallback={null}><GlbModel file="se4_bob_ufo.glb" scale={1.4} /></Suspense>
      </group>

      {/* UFO Diorama, Towers, Obelisks & Architectural Props */}
      <DistanceCull center={[88, 0, -68]} maxDist={220}>
        <group position={[88, 0, -68]}>
          <Suspense fallback={null}><GlbModel file="se4_ufo_scene.glb" scale={1.8} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-92, 0, -34]} maxDist={220}>
        <group position={[-92, 0, -34]}>
          <Suspense fallback={null}><GlbModel file="se4_scifi_buildings.glb" scale={1.8} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[98, 0, 42]} maxDist={240}>
        <group position={[98, 0, 42]}>
          <Suspense fallback={null}><GlbModel file="se4_scifi_tower.glb" scale={2.1} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[24, 0, -34]} maxDist={140}>
        <group position={[24, 0, -34]}>
          <Suspense fallback={null}><GlbModel file="se4_alien_plant.glb" scale={1.25} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-16, 0, -24]} maxDist={140}>
        <group position={[-16, 0, -24]}>
          <Suspense fallback={null}><GlbModel file="se4_bonsai_garden.glb" scale={1.35} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[10, 0, 8]} maxDist={120}>
        <group position={[10, 0, 8]}>
          <Suspense fallback={null}><GlbModel file="se4_scifi_lamp.glb" scale={1.1} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-10, 0, 8]} maxDist={120}>
        <group position={[-10, 0, 8]}>
          <Suspense fallback={null}><GlbModel file="se4_street_lamp.glb" scale={1.15} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[0, 0, 32]} maxDist={160}>
        <group position={[0, 0, 32]}>
          <Suspense fallback={null}><GlbModel file="se4_scifi_bridge.glb" scale={1.4} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[7, 0, -9]} maxDist={120}>
        <group position={[7, 0, -9]}>
          <Suspense fallback={null}><GlbModel file="se4_scifi_benches.glb" scale={1.0} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-46, 0, 36]} maxDist={180}>
        <group position={[-46, 0, 36]}>
          <Suspense fallback={null}><GlbModel file="se4_obelisk.glb" scale={1.6} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[46, 0, -48]} maxDist={180}>
        <group position={[46, 0, -48]}>
          <Suspense fallback={null}><GlbModel file="se4_rune_obelisk.glb" scale={1.7} /></Suspense>
        </group>
      </DistanceCull>

      {/* Paati's Kitchen Coffee & Breakfast Props */}
      <DistanceCull center={[2.2, 0.92, -7.8]} maxDist={60}>
        <group position={[2.2, 0.92, -7.8]}>
          <Suspense fallback={null}><GlbModel file="se4_coffee_cups.glb" scale={0.45} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-2.2, 0.92, -7.8]} maxDist={60}>
        <group position={[-2.2, 0.92, -7.8]}>
          <Suspense fallback={null}><GlbModel file="se4_cereal_coffee.glb" scale={0.5} /></Suspense>
        </group>
      </DistanceCull>
    </group>
  );
}

export const MoonExpansionBatch4 = React.memo(MoonExpansionBatch4Inner);
