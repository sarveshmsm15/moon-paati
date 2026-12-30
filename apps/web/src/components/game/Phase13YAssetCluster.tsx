"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import * as THREE from "three";
import {
  GLOBAL_ASSET_TRACKER,
  computeSafeModelScale,
  type GameAssetEnvironment,
  type Phase13YSemanticType,
} from "@moon-paati/game-core";
import { getAssetPath } from "@/lib/assetPath";
import { DistanceCull } from "@/components/game/DistanceCull";
import { buildStaticBatchedClone } from "@/components/graphics/mergeStaticGlb";

export interface RuntimePlacementEntry {
  placementId: string;
  assetId: string;
  environment: GameAssetEnvironment;
  zoneId: string;
  resourceSiteId?: string;
  runtimeUrl: string;
  semanticType: Phase13YSemanticType;
  dimsGltf: [number, number, number] | null;
  position: [number, number, number];
  rotationY: number;
  scale: number;
  collisionProfile: string;
  lodProfile: string;
  maxDrawDistance: number;
  purpose: string;
  interactive: boolean;
}

// Shared ref-counted cache eviction specific to Phase 13Y streamed GLBs
const streamRefCounts = new Map<string, number>();
const streamLastUsed = new Map<string, number>();
const streamPatchedMats = new WeakSet<THREE.Material>();

const isCompactDevice = () =>
  typeof window !== "undefined" &&
  (window.innerWidth < 1280 || window.innerHeight < 600 || navigator.maxTouchPoints > 0);

function evictStreamedIfNeeded() {
  const maxCached = isCompactDevice() ? 22 : 48;
  if (streamLastUsed.size <= maxCached) return;
  const unused: Array<[string, number]> = [];
  streamLastUsed.forEach((ts, url) => {
    if ((streamRefCounts.get(url) ?? 0) === 0) unused.push([url, ts]);
  });
  unused.sort((a, b) => a[1] - b[1]);
  let excess = streamLastUsed.size - maxCached;
  for (let i = 0; i < unused.length && excess > 0; i++) {
    const [url] = unused[i];
    try {
      useGLTF.clear(url);
    } catch {
      // ignore if already cleared
    }
    streamLastUsed.delete(url);
    streamRefCounts.delete(url);
    excess--;
  }
}

class StreamErrorBoundary extends Component<
  { url: string; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { url: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err: Error) {
    GLOBAL_ASSET_TRACKER.markFailed(this.props.url);
    if (typeof console !== "undefined" && console.debug) {
      console.debug("[Phase13Y] Deferred optional GLB:", this.props.url, err?.message);
    }
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

const CLEAN_STREAM_OVERRIDES: Record<string, string> = {
  "/models/sketchfab_opt/sf_t_trees_plants_0018.glb": "/models/optimized/sf_t_trees_plants_0018_clean.glb",
};

function StreamedPlacementMesh({
  entry,
}: {
  entry: RuntimePlacementEntry;
}) {
  const url = getAssetPath(CLEAN_STREAM_OVERRIDES[entry.runtimeUrl] ?? entry.runtimeUrl);
  const { scene, animations } = useGLTF(url);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);

  useEffect(() => {
    GLOBAL_ASSET_TRACKER.markLoaded(url);
    streamRefCounts.set(url, (streamRefCounts.get(url) ?? 0) + 1);
    streamLastUsed.set(url, Date.now());
    return () => {
      const next = Math.max(0, (streamRefCounts.get(url) ?? 1) - 1);
      streamRefCounts.set(url, next);
      streamLastUsed.set(url, Date.now());
      evictStreamedIfNeeded();
    };
  }, [url]);

  const cloned = useMemo(() => {
    const batched = buildStaticBatchedClone(scene, animations?.length ?? 0, 5);
    if (batched) {
      batched.object.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.castShadow = false;
          mesh.receiveShadow = false;
          mesh.frustumCulled = true;
          if (mesh.material && !Array.isArray(mesh.material) && !streamPatchedMats.has(mesh.material)) {
            const mat = mesh.material as THREE.MeshStandardMaterial;
            if ("envMapIntensity" in mat) mat.envMapIntensity = 1.05;
            const matName = (mat.name || "").toLowerCase();
            const isFoliage =
              /leaf|leaves|foliage|frond|birch|maple|blossom|grass|fern|bush|branch|palm_leaf/.test(matName) ||
              (url.includes("sf_t_trees_plants_") && /^material_[1-3]$/.test(matName));
            if (isFoliage && mat.map) {
              mat.alphaTest = Math.max(mat.alphaTest || 0, 0.42);
              mat.transparent = false;
              mat.depthWrite = true;
              mat.side = THREE.DoubleSide;
              mat.needsUpdate = true;
            }
            streamPatchedMats.add(mesh.material);
          }
        }
      });
      return batched.object;
    }

    let hasSkinned = false;
    scene.traverse((obj) => {
      if ((obj as THREE.SkinnedMesh).isSkinnedMesh) hasSkinned = true;
    });
    const copy = hasSkinned ? (cloneSkinned(scene) as THREE.Object3D) : scene.clone(true);
    copy.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        mesh.frustumCulled = !(mesh as THREE.SkinnedMesh).isSkinnedMesh;
        if (mesh.material && !Array.isArray(mesh.material) && !streamPatchedMats.has(mesh.material)) {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          if ("envMapIntensity" in mat) mat.envMapIntensity = 1.05;
          const matName = (mat.name || "").toLowerCase();
          const isFoliage =
            /leaf|leaves|foliage|frond|birch|maple|blossom|grass|fern|bush|branch|palm_leaf/.test(matName) ||
            (url.includes("sf_t_trees_plants_") && /^material_[1-3]$/.test(matName));
          if (isFoliage && mat.map) {
            mat.alphaTest = Math.max(mat.alphaTest || 0, 0.42);
            mat.transparent = false;
            mat.depthWrite = true;
            mat.side = THREE.DoubleSide;
            mat.needsUpdate = true;
          }
          streamPatchedMats.add(mesh.material);
        }
      }
    });
    return copy;
  }, [scene, animations]);

  useEffect(() => {
    if (!animations || animations.length === 0) return;
    const mixer = new THREE.AnimationMixer(cloned);
    const act = mixer.clipAction(animations[0]);
    act.play();
    mixerRef.current = mixer;
    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
    };
  }, [cloned, animations]);

  useFrame((_, delta) => {
    if (mixerRef.current) mixerRef.current.update(Math.min(delta, 0.05));
  });

  const { finalScale, groundOffsetY } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(cloned);
    let dims = entry.dimsGltf;
    if (!box.isEmpty()) {
      const sz = new THREE.Vector3();
      box.getSize(sz);
      if (Math.max(sz.x, sz.y, sz.z) > 0.001) {
        dims = [sz.x, sz.y, sz.z];
      }
    }
    const s = computeSafeModelScale(dims, entry.semanticType, entry.scale);
    const minY = box.isEmpty() ? 0 : box.min.y * s;
    return { finalScale: s, groundOffsetY: -minY };
  }, [cloned, entry.dimsGltf, entry.semanticType, entry.scale]);

  return (
    <primitive
      object={cloned}
      position={[entry.position[0], entry.position[1] + groundOffsetY, entry.position[2]]}
      rotation={[0, entry.rotationY, 0]}
      scale={finalScale}
    />
  );
}

