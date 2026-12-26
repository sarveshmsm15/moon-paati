"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Html, useAnimations, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { getAssetPath } from "@/lib/assetPath";
import { GlbModel } from "./GlbModel";

// 10 Brand-New Far-Frontier Cities & Mega-Landmarks (spread across r = 980–1140m!)
export const ACROPOLIS_POS: [number, number, number] = [-770, 0, -710];
export const STEAMPUNK_POS: [number, number, number] = [980, 0, -530];
export const SKY_ISLAND_POS: [number, number, number] = [1060, 0, 110];
export const PYRAMID_POS: [number, number, number] = [930, 0, 630];
export const CARGO_PORT_POS: [number, number, number] = [-1060, 0, -50];
export const SOLAR_FARM_POS: [number, number, number] = [-960, 0, 570];
export const WINDMILL_POS: [number, number, number] = [-540, 0, 960];
export const BIODOME_POS: [number, number, number] = [290, 0, 1040];
export const CATHEDRAL_POS: [number, number, number] = [300, 0, -1060];
export const NEON_MARKET_POS: [number, number, number] = [-310, 0, -1060];

// 10 Unique Roadside Journey Landmarks placed along corridors between cities!
export const ROADSIDE_LANDMARKS: Array<{
  id: string;
  pos: [number, number, number];
  file: string;
  name: string;
  shortName: string;
  color: string;
  scale?: number;
  rotY?: number;
  animated?: boolean;
}> = [
  { id: "road_obelisk", pos: [-490, 0, -530], file: "sf_road_obelisk.glb", name: "OBELISK OF XULAZAR", shortName: "Xulazar Obelisk", color: "#C084FC", animated: true },
  { id: "road_radar", pos: [540, 0, -640], file: "sf_road_radar_dish.glb", name: "DEEP-SPACE RADAR", shortName: "Radar Array", color: "#7DD3FC" },
  { id: "road_bridge", pos: [0, 0, -560], file: "sf_road_bridge.glb", name: "NORTH GATE BRIDGE", shortName: "North Bridge", color: "#CBD5E1", rotY: Math.PI / 2 },
  { id: "road_wreck", pos: [610, 0, 40], file: "sf_road_wreck.glb", name: "CRASHED UFO SITE", shortName: "Crashed UFO", color: "#86EFAC" },
  { id: "road_shroom", pos: [-560, 0, 290], file: "sf_road_giant_shroom.glb", name: "GLOWING SHROOM GROVE", shortName: "Shroom Grove", color: "#F472B6", scale: 1.5 },
  { id: "road_colossus", pos: [470, 0, 520], file: "sf_road_colossus.glb", name: "ANCIENT COLOSSUS", shortName: "Colossus Statue", color: "#FCD34D" },
  { id: "road_camp", pos: [-260, 0, 560], file: "sf_road_camp.glb", name: "EXPEDITION BASE CAMP", shortName: "Base Camp", color: "#FDBA74" },
  { id: "road_fuel", pos: [0, 0, 600], file: "sf_road_fuel_bay.glb", name: "BIOFUEL REST STOP", shortName: "Fuel Station", color: "#38BDF8" },
  { id: "road_canyon", pos: [-660, 0, -40], file: "sf_road_canyon_arch.glb", name: "DESERT CACTUS PASS", shortName: "Cactus Pass", color: "#A3E635", scale: 1.4 },
  { id: "road_pylon", pos: [610, 0, -340], file: "sf_road_pylon.glb", name: "HIGHWAY BEACON PYLON", shortName: "Beacon Pylon", color: "#FFE71C" },
];

function AnimatedGlb({ file, scale = 1 }: { file: string; scale?: number }) {
  const url = getAssetPath(`/models/${file}`);
  const { scene, animations } = useGLTF(url);
  const ref = useRef<THREE.Group>(null);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const { actions, names } = useAnimations(animations, ref);
  useEffect(() => {
    if (!names.length) return;
    const act = actions[names[0]];
    act?.reset().fadeIn(0.2).play();
    return () => {
      act?.fadeOut(0.15);
    };
  }, [actions, names]);
  return (
    <group ref={ref} scale={scale}>
      <primitive object={cloned} />
    </group>
  );
}

function FrontierPlaza({
  pos,
  radius,
  floorColor,
  ringColor,
  emissiveColor,
  label,
  labelBg,
  labelText,
  labelY = 30,
  file,
  animated = false,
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
  file: string;
  animated?: boolean;
}) {
  return (
    <group position={pos}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[radius, radius + 2.8, 0.14, 48]} />
        <meshStandardMaterial color={floorColor} roughness={0.76} metalness={0.22} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius - 0.25, 0.3, 8, 64]} />
        <meshStandardMaterial color={ringColor} emissive={emissiveColor} emissiveIntensity={1.3} />
      </mesh>
      <group position={[0, 0.14, 0]}>
        <Suspense fallback={null}>
          {animated ? <AnimatedGlb file={file} /> : <GlbModel file={file} />}
        </Suspense>
      </group>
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

export const AcropolisCity3D = React.memo(() => (
  <FrontierPlaza
    pos={ACROPOLIS_POS}
    radius={48}
    floorColor="#3F3B34"
    ringColor="#FDE68A"
    emissiveColor="#B45309"
    label="ACROPOLIS PARTHENON • NW"
    labelBg="rgba(41,37,36,0.92)"
    labelText="#FEF3C7"
    labelY={22}
    file="sf_city_acropolis.glb"
  />
));

