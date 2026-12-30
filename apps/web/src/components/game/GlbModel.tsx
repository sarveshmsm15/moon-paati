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

function getModelUrl(file: string): string {
  return getAssetPath(`/models/${file}`);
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
}: {
  file: string;
  scale?: number;
  rotation?: [number, number, number];
  position?: [number, number, number];
  castShadow?: boolean;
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
          patchedMaterials.add(mesh.material);
        }
      }
    });
    return copy;
  }, [scene, animations, castShadow]);

  return (
    <primitive
      object={cloned}
      scale={scale}
      rotation={rotation}
      position={position}
    />
  );
}

export function GlbModel(props: {
  file: string;
  scale?: number;
  rotation?: [number, number, number];
  position?: [number, number, number];
  castShadow?: boolean;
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
