"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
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
  { id: "nb_kitchen", label: "PAATI'S KITCHEN", pos: [-8.2, 0, -2.5], rotY: 0.42, color: "#facc15" },
  { id: "nb_greenhouse", label: "LUNAR GREENHOUSE", pos: [14.5, 0, -1.5], rotY: -0.35, color: "#4ade80" },
  { id: "nb_lab", label: "SCI-FI LAB", pos: [-14.5, 0, -1.5], rotY: 0.35, color: "#38bdf8" },
  { id: "nb_mega_gh", label: "MEGA GREENHOUSE", pos: [28, 0, -20], rotY: -0.4, color: "#22c55e" },
  { id: "nb_crystal", label: "CRYSTAL CAVERNS", pos: [-80, 0, -48], rotY: 0.4, color: "#22d3ee" },
  { id: "nb_hive", label: "ALIEN HIVE", pos: [80, 0, 48], rotY: -0.5, color: "#d946ef" },
  { id: "nb_temple", label: "ANCIENT TEMPLE", pos: [-74, 0, 62], rotY: 0.5, color: "#eab308" },
  { id: "nb_gold_mine", label: "GOLD MINE", pos: [-114, 0, 12], rotY: 0.2, color: "#f59e0b" },
];

function NameBoardPlate({ label, color }: { label: string; color: string }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#080d1a";
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = color;
      ctx.lineWidth = 8;
      ctx.strokeRect(8, 8, 496, 112);
      ctx.fillStyle = color;
      ctx.font = "bold 40px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 256, 66);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [label, color]);

  return (
    <mesh position={[0, 2.35, 0.24]}>
      <planeGeometry args={[2.55, 0.64]} />
      <meshStandardMaterial
        map={texture}
        emissiveMap={texture}
        emissive="#ffffff"
        emissiveIntensity={0.35}
        side={THREE.DoubleSide}
        roughness={0.35}
      />
    </mesh>
  );
}

/**
 * Physical 3D Game Name Boards using the user's uploaded `name_board_for_prinu.glb`
 * with real 3D CanvasTexture nameplates attached right onto the board (zero floating HTML!).
 */
function LocationNameBoards3DInner() {
  return (
    <group>
      {NAME_BOARDS.map((b) => (
        <DistanceCull key={b.id} center={b.pos} maxDist={95}>
          <group position={b.pos} rotation={[0, b.rotY ?? 0, 0]} scale={0.72}>
            <GlbModel file="name_board_for_prinu.glb" />
            <NameBoardPlate label={b.label} color={b.color} />
          </group>
        </DistanceCull>
      ))}
    </group>
  );
}

export const LocationNameBoards3D = React.memo(LocationNameBoards3DInner);
