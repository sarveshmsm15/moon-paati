"use client";

import React from "react";
import { LUNAR_RACE_TRACK } from "@moon-paati/game-core";
import { DistanceCull } from "./DistanceCull";
import { GlbModel } from "./GlbModel";

/**
 * Milestone 8: Lightweight 3D Lunar Vehicle Racing Circuit with 6 glowing checkpoint gates.
 * Uses verified CC0 Kenney modular gates (km_gate.glb) wrapped in <DistanceCull>.
 */
function RaceTrack3DInner() {
  return (
    <group>
      {LUNAR_RACE_TRACK.map((cp) => (
        <DistanceCull key={cp.id} center={cp.pos} maxDist={220}>
          <group position={cp.pos}>
            <GlbModel file="km_gate.glb" scale={2.1} />
            <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[3.4, 4.0, 24]} />
              <meshBasicMaterial color={cp.color} transparent opacity={0.78} side={2} />
            </mesh>
          </group>
        </DistanceCull>
      ))}
    </group>
  );
}

export const RaceTrack3D = React.memo(RaceTrack3DInner);
