"use client";

import React, { Component, Suspense, useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import * as THREE from "three";
import { getAssetPath } from "@/lib/assetPath";
import { buildStaticBatchedClone } from "@/components/graphics/mergeStaticGlb";

// Lightweight ref-counted LRU tracker for safe GPU VRAM eviction across 197 GLBs
const modelRefCounts = new Map<string, number>();
const modelLastUsed = new Map<string, number>();
const patchedMaterials = new WeakSet<THREE.Material>();

const isCompactEnv = () =>
  typeof window !== "undefined" &&
  (window.innerWidth < 1280 ||
    window.innerHeight < 600 ||
    navigator.maxTouchPoints > 0);

function evictUnusedModelsIfNeeded() {
  const maxCached = isCompactEnv() ? 18 : 36;
  if (modelLastUsed.size <= maxCached) return;

  // Sort unused (refCount === 0) entries oldest-first and clear safely
  const candidates: Array<[string, number]> = [];
  modelLastUsed.forEach((ts, url) => {
    if ((modelRefCounts.get(url) ?? 0) === 0) {
      candidates.push([url, ts]);
    }
  });
  candidates.sort((a, b) => a[1] - b[1]);

  let excess = modelLastUsed.size - maxCached;
  for (let i = 0; i < candidates.length && excess > 0; i++) {
    const [url] = candidates[i];
    try {
      useGLTF.clear(url);
    } catch {
      // ignore if already cleared
    }
    modelLastUsed.delete(url);
    modelRefCounts.delete(url);
    excess--;
  }
}

const CLEAN_MODEL_OVERRIDES: Record<string, string> = {
  "promoted/sf_t_trees_plants_0672.glb": "optimized/sf_t_trees_plants_0672_clean.glb",
  "promoted/sf_houses_shops_village_018.glb": "optimized/sf_houses_shops_village_018_warm.glb",
};

function getModelUrl(file: string): string {
  const resolved = CLEAN_MODEL_OVERRIDES[file] ?? file;
  return getAssetPath(`/models/${resolved}`);
}

export class ModelErrorBoundary extends Component<
  { children: React.ReactNode; fallback?: React.ReactNode; label?: string },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback?: React.ReactNode; label?: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Prevent a single flaky GLB fetch from crashing the entire 3D game renderer
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}

function GlbModelInner({
  file,
  scale = 1,
  rotation = [0, 0, 0],
  position = [0, 0, 0],
  castShadow = false,
  autoFitMaxDim,
  groundToZero = false,
}: {
  file: string;
  scale?: number;
  rotation?: [number, number, number];
  position?: [number, number, number];
  castShadow?: boolean;
  autoFitMaxDim?: number;
  groundToZero?: boolean;
}) {
  const url = getModelUrl(file);
  const { scene, animations } = useGLTF(url);

  useEffect(() => {
    modelRefCounts.set(url, (modelRefCounts.get(url) ?? 0) + 1);
    modelLastUsed.set(url, Date.now());
    return () => {
      const next = Math.max(0, (modelRefCounts.get(url) ?? 1) - 1);
      modelRefCounts.set(url, next);
      modelLastUsed.set(url, Date.now());
      evictUnusedModelsIfNeeded();
    };
  }, [url]);

  const cloned = useMemo(() => {
    const batched = buildStaticBatchedClone(scene, animations?.length ?? 0, 6);
    if (batched) {
      batched.object.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.castShadow = castShadow;
          mesh.receiveShadow = false;
          mesh.frustumCulled = true;
          if (mesh.material && !Array.isArray(mesh.material) && !patchedMaterials.has(mesh.material)) {
            const mat = mesh.material as THREE.MeshStandardMaterial;
            if ("envMapIntensity" in mat) mat.envMapIntensity = 1.1;
            const matName = (mat.name || "").toLowerCase();
            const isFoliage =
              /leaf|leaves|foliage|frond|birch|maple|blossom|grass|fern|bush|branch|palm_leaf/.test(matName) ||
              (file.includes("sf_t_trees_plants_") && /^material_[1-3]$/.test(matName));
            if (isFoliage && mat.map) {
              mat.alphaTest = Math.max(mat.alphaTest || 0, 0.42);
              mat.transparent = false;
              mat.depthWrite = true;
              mat.side = THREE.DoubleSide;
              mat.needsUpdate = true;
            }
            patchedMaterials.add(mesh.material);
          }
        }
      });
      return batched.object;
    }

    let hasSkinned = false;
    scene.traverse((obj) => {
      if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
        hasSkinned = true;
      }
    });
    const copy = hasSkinned ? (cloneSkinned(scene) as THREE.Object3D) : scene.clone(true);
    copy.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = castShadow;
        mesh.receiveShadow = false;
        mesh.frustumCulled = !(mesh as THREE.SkinnedMesh).isSkinnedMesh;
        if (mesh.material && !Array.isArray(mesh.material) && !patchedMaterials.has(mesh.material)) {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          if ("envMapIntensity" in mat) {
            mat.envMapIntensity = 1.15;
          }
          const matName = (mat.name || "").toLowerCase();
          const isFoliage =
            /leaf|leaves|foliage|frond|birch|maple|blossom|grass|fern|bush|branch|palm_leaf/.test(matName) ||
            (file.includes("sf_t_trees_plants_") && /^material_[1-3]$/.test(matName));
          if (isFoliage && mat.map) {
            mat.alphaTest = Math.max(mat.alphaTest || 0, 0.42);
            mat.transparent = false;
            mat.depthWrite = true;
            mat.side = THREE.DoubleSide;
            mat.needsUpdate = true;
          }
          patchedMaterials.add(mesh.material);
        }
      }
    });
    return copy;
  }, [scene, animations, castShadow]);

  const { fitScale, fitOffsetY } = useMemo(() => {
    if (!autoFitMaxDim && !groundToZero) return { fitScale: 1, fitOffsetY: 0 };
    const box = new THREE.Box3().setFromObject(cloned);
    if (box.isEmpty()) return { fitScale: 1, fitOffsetY: 0 };
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxSpan = Math.max(size.x, size.y, size.z, 0.001);
    const s = autoFitMaxDim && maxSpan > autoFitMaxDim ? autoFitMaxDim / maxSpan : 1;
    const offsetY = groundToZero ? -box.min.y * s * scale : 0;
    return { fitScale: s, fitOffsetY: offsetY };
  }, [cloned, autoFitMaxDim, groundToZero, scale]);

  const finalScale = scale * fitScale;
  const finalPos: [number, number, number] = [
    position[0],
    position[1] + fitOffsetY,
    position[2],
  ];

  return (
    <primitive
      object={cloned}
      scale={finalScale}
      rotation={rotation}
      position={finalPos}
    />
  );
}

export function GlbModel(props: {
  file: string;
  scale?: number;
  rotation?: [number, number, number];
  position?: [number, number, number];
  castShadow?: boolean;
  autoFitMaxDim?: number;
  groundToZero?: boolean;
  fallback?: React.ReactNode;
}) {
  return (
    <ModelErrorBoundary fallback={props.fallback ?? null} label={props.file}>
      <Suspense fallback={props.fallback ?? null}>
        <GlbModelInner {...props} />
      </Suspense>
    </ModelErrorBoundary>
  );
}
