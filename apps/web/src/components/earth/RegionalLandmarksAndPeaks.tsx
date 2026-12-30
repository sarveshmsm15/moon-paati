"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { RegionalTerrainArchetype } from "@moon-paati/game-core";

function hashStr(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * PHASE 13AD-C — Authentic Lutyens' New Delhi / India Gate-Inspired Triumphal Arch
 * Replaces the South Indian Dravidian striped temple gopuram strictly inside Delhi ("dl").
 */
export function DelhiIndiaGateMonument({ position = [0, 0, -68] }: { position?: [number, number, number] }) {
  return (
    <group name="delhi_india_gate_monument" position={position}>
      {/* Circular Red-Sandstone Ceremonial Plinth & Kartavya-Path Lawn Apron */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[19, 20.5, 0.16, 36]} />
        <meshStandardMaterial color="#b4533a" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.18, 0]} receiveShadow>
        <cylinderGeometry args={[13.5, 14, 0.12, 32]} />
        <meshStandardMaterial color="#d6b48a" roughness={0.88} />
      </mesh>
      {/* Stepped Foundation Base */}
      <mesh position={[0, 0.72, 0]} receiveShadow castShadow>
        <boxGeometry args={[18.5, 0.96, 8.6]} />
        <meshStandardMaterial color="#8b4531" roughness={0.9} />
      </mesh>

      {/* Twin Main Bharatpur-Sandstone Piers flanking the Central Arch */}
      {[-5.6, 5.6].map((px, i) => (
        <group key={`pier_${i}`} position={[px, 1.2, 0]}>
          <mesh position={[0, 7.6, 0]} castShadow receiveShadow>
            <boxGeometry args={[5.4, 15.2, 7.2]} />
            <meshStandardMaterial color="#d9b382" roughness={0.86} />
          </mesh>
          {/* Red-Sandstone Side Niche Trim */}
          <mesh position={[0, 6.2, 3.68]}>
            <boxGeometry args={[3.4, 10.6, 0.24]} />
            <meshStandardMaterial color="#b85a3a" roughness={0.88} />
          </mesh>
          <mesh position={[0, 6.2, -3.68]}>
            <boxGeometry args={[3.4, 10.6, 0.24]} />
            <meshStandardMaterial color="#b85a3a" roughness={0.88} />
          </mesh>
          {/* Recessed Side Transverse Arch Opening Accent */}
          <mesh position={[0, 3.5, 3.82]}>
            <boxGeometry args={[2.1, 4.8, 0.1]} />
            <meshStandardMaterial color="#4b3222" roughness={0.96} />
          </mesh>
          <mesh position={[0, 3.5, -3.82]}>
            <boxGeometry args={[2.1, 4.8, 0.1]} />
            <meshStandardMaterial color="#4b3222" roughness={0.96} />
          </mesh>
          {/* Decorative Capital Cornice Band */}
          <mesh position={[0, 14.9, 0]}>
            <boxGeometry args={[6.0, 0.85, 7.8]} />
            <meshStandardMaterial color="#c49562" roughness={0.84} />
          </mesh>
        </group>
      ))}

      {/* Inner Coffered Arch Ring Spanning the 5.8m Opening */}
      <mesh position={[0, 10.6, 0]} rotation={[0, 0, 0]}>
        <torusGeometry args={[2.95, 0.52, 8, 24, Math.PI]} />
        <meshStandardMaterial color="#c89f6f" roughness={0.85} />
      </mesh>

      {/* Upper Entablature, Stepped Attic & Chhatri-Inspired Top Crown */}
      <mesh position={[0, 15.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[17.2, 3.8, 7.4]} />
        <meshStandardMaterial color="#dbb88c" roughness={0.85} />
      </mesh>
      <mesh position={[0, 17.5, 0]} castShadow>
        <boxGeometry args={[18.2, 1.0, 8.2]} />
        <meshStandardMaterial color="#b55939" roughness={0.86} />
      </mesh>
      <mesh position={[0, 19.3, 0]} castShadow>
        <boxGeometry args={[13.6, 2.7, 5.8]} />
        <meshStandardMaterial color="#d2ac7c" roughness={0.86} />
      </mesh>
      <mesh position={[0, 21.1, 0]}>
        <boxGeometry args={[14.4, 0.8, 6.4]} />
        <meshStandardMaterial color="#b55939" roughness={0.88} />
      </mesh>
      {/* Subtle Top Sandstone Bowl Finial */}
      <mesh position={[0, 22.05, 0]}>
        <cylinderGeometry args={[1.9, 1.3, 1.1, 20]} />
        <meshStandardMaterial color="#a67c52" roughness={0.84} />
      </mesh>

      {/* Ceremonial Eternal Flame Plinth in Front of the Arch */}
      <group position={[0, 0.25, 11.5]}>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[3.2, 1.0, 3.2]} />
          <meshStandardMaterial color="#1f2937" roughness={0.62} metalness={0.28} />
        </mesh>
        <mesh position={[0, 1.3, 0]}>
          <coneGeometry args={[0.32, 0.9, 10]} />
          <meshBasicMaterial color="#fb923c" />
        </mesh>
      </group>

      {/* Flanking Sandstone Lawn Planters & Heritage Bollards */}
      {[-12, 12].map((lx, i) => (
        <group key={`dl_lawn_${i}`} position={[lx, 0.14, 10]}>
          <mesh receiveShadow>
            <boxGeometry args={[6.4, 0.28, 12]} />
            <meshStandardMaterial color="#2f6f3e" roughness={0.95} />
          </mesh>
        </group>
      ))}
      {[-9, -5, 5, 9].map((bx, i) => (
        <mesh key={`dl_bol_${i}`} position={[bx, 0.6, 17.5]}>
          <cylinderGeometry args={[0.24, 0.3, 1.1, 10]} />
          <meshStandardMaterial color="#b85a3a" roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * PHASE 13AD-C — Layered Sculpted Mountain Ranges (Replaces Low-Poly Cones)
 * Distinct palettes and elevation profiles for Ladakh ("la"), Himachal ("hp"),
 * Arunachal ("ar"), and other Himalayan / high-altitude states.
 */
function buildRidgeGeometry(opts: {
  width: number;
  depth: number;
  segX: number;
  segZ: number;
  maxHeight: number;
  seed: number;
  baseHex: string;
  midHex: string;
  peakHex: string;
  snowLine: number;
}): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(opts.width, opts.depth, opts.segX, opts.segZ);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const cBase = new THREE.Color(opts.baseHex);
  const cMid = new THREE.Color(opts.midHex);
  const cPeak = new THREE.Color(opts.peakHex);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const nx = x / (opts.width * 0.5);
    const nz = z / (opts.depth * 0.5);

    // Taper cleanly to 0 at front/back/side edges so ridges sit flush on terrain
    const envX = Math.max(0, 1 - Math.pow(Math.abs(nx), 2.4));
    const envZ = Math.max(0, 1 - Math.pow(Math.abs(nz), 1.8));
    const envelope = envX * envZ;

    // Multi-frequency ridged multifractal silhouette
    const p1 = Math.sin(nx * 3.1 + opts.seed * 0.17) * Math.cos(nz * 1.9 + opts.seed * 0.09);
    const p2 = Math.abs(Math.sin(nx * 7.2 - nz * 2.8 + opts.seed * 0.41));
    const p3 = Math.abs(Math.cos(nx * 12.7 + nz * 4.4 - opts.seed * 0.29));
    const ridge = Math.pow(Math.max(0, 0.58 + 0.34 * p1 - 0.26 * p2 + 0.16 * p3), 1.65);

    const h = opts.maxHeight * envelope * ridge;
    pos.setY(i, h);

    const t = Math.min(1, h / Math.max(1, opts.maxHeight));
    if (t < opts.snowLine) {
      tmp.copy(cBase).lerp(cMid, t / Math.max(0.01, opts.snowLine));
    } else {
      tmp.copy(cMid).lerp(cPeak, (t - opts.snowLine) / Math.max(0.01, 1 - opts.snowLine));
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

export function RegionalMountainRanges({
  regionId,
  archetype,
  accentColor,
}: {
  regionId: string;
  archetype: RegionalTerrainArchetype;
  accentColor: string;
}) {
  const seed = useMemo(() => hashStr(regionId) % 997, [regionId]);

  const palette = useMemo(() => {
    if (regionId === "la") {
      // Ladakh: Cold arid high-altitude ochre/slate desert ridges, sparse crest snow
      return {
        fg: { base: "#6d5f4e", mid: "#8c7a64", peak: "#c9d1d9", snowLine: 0.72, h: 36 },
        bg: { base: "#574c41", mid: "#7d6d5d", peak: "#dce4ec", snowLine: 0.64, h: 56 },
      };
    }
    if (regionId === "hp") {
      // Himachal Pradesh: Pine foothills -> granite cliffs -> bold snow crests
      return {
        fg: { base: "#2f4d3b", mid: "#64748b", peak: "#e2e8f0", snowLine: 0.56, h: 42 },
        bg: { base: "#334155", mid: "#7b8ca0", peak: "#f1f5f9", snowLine: 0.48, h: 64 },
      };
    }
    if (regionId === "ar") {
      // Arunachal Pradesh: Deep emerald forested eastern Himalayan ridges & misty crests
      return {
        fg: { base: "#1d3f2c", mid: "#2d5a42", peak: "#a7c4b5", snowLine: 0.72, h: 44 },
        bg: { base: "#1e3a34", mid: "#476962", peak: "#dbeafe", snowLine: 0.62, h: 62 },
      };
    }
    if (archetype === "high_altitude") {
      return {
        fg: { base: "#57534e", mid: accentColor, peak: "#e2e8f0", snowLine: 0.62, h: 38 },
        bg: { base: "#44403c", mid: "#64748b", peak: "#f1f5f9", snowLine: 0.54, h: 54 },
      };
    }
    return {
      fg: { base: "#2b4238", mid: accentColor, peak: "#cbd5e1", snowLine: 0.62, h: 38 },
      bg: { base: "#334155", mid: "#64748b", peak: "#e2e8f0", snowLine: 0.52, h: 56 },
    };
  }, [regionId, archetype, accentColor]);

  const frontRidge = useMemo(
    () =>
      buildRidgeGeometry({
        width: 240,
        depth: 64,
        segX: 52,
        segZ: 16,
        maxHeight: palette.fg.h,
        seed,
        baseHex: palette.fg.base,
        midHex: palette.fg.mid,
        peakHex: palette.fg.peak,
        snowLine: palette.fg.snowLine,
      }),
    [palette, seed]
  );

  const rearRange = useMemo(
    () =>
      buildRidgeGeometry({
        width: 340,
        depth: 82,
        segX: 60,
        segZ: 18,
        maxHeight: palette.bg.h,
        seed: seed + 137,
        baseHex: palette.bg.base,
        midHex: palette.bg.mid,
        peakHex: palette.bg.peak,
        snowLine: palette.bg.snowLine,
      }),
    [palette, seed]
  );

  useEffect(() => {
    return () => {
      frontRidge.dispose();
      rearRange.dispose();
    };
  }, [frontRidge, rearRange]);

  return (
    <group name={`mountain_ranges_${regionId}`}>
      <mesh geometry={frontRidge} position={[-62, -0.4, -108]} rotation={[0, 0.24, 0]}>
        <meshStandardMaterial vertexColors roughness={0.94} metalness={0.02} />
      </mesh>
      <mesh geometry={frontRidge} position={[74, -0.4, -112]} rotation={[0, -0.22, 0]} scale={[0.92, 0.88, 1]}>
        <meshStandardMaterial vertexColors roughness={0.94} metalness={0.02} />
      </mesh>
      <mesh geometry={rearRange} position={[0, -0.6, -162]}>
        <meshStandardMaterial vertexColors roughness={0.95} metalness={0.01} />
      </mesh>
    </group>
  );
}
