"use client";

import React, { Suspense, useMemo } from "react";
import { GlbModel } from "@/components/game/GlbModel";
import promotedData from "../../../public/assets/sketchfab/promoted_assets.json";

export type PromotedZone = "earth" | "moon" | "launch" | "hq" | "interiors";

interface PromotedAssetItem {
  assetId: string;
  name: string;
  zone: PromotedZone;
  category: string;
  glbPath: string;
  kb: number;
}

const ZONE_SPOTS: Record<PromotedZone, [number, number, number][]> = {
  earth: [
    [-16, 0, 8], [16, 0, 8], [-18, 0, -8], [18, 0, -8],
    [-26, 0, 14], [26, 0, 14], [-38, 0, 18], [38, 0, 18],
  ],
  moon: [
    [18, 0, -14], [-22, 0, -18], [28, 0, 12], [-26, 0, 16],
    [10, 0, -28], [-12, 0, -30], [34, 0, -6], [-34, 0, -6],
  ],
  launch: [
    [-18, 0, -10], [18, 0, -10], [-24, 0, 8], [24, 0, 8],
    [0, 0, -22], [14, 0, -20], [-14, 0, -20], [28, 0, -14],
  ],
  hq: [
    [-14, 0, -14], [14, 0, -14], [-18, 0, -4], [18, 0, -4],
    [-10, 0, -22], [10, 0, -22], [-24, 0, -12], [24, 0, -12],
  ],
  interiors: [
    [-8, 0, 4], [8, 0, 4], [-8, 0, -4], [8, 0, -4],
    [-12, 0, 0], [12, 0, 0],
  ],
};

function hashSeed(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Zone-scoped cluster streaming across all 96 promoted CC0/CC-BY Sketchfab GLBs.
 * Supports `offset` and deterministic `seed` so every region/district rotates through
 * the full promoted pool without duplicating models or blowing GPU memory.
 */
export default function PromotedSketchfabCluster({
  zone,
  position = [0, 0, 0],
  scale = 1.0,
  limit = 8,
  offset = 0,
  seed,
}: {
  zone: PromotedZone;
  position?: [number, number, number];
  scale?: number;
  limit?: number;
  offset?: number;
  seed?: string;
}) {
  const items = useMemo(() => {
    const all = ((promotedData as { promoted: PromotedAssetItem[] }).promoted ?? []).filter(
      (a) => a.zone === zone
    );
    if (all.length === 0) return [];
    const start = seed ? hashSeed(seed) % all.length : offset % all.length;
    const picked: PromotedAssetItem[] = [];
    for (let i = 0; i < Math.min(limit, all.length); i++) {
      picked.push(all[(start + i) % all.length]);
    }
    return picked;
  }, [zone, limit, offset, seed]);

  const spots = ZONE_SPOTS[zone];

  return (
    <group position={position}>
      {items.map((item, idx) => {
        const file = item.glbPath.replace(/^\/models\//, "");
        const [x, y, z] = spots[idx % spots.length];
        return (
          <group key={`${item.assetId}_${idx}`} position={[x, y, z]} rotation={[0, idx * 1.1, 0]}>
            <Suspense fallback={null}>
              <GlbModel file={file} scale={scale} />
            </Suspense>
          </group>
        );
      })}
    </group>
  );
}
