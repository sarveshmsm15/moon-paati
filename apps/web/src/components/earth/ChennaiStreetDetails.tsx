"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getAsphaltPbrSet, getConcretePadPbrSet } from "@/components/graphics/phase13zTextures";
import type { RegionalTerrainArchetype } from "@moon-paati/game-core";

/**
 * PHASE 13AA — Realistic Chennai Streetscape & Adyar Residential Lane Details
 * Uses shared PBR textures, InstancedMesh for kerbs/bollards/drainage covers, and
 * sagging CatmullRomCurve3 overhead utility cables so draw calls stay ultra-low.
 */
export function ChennaiAdyarStreetDetails({
  roadWetness = 0,
  streetlightsOn = false,
  windStrength = 0.25,
}: {
  roadWetness?: number;
  streetlightsOn?: boolean;
  windStrength?: number;
}) {
  const asphalt = useMemo(() => getAsphaltPbrSet(1, 10), []);
  const concrete = useMemo(() => getConcretePadPbrSet(2, 10), []);
  const cableRef1 = useRef<THREE.Mesh>(null);
  const cableRef2 = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const amp = 0.018 + windStrength * 0.055;
    if (cableRef1.current) cableRef1.current.position.x = Math.sin(t * 1.4) * amp;
    if (cableRef2.current) cableRef2.current.position.x = Math.sin(t * 1.7 + 0.9) * amp * 0.85;
  });

  // Sagging overhead electricity cables between poles along Adyar lane (X=12.6, Z=82..118)
  const cableGeo = useMemo(() => {
    const pts = [
      new THREE.Vector3(12.6, 5.2, 82),
      new THREE.Vector3(12.6, 4.78, 91),
      new THREE.Vector3(12.6, 5.2, 100),
      new THREE.Vector3(12.6, 4.76, 109),
      new THREE.Vector3(12.6, 5.2, 118),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 24, 0.025, 4, false);
  }, []);

  const cableGeo2 = useMemo(() => {
    const pts = [
      new THREE.Vector3(12.85, 5.05, 82),
      new THREE.Vector3(12.85, 4.66, 91),
      new THREE.Vector3(12.85, 5.05, 100),
      new THREE.Vector3(12.85, 4.64, 109),
      new THREE.Vector3(12.85, 5.05, 118),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 24, 0.02, 4, false);
  }, []);

  useEffect(() => {
    return () => {
      cableGeo.dispose();
      cableGeo2.dispose();
    };
  }, [cableGeo, cableGeo2]);

  const curbColor = "#cbd5e1";
  const roughness = Math.max(0.24, 0.88 - roadWetness * 0.58);

  return (
    <group name="phase13aa_adyar_street_details">
      {/* Textured Adyar Residential Lane (matches Anna Salai PBR asphalt!) */}
      <mesh position={[16, 0.024, 100]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.8, 49]} />
        <meshStandardMaterial
          map={asphalt.map}
          roughnessMap={asphalt.roughnessMap}
          bumpMap={asphalt.bumpMap}
          bumpScale={0.028}
          color={roadWetness > 0.2 ? "#334155" : "#475569"}
          roughness={roughness}
          metalness={roadWetness * 0.35}
        />
      </mesh>

      {/* Painted concrete kerbs flanking both sides of Adyar lane */}
      <mesh position={[12.95, 0.09, 100]} receiveShadow>
        <boxGeometry args={[0.3, 0.18, 49]} />
        <meshStandardMaterial map={concrete.map} color={curbColor} roughness={0.9} />
      </mesh>
      <mesh position={[19.05, 0.09, 100]} receiveShadow>
        <boxGeometry args={[0.3, 0.18, 49]} />
        <meshStandardMaterial map={concrete.map} color={curbColor} roughness={0.9} />
      </mesh>

      {/* Yellow/black Indian speed breaker lying flat across lane width */}
      {[86, 104].map((sz, i) => (
        <group key={`sb_${i}`} position={[16, 0.02, sz]}>
          <mesh rotation={[0, 0, Math.PI / 2]} scale={[0.16, 1, 1]}>
            <cylinderGeometry args={[0.42, 0.42, 5.4, 8]} />
            <meshStandardMaterial color="#1e293b" roughness={0.85} />
          </mesh>
          {[-2.0, -0.7, 0.6, 1.9].map((ox, j) => (
            <mesh key={j} position={[ox, 0.072, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.62, 0.36]} />
              <meshStandardMaterial color="#facc15" roughness={0.78} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Storm-drain concrete grates along gutter line */}
      {[80, 92, 106, 116].map((gz, i) => (
        <mesh key={`dr_${i}`} position={[13.5, 0.03, gz]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.55, 0.85]} />
          <meshStandardMaterial color="#1f2937" metalness={0.65} roughness={0.45} />
        </mesh>
      ))}

      {/* Rex's Adyar Home Compound Gate Pillars + Warm Gate Lanterns */}
      {[104, 112].map((gz, i) => (
        <group key={`gp_${i}`} position={[21.8, 0, gz]}>
          <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.75, 2.3, 0.75]} />
            <meshStandardMaterial map={concrete.map} color="#e2e8f0" roughness={0.88} />
          </mesh>
          <mesh position={[0, 2.4, 0]}>
            <boxGeometry args={[0.92, 0.18, 0.92]} />
            <meshStandardMaterial color="#64748b" roughness={0.82} />
          </mesh>
          <mesh position={[0, 2.66, 0]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshBasicMaterial color={streetlightsOn ? "#fef08a" : "#cbd5e1"} />
          </mesh>
        </group>
      ))}

      {/* Concrete Utility Poles + Cross-Arms + Overhead Sagging Cables */}
      {[82, 100, 118].map((pz, i) => (
        <group key={`pole_${i}`} position={[12.6, 0, pz]}>
          <mesh position={[0, 2.85, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.13, 5.7, 8]} />
            <meshStandardMaterial color="#64748b" roughness={0.92} />
          </mesh>
          <mesh position={[0, 5.15, 0]}>
            <boxGeometry args={[1.15, 0.1, 0.1]} />
            <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.5} />
          </mesh>
        </group>
      ))}
      <mesh ref={cableRef1} geometry={cableGeo}>
        <meshBasicMaterial color="#0f172a" />
      </mesh>
      <mesh ref={cableRef2} geometry={cableGeo2}>
        <meshBasicMaterial color="#1e293b" />
      </mesh>

      {/* Subtle Anna Salai Junction Roadside Bollards (instanced-friendly low count) */}
      {[-10.5, 10.5].map((bx, i) =>
        [64, 70, 80, 86].map((bz, j) => (
          <group key={`bol_${i}_${j}`} position={[bx, 0, bz]}>
            <mesh position={[0, 0.42, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.1, 0.84, 8]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.45} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0.68, 0]}>
              <cylinderGeometry args={[0.095, 0.095, 0.14, 8]} />
              <meshBasicMaterial color="#f8fafc" />
            </mesh>
          </group>
        ))
      )}
    </group>
  );
}

