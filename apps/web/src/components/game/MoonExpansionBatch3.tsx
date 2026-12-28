"use client";

import React, { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { DistanceCull } from "./DistanceCull";
import { GlbModel } from "./GlbModel";

/**
 * Batch 3 CC BY 4.0 Sketchfab Expansion:
 * Floating orbiting fighters, glowing jellyfish, hover-cars, hover-van, floating island,
 * observatory, robot dogs, generators, vending machine & supply crate spread across the Moon.
 */
function MoonExpansionBatch3Inner() {
  const fighterRef = useRef<Group>(null);
  const jetRef = useRef<Group>(null);
  const jellyARef = useRef<Group>(null);
  const jellyBRef = useRef<Group>(null);
  const islandRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (fighterRef.current) {
      fighterRef.current.position.set(Math.cos(t * 0.22 + 1.0) * 68, 22 + Math.sin(t * 0.7) * 3, Math.sin(t * 0.22 + 1.0) * 68);
      fighterRef.current.rotation.y = -t * 0.22;
    }
    if (jetRef.current) {
      jetRef.current.position.set(Math.cos(-t * 0.26 + 3.6) * 86, 30 + Math.cos(t * 0.6) * 4, Math.sin(-t * 0.26 + 3.6) * 86);
      jetRef.current.rotation.y = t * 0.26;
    }
    if (jellyARef.current) {
      jellyARef.current.position.y = 8.5 + Math.sin(t * 1.1) * 1.8;
      jellyARef.current.rotation.y = t * 0.25;
    }
    if (jellyBRef.current) {
      jellyBRef.current.position.y = 11.0 + Math.cos(t * 0.9) * 2.2;
      jellyBRef.current.rotation.y = -t * 0.2;
    }
    if (islandRef.current) {
      islandRef.current.position.y = 26 + Math.sin(t * 0.35) * 1.4;
      islandRef.current.rotation.y = t * 0.04;
    }
  });

  return (
    <group>
      {/* Floating / Orbiting Aerial Vehicles & Alien Sky Creatures */}
      <group ref={fighterRef}>
        <Suspense fallback={null}><GlbModel file="se3_space_fighter.glb" scale={1.35} /></Suspense>
      </group>
      <group ref={jetRef}>
        <Suspense fallback={null}><GlbModel file="se3_jet_fighter.glb" scale={1.3} /></Suspense>
      </group>
      <group ref={jellyARef} position={[-28, 8.5, -42]}>
        <Suspense fallback={null}><GlbModel file="se3_blue_jellyfish.glb" scale={1.3} /></Suspense>
      </group>
      <group ref={jellyBRef} position={[38, 11.0, 22]}>
        <Suspense fallback={null}><GlbModel file="se3_jellyfish.glb" scale={1.2} /></Suspense>
      </group>
      <group ref={islandRef} position={[-82, 26, -72]}>
        <Suspense fallback={null}><GlbModel file="se3_floating_island.glb" scale={2.4} /></Suspense>
      </group>

      {/* Surface Vehicles, Observatory, Ecosystem Bots & Outpost Props */}
      <DistanceCull center={[16, 0, 12]} maxDist={140}>
        <group position={[16, 0, 12]} rotation={[0, -0.7, 0]}>
          <Suspense fallback={null}><GlbModel file="se3_hover_car.glb" scale={1.2} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-18, 0, 10]} maxDist={140}>
        <group position={[-18, 0, 10]} rotation={[0, 0.9, 0]}>
          <Suspense fallback={null}><GlbModel file="se3_hover_car_pro.glb" scale={1.25} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[32, 0, -6]} maxDist={150}>
        <group position={[32, 0, -6]} rotation={[0, -1.2, 0]}>
          <Suspense fallback={null}><GlbModel file="se3_hover_van.glb" scale={1.35} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-68, 0, 48]} maxDist={220}>
        <group position={[-68, 0, 48]} rotation={[0, 0.5, 0]}>
          <Suspense fallback={null}><GlbModel file="se3_observatory.glb" scale={1.5} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[11, 0, -4]} maxDist={120}>
        <group position={[11, 0, -4]} rotation={[0, -0.5, 0]}>
          <Suspense fallback={null}><GlbModel file="se3_vending_machine.glb" scale={1.05} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-32, 0, -16]} maxDist={150}>
        <group position={[-32, 0, -16]}>
          <Suspense fallback={null}><GlbModel file="se3_generator_a.glb" scale={1.2} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[40, 0, 18]} maxDist={150}>
        <group position={[40, 0, 18]} rotation={[0, 0.8, 0]}>
          <Suspense fallback={null}><GlbModel file="se3_generator_b.glb" scale={1.2} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-8, 0, 26]} maxDist={130}>
        <group position={[-8, 0, 26]} rotation={[0, 0.3, 0]}>
          <Suspense fallback={null}><GlbModel file="se3_robot_pack.glb" scale={1.05} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[6, 0, 16]} maxDist={130}>
        <group position={[6, 0, 16]} rotation={[0, -0.8, 0]}>
          <Suspense fallback={null}><GlbModel file="se3_spot_mini.glb" scale={1.05} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-12, 0, 18]} maxDist={120}>
        <group position={[-12, 0, 18]}>
          <Suspense fallback={null}><GlbModel file="se2_lp_crate.glb" scale={1.15} /></Suspense>
        </group>
      </DistanceCull>
    </group>
  );
}

export const MoonExpansionBatch3 = React.memo(MoonExpansionBatch3Inner);