// Module-level cached promise so sibling clusters share one fetch & parse
let cachedPlacementsPromise: Promise<RuntimePlacementEntry[]> | null = null;
function loadPlacementsOnce(): Promise<RuntimePlacementEntry[]> {
  if (!cachedPlacementsPromise) {
    cachedPlacementsPromise = fetch(getAssetPath("/assets/sketchfab/phase13y_world_placements.json"))
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => (data && Array.isArray(data.placements) ? data.placements : []))
      .catch(() => {
        cachedPlacementsPromise = null;
        return [];
      });
  }
  return cachedPlacementsPromise;
}

/**
 * Dynamically lazy-loads only the active environment/zone slice from
 * /assets/sketchfab/phase13y_world_placements.json so initial JS bundles stay tiny.
 * Uses distance culling, LRU VRAM eviction, safe bounding-box auto-scaling, and
 * real progress reporting via GLOBAL_ASSET_TRACKER.
 */
export default function Phase13YAssetCluster({
  environment,
  zoneId,
  maxItems,
  position = [0, 0, 0],
}: {
  environment: GameAssetEnvironment;
  zoneId: string;
  maxItems?: number;
  position?: [number, number, number];
}) {
  const { camera } = useThree();
  const [entries, setEntries] = useState<RuntimePlacementEntry[]>([]);

  useEffect(() => {
    let cancelled = false;
    loadPlacementsOnce().then((all) => {
      if (cancelled || all.length === 0) return;
      const compact = isCompactDevice();
      const cap = maxItems ?? (compact ? 12 : 24);
      const filtered: RuntimePlacementEntry[] = all
        .filter(
          (p: RuntimePlacementEntry) =>
            p.environment === environment &&
            (p.zoneId === zoneId || zoneId === "*") &&
            Boolean(p.runtimeUrl)
        )
        .slice(0, cap);

      GLOBAL_ASSET_TRACKER.registerExpected(
        filtered.map((f) => getAssetPath(f.runtimeUrl))
      );
      filtered.forEach((f) => GLOBAL_ASSET_TRACKER.markLoading(getAssetPath(f.runtimeUrl)));
      setEntries(filtered);
    });
    return () => {
      cancelled = true;
    };
  }, [environment, zoneId, maxItems]);

  // Sort closest-first on mount so nearest landmarks stream immediately
  const ordered = useMemo(() => {
    if (entries.length === 0) return entries;
    const cx = camera.position.x - position[0];
    const cz = camera.position.z - position[2];
    return [...entries].sort((a, b) => {
      const da = (a.position[0] - cx) ** 2 + (a.position[2] - cz) ** 2;
      const db = (b.position[0] - cx) ** 2 + (b.position[2] - cz) ** 2;
      return da - db;
    });
  }, [entries, camera.position.x, camera.position.z, position]);

  if (ordered.length === 0) return null;

  return (
    <group position={position} name={`phase13y_cluster_${environment}_${zoneId}`}>
      {ordered.map((entry) => {
        const url = getAssetPath(entry.runtimeUrl);
        return (
          <DistanceCull
            key={entry.placementId}
            center={[
              position[0] + entry.position[0],
              position[1] + entry.position[1],
              position[2] + entry.position[2],
            ]}
            maxDist={Math.min(entry.maxDrawDistance, isCompactDevice() ? 85 : 145)}
          >
            <StreamErrorBoundary url={url}>
              <Suspense fallback={null}>
                <StreamedPlacementMesh entry={entry} />
              </Suspense>
            </StreamErrorBoundary>
          </DistanceCull>
        );
      })}
    </group>
  );
}
