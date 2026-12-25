"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getAssetPath } from "@/lib/assetPath";
import { GlbModel } from "./GlbModel";

const MAGIC_PSD3 = 0x33445350;

function makeStarSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0.0, "rgba(255,255,255,1.0)");
    grad.addColorStop(0.2, "rgba(255,255,255,0.92)");
    grad.addColorStop(0.5, "rgba(220,235,255,0.28)");
    grad.addColorStop(1.0, "rgba(0,0,0,0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function useBinaryPointCloud(file: string, maxPoints?: number): THREE.BufferGeometry | null {
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);

  useEffect(() => {
    let cancelled = false;
    let builtGeo: THREE.BufferGeometry | null = null;
    const url = getAssetPath(`/models/${file}`);

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading ${file}`);
        return res.arrayBuffer();
      })
      .then((buf) => {
        if (cancelled || buf.byteLength < 8) return;
        const header = new DataView(buf, 0, 8);
        const magic = header.getUint32(0, true);
        const totalCount = header.getUint32(4, true);
        if (magic !== MAGIC_PSD3 || totalCount <= 0) return;

        const useCount = maxPoints ? Math.min(totalCount, maxPoints) : totalCount;
        const posOffset = 8;
        const colOffset = posOffset + totalCount * 12;
        if (colOffset + totalCount * 3 > buf.byteLength) return;

        const allPos = new Float32Array(buf, posOffset, totalCount * 3);
        const allCol = new Uint8Array(buf, colOffset, totalCount * 3);

        const posArr = new Float32Array(useCount * 3);
        const colArr = new Float32Array(useCount * 3);

        if (useCount === totalCount) {
          posArr.set(allPos);
          for (let i = 0; i < totalCount * 3; i++) {
            colArr[i] = allCol[i] / 255;
          }
        } else {
          // Deterministic stride sampling preserves bright core + uniform 360° coverage
          const stride = totalCount / useCount;
          for (let i = 0; i < useCount; i++) {
            const src = Math.min(totalCount - 1, Math.floor(i * stride));
            posArr[i * 3] = allPos[src * 3];
            posArr[i * 3 + 1] = allPos[src * 3 + 1];
            posArr[i * 3 + 2] = allPos[src * 3 + 2];
            colArr[i * 3] = allCol[src * 3] / 255;
            colArr[i * 3 + 1] = allCol[src * 3 + 1] / 255;
            colArr[i * 3 + 2] = allCol[src * 3 + 2] / 255;
          }
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
        geo.setAttribute("color", new THREE.BufferAttribute(colArr, 3));
        geo.computeBoundingSphere();
        builtGeo = geo;
        setGeometry(geo);
      })
      .catch(() => {
        // Gracefully ignore transient network errors so the 3D scene keeps running
      });

    return () => {
      cancelled = true;
      if (builtGeo) builtGeo.dispose();
    };
  }, [file, maxPoints]);

  return geometry;
}

/**
 * Full 360° 3D deep-space starfield from user-supplied need-some-space.zip (model.ply).
 * Tracks the camera position so the player can never reach the edge of space.
 */
function NeedSomeSpace3DInner({
  compact = false,
  scale = 1,
  pointSize = 1.9,
}: {
  compact?: boolean;
  scale?: number;
  pointSize?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const geometry = useBinaryPointCloud("user_need_space.bin", compact ? 3200 : 8500);
  const sprite = useMemo(() => makeStarSpriteTexture(), []);

  useEffect(() => () => sprite.dispose(), [sprite]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.position.copy(camera.position);
    groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.0028;
  });

  if (!geometry) return null;

  return (
    <group ref={groupRef} scale={scale} renderOrder={-10}>
      <points geometry={geometry} frustumCulled={false}>
        <pointsMaterial
          map={sprite}
          size={compact ? pointSize * 1.45 : pointSize}
          sizeAttenuation
          vertexColors
          transparent
          opacity={0.96}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </points>
    </group>
  );
}

/**
 * Monumental 3D spiral galaxy from user-supplied our-milky-way-galaxy.zip (milkyway_natural.ply).
 * Follows the camera softly so it arches overhead across the entire infinite lunar world.
 */
function MilkyWayGalaxy3DInner({
  compact = false,
  position = [-30, 92, -165] as [number, number, number],
  rotation = [1.08, 0.28, -0.42] as [number, number, number],
  scale = 1.9,
  pointSize = 1.85,
  followCamera = true,
  driftSpeed = 0.012,
}: {
  compact?: boolean;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  pointSize?: number;
  followCamera?: boolean;
  driftSpeed?: number;
}) {
  const anchorRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Points>(null);
  const { camera } = useThree();
  const geometry = useBinaryPointCloud("user_milky_way.bin", compact ? 3200 : 10000);
  const sprite = useMemo(() => makeStarSpriteTexture(), []);

  useEffect(() => () => sprite.dispose(), [sprite]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (followCamera && anchorRef.current) {
      anchorRef.current.position.set(
        camera.position.x + position[0],
        camera.position.y + position[1],
        camera.position.z + position[2]
      );
    }
    if (spinRef.current) {
      spinRef.current.rotation.z += dt * driftSpeed;
    }
  });

  if (!geometry) return null;

  return (
    <group
      ref={anchorRef}
      position={position}
      rotation={rotation}
      scale={scale}
      renderOrder={-9}
    >
      <points ref={spinRef} geometry={geometry} frustumCulled={false}>
        <pointsMaterial
          map={sprite}
          size={compact ? pointSize * 1.45 : pointSize}
          sizeAttenuation
          vertexColors
          transparent
          opacity={0.92}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </points>
    </group>
  );
}

/**
 * Floating 3D Earth (optimized from user-uploaded earth_8k.glb -> 1.47 MB user_earth.glb)
 * suspended alone far out in deep space, gently tracking camera distance with slow planetary spin.
 */
function FloatingEarth3DInner({
  offset = [175, 118, -320] as [number, number, number],
  scale = 26,
}: {
  offset?: [number, number, number];
  scale?: number;
}) {
  const anchorRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (anchorRef.current) {
      anchorRef.current.position.set(
        camera.position.x + offset[0],
        camera.position.y + offset[1],
        camera.position.z + offset[2]
      );
    }
    if (spinRef.current) {
      spinRef.current.rotation.y += dt * 0.035;
    }
  });

  return (
    <group ref={anchorRef} position={offset} renderOrder={-8}>
      <group ref={spinRef} scale={scale} rotation={[0.18, 0.4, 0.22]}>
        <Suspense fallback={null}>
          <GlbModel file="user_earth.glb" />
        </Suspense>
      </group>
      {/* Subtle atmospheric corona glow around the distant Earth */}
      <mesh scale={scale * 1.07}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshBasicMaterial
          color="#60A5FA"
          transparent
          opacity={0.12}
          side={THREE.BackSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </mesh>
    </group>
  );
}

export const NeedSomeSpace3D = React.memo(NeedSomeSpace3DInner);
export const MilkyWayGalaxy3D = React.memo(MilkyWayGalaxy3DInner);
export const FloatingEarth3D = React.memo(FloatingEarth3DInner);
