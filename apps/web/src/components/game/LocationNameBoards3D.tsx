"use client";

import React from "react";
import { Html } from "@react-three/drei";
import { DistanceCull } from "./DistanceCull";
import { GlbModel } from "./GlbModel";

interface BoardSpec {
  id: string;
  label: string;
  pos: [number, number, number];
  rotY?: number;
  color: string;
}

const NAME_BOARDS: BoardSpec[] = [
  { id: "nb_kitchen", label: "PAATI'S KITCHEN", pos: [-6, 0, -5], rotY: 0.25, color: "#facc15" },
  { id: "nb_greenhouse", label: "LUNAR GREENHOUSE", pos: [14, 0, -2], rotY: -0.3, color: "#4ade80" },
  { id: "nb_lab", label: "SCI-FI LAB", pos: [-14, 0, -2], rotY: 0.35, color: "#38bdf8" },
  { id: "nb_mega_gh", label: "MEGA GREENHOUSE", pos: [28, 0, -20], rotY: -0.4, color: "#22c55e" },
  { id: "nb_crystal", label: "CRYSTAL CAVERNS", pos: [-80, 0, -48], rotY: 0.4, color: "#22d3ee" },
  { id: "nb_hive", label: "ALIEN HIVE", pos: [80, 0, 48], rotY: -0.5, color: "#d946ef" },
  { id: "nb_temple", label: "ANCIENT TEMPLE", pos: [-74, 0, 62], rotY: 0.5, color: "#eab308" },
  { id: "nb_gold_mine", label: "GOLD MINE", pos: [-114, 0, 12], rotY: 0.2, color: "#f59e0b" },
];

/**
 * Physical 3D Game Name Boards using the user's uploaded `name_board_for_prinu.glb`.
 * Replaces noisy overlapping floating sky labels with crisp grounded signboards!
 */
function LocationNameBoards3DInner() {
  return (
    <group>
      {NAME_BOARDS.map((b) => (
        <DistanceCull key={b.id} center={b.pos} maxDist={95}>
          <group position={b.pos} rotation={[0, b.rotY ?? 0, 0]}>
            <GlbModel file="name_board_for_prinu.glb" />
            <Html
              position={[0, 2.55, 0.28]}
              center
              distanceFactor={16}
              zIndexRange={[4, 0]}
              style={{ pointerEvents: "none" }}
            >
              <span
                className="font-display font-bold uppercase tracking-widest text-[8px] whitespace-nowrap select-none"
                style={{
                  color: b.color,
                  textShadow: "0 1px 6px rgba(0,0,0,0.95), 0 0 10px rgba(0,0,0,0.8)",
                }}
              >
                {b.label}
              </span>
            </Html>
          </group>
        </DistanceCull>
      ))}
    </group>
  );
}

export const LocationNameBoards3D = React.memo(LocationNameBoards3DInner);