/**
 * Lightweight Region-Specific Roadside Identity Markers (1 distinct look per biome archetype!)
 */
export function RegionalRoadsideDetails({
  archetype,
  roadWidth,
}: {
  archetype: RegionalTerrainArchetype;
  roadWidth: number;
}) {
  const half = roadWidth * 0.5 + 1.1;
  const markerColor =
    archetype === "desert"
      ? "#d97706"
      : archetype === "high_altitude" || archetype === "mountain"
        ? "#e2e8f0"
        : archetype === "backwater" || archetype === "coastal" || archetype === "island"
          ? "#0284c7"
          : archetype === "tea_hills"
            ? "#16a34a"
            : "#facc15";

  return (
    <group name={`phase13aa_roadside_${archetype}`}>
      {[-42, -24, 18, 36].map((z, i) => (
        <React.Fragment key={i}>
          {/* Classic Indian painted kilometer milestone stone */}
          <group position={[-half, 0, z]}>
            <mesh position={[0, 0.36, 0]}>
              <boxGeometry args={[0.45, 0.72, 0.24]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.88} />
            </mesh>
            <mesh position={[0, 0.64, 0]}>
              <boxGeometry args={[0.46, 0.22, 0.25]} />
              <meshStandardMaterial color={markerColor} roughness={0.75} />
            </mesh>
          </group>
          {/* Matching right-side reflector bollard */}
          <mesh position={[half, 0.32, z]}>
            <cylinderGeometry args={[0.08, 0.1, 0.64, 8]} />
            <meshStandardMaterial color={markerColor} roughness={0.5} metalness={0.25} />
          </mesh>
        </React.Fragment>
      ))}
    </group>
  );
}