export const SteampunkCity3D = React.memo(() => (
  <FrontierPlaza
    pos={STEAMPUNK_POS}
    radius={36}
    floorColor="#3B2314"
    ringColor="#FB923C"
    emissiveColor="#C2410C"
    label="STEAMPUNK MANOR • NE"
    labelBg="rgba(67,20,7,0.92)"
    labelText="#FED7AA"
    labelY={33}
    file="sf_city_steampunk.glb"
  />
));

export const SkyIslandCity3D = React.memo(() => (
  <FrontierPlaza
    pos={SKY_ISLAND_POS}
    radius={42}
    floorColor="#1E293B"
    ringColor="#38BDF8"
    emissiveColor="#0284C7"
    label="CLOUD STATION • FAR E"
    labelBg="rgba(8,47,73,0.92)"
    labelText="#BAE6FD"
    labelY={42}
    file="sf_city_sky_island.glb"
    animated
  />
));

export const MayanPyramidCity3D = React.memo(() => (
  <FrontierPlaza
    pos={PYRAMID_POS}
    radius={46}
    floorColor="#4A3728"
    ringColor="#F59E0B"
    emissiveColor="#B45309"
    label="MAYAN PYRAMID • SE"
    labelBg="rgba(69,26,3,0.92)"
    labelText="#FDE68A"
    labelY={48}
    file="sf_city_pyramid.glb"
  />
));

export const CargoPortCity3D = React.memo(() => (
  <FrontierPlaza
    pos={CARGO_PORT_POS}
    radius={46}
    floorColor="#0F172A"
    ringColor="#22D3EE"
    emissiveColor="#0891B2"
    label="CARGO HARBOR PORT • FAR W"
    labelBg="rgba(8,51,68,0.92)"
    labelText="#CFFAFE"
    labelY={24}
    file="sf_city_cargo_port.glb"
  />
));

export const SolarFarmCity3D = React.memo(() => (
  <FrontierPlaza
    pos={SOLAR_FARM_POS}
    radius={36}
    floorColor="#172554"
    ringColor="#60A5FA"
    emissiveColor="#2563EB"
    label="SOLAR ENERGY ARRAY • SW"
    labelBg="rgba(23,37,84,0.92)"
    labelText="#DBEAFE"
    labelY={21}
    file="sf_city_solar_farm.glb"
  />
));

export const WindmillVillage3D = React.memo(() => (
  <FrontierPlaza
    pos={WINDMILL_POS}
    radius={36}
    floorColor="#14532D"
    ringColor="#86EFAC"
    emissiveColor="#15803D"
    label="WINDMILL VILLAGE • SSW"
    labelBg="rgba(5,46,22,0.92)"
    labelText="#DCFCE7"
    labelY={36}
    file="sf_city_windmill.glb"
    animated
  />
));

export const BiodomeColony3D = React.memo(() => (
  <FrontierPlaza
    pos={BIODOME_POS}
    radius={42}
    floorColor="#064E3B"
    ringColor="#34D399"
    emissiveColor="#059669"
    label="GLASS BIODOME • SSE"
    labelBg="rgba(6,78,59,0.92)"
    labelText="#A7F3D0"
    labelY={36}
    file="sf_city_biodome.glb"
  />
));

export const CathedralRuins3D = React.memo(() => (
  <FrontierPlaza
    pos={CATHEDRAL_POS}
    radius={48}
    floorColor="#27272A"
    ringColor="#E9D5FF"
    emissiveColor="#7E22CE"
    label="ST. ANDREWS CATHEDRAL • NNE"
    labelBg="rgba(46,16,101,0.92)"
    labelText="#F3E8FF"
    labelY={52}
    file="sf_city_cathedral.glb"
  />
));

export const NeonMarketCity3D = React.memo(() => (
  <FrontierPlaza
    pos={NEON_MARKET_POS}
    radius={44}
    floorColor="#1E1033"
    ringColor="#F472B6"
    emissiveColor="#DB2777"
    label="NEON ASIAN MARKET • NNW"
    labelBg="rgba(74,4,78,0.92)"
    labelText="#FBCFE8"
    labelY={26}
    file="sf_city_neon_market.glb"
  />
));

export const RoadsideLandmark3D = React.memo(
  ({
    item,
  }: {
    item: (typeof ROADSIDE_LANDMARKS)[number];
  }) => (
    <group position={item.pos}>
      <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[10.5, 0.16, 8, 36]} />
        <meshStandardMaterial color={item.color} emissive={item.color} emissiveIntensity={1.15} />
      </mesh>
      <group position={[0, 0.12, 0]} rotation={[0, item.rotY ?? 0, 0]}>
        <Suspense fallback={null}>
          {item.animated ? (
            <AnimatedGlb file={item.file} scale={item.scale ?? 1} />
          ) : (
            <GlbModel file={item.file} scale={item.scale ?? 1} />
          )}
        </Suspense>
      </group>
      <Html position={[0, 14.5, 0]} center zIndexRange={[10, 0]}>
        <div
          className="px-2.5 py-0.5 bg-[#050914]/90 border rounded-full text-[9px] font-display font-bold uppercase whitespace-nowrap pointer-events-none"
          style={{ borderColor: item.color, color: item.color }}
        >
          {item.name}
        </div>
      </Html>
    </group>
  )
);
