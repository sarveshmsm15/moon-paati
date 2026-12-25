"use client";

import React, { Component, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import * as THREE from "three";
import { getAssetPath } from "@/lib/assetPath";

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
  const { scene } = useGLTF(url);

  const cloned = useMemo(() => {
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
        if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) {
          mesh.frustumCulled = false;
        }
        if (mesh.material && !Array.isArray(mesh.material)) {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          if ("envMapIntensity" in mat) {
            mat.envMapIntensity = 1.15;
          }
        }
      }
    });
    return copy;
  }, [scene, castShadow]);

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
      <GlbModelInner {...props} />
    </ModelErrorBoundary>
  );
}
