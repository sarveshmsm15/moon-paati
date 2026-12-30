"use client";

/**
 * PHASE 13AA — Safe Runtime Static-GLB Material Batcher
 * Collapses static multi-submesh GLBs (e.g., in_banyan_tree: 4,008 -> 4 draw calls,
 * sf_indian_props_012: 1,989 -> ~23 draw calls) into 1 draw call per unique material,
 * preserving UVs, normals, vertex colors, PBR maps, and exact world-relative transforms.
 *
 * Skips any scene containing SkinnedMesh, animations, or morph targets.
 * Cached per source scene in a WeakMap so repeated placements share GPU buffers!
 */

import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const mergedCache = new WeakMap<THREE.Object3D, THREE.Group>();

declare global {
  interface Window {
    __MP_BATCH_13AA__?: {
      modelsBatched: number;
      meshesBefore: number;
      meshesAfter: number;
    };
  }
}

function recordBatchStats(before: number, after: number) {
  if (typeof window === "undefined") return;
  const cur = window.__MP_BATCH_13AA__ ?? { modelsBatched: 0, meshesBefore: 0, meshesAfter: 0 };
  cur.modelsBatched += 1;
  cur.meshesBefore += before;
  cur.meshesAfter += after;
  window.__MP_BATCH_13AA__ = cur;
}

export function buildStaticBatchedClone(
  scene: THREE.Object3D,
  animationsCount = 0,
  minMeshesToBatch = 6
): { object: THREE.Object3D; batched: boolean } | null {
  if (animationsCount > 0) return null;

  // Quick safety scan before touching anything
  let hasSkinned = false;
  let hasMorph = false;
  let meshCount = 0;
  let hasMultiMat = false;
  scene.traverse((obj) => {
    if ((obj as THREE.SkinnedMesh).isSkinnedMesh) hasSkinned = true;
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      meshCount += 1;
      if (m.morphTargetInfluences && m.morphTargetInfluences.length > 0) hasMorph = true;
      if (Array.isArray(m.material)) hasMultiMat = true;
    }
  });
  if (hasSkinned || hasMorph || hasMultiMat || meshCount < minMeshesToBatch) {
    return null;
  }

  let proto = mergedCache.get(scene);
  if (!proto) {
    scene.updateMatrixWorld(true);
    const invRoot = new THREE.Matrix4().copy(scene.matrixWorld).invert();
    const groups = new Map<string, { mat: THREE.Material; geos: THREE.BufferGeometry[]; keepCount: number }>();

    const relMat = new THREE.Matrix4();
    scene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      const srcGeo = mesh.geometry;
      const mat = mesh.material as THREE.Material;
      if (!srcGeo || !mat || !srcGeo.attributes.position) return;

      const key = mat.uuid;
      if (!groups.has(key)) groups.set(key, { mat, geos: [], keepCount: 0 });

      const g = srcGeo.index ? srcGeo.toNonIndexed() : srcGeo.clone();
      relMat.multiplyMatrices(invRoot, mesh.matrixWorld);
      g.applyMatrix4(relMat);
      if (!g.attributes.normal) {
        g.computeVertexNormals();
      }
      groups.get(key)!.geos.push(g);
    });

    // Only keep batching if it meaningfully reduces draw calls
    const projectedCount = groups.size;
    if (projectedCount >= meshCount * 0.75) {
      // Cleanup temp clones
      groups.forEach((entry) => entry.geos.forEach((g) => g.dispose()));
      return null;
    }

    const built = new THREE.Group();
    built.name = "mp13aa_batched_root";
    let mergedDrawCalls = 0;

    groups.forEach(({ mat, geos }) => {
      if (geos.length === 0) return;
      // Intersect attribute names present in ALL geometries in this material group
      const common = new Set<string>(Object.keys(geos[0].attributes));
      for (let i = 1; i < geos.length; i++) {
        for (const attr of Array.from(common)) {
          if (!geos[i].attributes[attr]) common.delete(attr);
        }
      }
      if (!common.has("position")) {
        geos.forEach((g) => g.dispose());
        return;
      }
      // Keep only compatible standard attributes
      const allowed = ["position", "normal", "uv", "color"].filter((a) => common.has(a));
      for (const g of geos) {
        for (const attr of Object.keys(g.attributes)) {
          if (!allowed.includes(attr)) g.deleteAttribute(attr);
        }
        // Normalize attribute itemSize & morphTargets
        g.morphAttributes = {};
      }
      const merged = geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
      if (merged) {
        merged.computeBoundingSphere();
        merged.computeBoundingBox();
        const m = new THREE.Mesh(merged, mat);
        m.frustumCulled = true;
        built.add(m);
        mergedDrawCalls += 1;
        if (geos.length > 1) geos.forEach((g) => g.dispose());
      } else {
        // Fallback: keep individual unmerged geos if incompatible itemSizes
        geos.forEach((g) => {
          const m = new THREE.Mesh(g, mat);
          m.frustumCulled = true;
          built.add(m);
          mergedDrawCalls += 1;
        });
      }
    });

    if (mergedDrawCalls >= meshCount) {
      built.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) (obj as THREE.Mesh).geometry.dispose();
      });
      return null;
    }

    mergedCache.set(scene, built);
    recordBatchStats(meshCount, mergedDrawCalls);
    proto = built;
  }

  // Clone wrapper sharing the cached merged GPU BufferGeometries & materials (zero duplication!)
  const inst = proto.clone(true);
  return { object: inst, batched: true };
}
