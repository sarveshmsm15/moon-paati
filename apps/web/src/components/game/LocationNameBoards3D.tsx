"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { DistanceCull } from "./DistanceCull";

interface BoardSpec {
  id: string;
  label: string;
  pos: [number, number, number];
  rotY?: number;
  color: string;
}

const NAME_BOARDS: BoardSpec[] = [
  { id: "nb_kitchen", label: "PAATI'S KITCHEN", pos: [-6.8, 0, -3.2], rotY: 0.35, color: "#facc15" },
  { id: "nb_greenhouse", label: "LUNAR GREENHOUSE", pos: [14.2, 0, -1.8], rotY: -0.35, color: "#4ade80" },
  { id: "nb_lab", label: "SCI-FI LAB", pos: [-14.2, 0, -1.8], rotY: 0.35, color: "#38bdf8" },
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
      ctx.fillStyle = "#060b16";
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = color;
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, 496, 112);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 40px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 256, 65);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [label, color]);

  return (
    <group>
      {/* Compact dual slim metal stand posts */}
      <mesh position={[-0.68, 0.72, 0]}>
        <cylinderGeometry args={[0.032, 0.04, 1.44, 8]} />
        <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[0.68, 0.72, 0]}>
        <cylinderGeometry args={[0.032, 0.04, 1.44, 8]} />
        <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.3} />
      </mesh>
      {/* Slim dark housing box */}
      <mesh position={[0, 1.38, 0]}>
        <boxGeometry args={[1.92, 0.5, 0.08]} />
        <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Front & back clean location nameplate (NO external Kulangara plaque!) */}
      <mesh position={[0, 1.38, 0.045]}>
        <planeGeometry args={[1.82, 0.44]} />
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive="#ffffff"
          emissiveIntensity={0.42}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, 1.38, -0.045]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.82, 0.44]} />
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive="#ffffff"
          emissiveIntensity={0.42}
          roughness={0.35}
        />
      </mesh>
      {/* Subtle colored top accent bar */}
      <mesh position={[0, 1.64, 0]}>
        <boxGeometry args={[1.94, 0.035, 0.1]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
}

/**
 * Compact, sleek 3D metallic location signboards showing ONLY the actual location names
 * (completely replaced the oversized `name_board_for_prinu.glb` plaque).
 */
function LocationNameBoards3DInner() {
  return (
    <group>
      {NAME_BOARDS.map((b) => (
        <DistanceCull key={b.id} center={b.pos} maxDist={95}>
          <group position={b.pos} rotation={[0, b.rotY ?? 0, 0]}>
            <NameBoardPlate label={b.label} color={b.color} />
          </group>
        </DistanceCull>
      ))}
    </group>
  );
}

export const LocationNameBoards3D = React.memo(LocationNameBoards3DInner);
