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

/**
 * Lightweight zone-scoped cluster streaming from all 96 promoted CC0/CC-BY Sketchfab GLBs
 * (93 compact raw + 3 Blender 5.3 decimated/512px-texture GLBs = 38.88 MB total on GitHub Pages).
 */
export default function PromotedSketchfabCluster({
  zone,
  position = [0, 0, 0],
  scale = 1.0,
  limit = 8,
}: {
  zone: PromotedZone;
  position?: [number, number, number];
  scale?: number;
  limit?: number;
}) {
  const items = useMemo(() => {
    const all = (promotedData as { promoted: PromotedAssetItem[] }).promoted ?? [];
    return all.filter((a) => a.zone === zone).slice(0, limit);
  }, [zone, limit]);

  const spots = ZONE_SPOTS[zone];

  return (
    <group position={position}>
      {items.map((item, idx) => {
        const file = item.glbPath.replace(/^\/models\//, "");
        const [x, y, z] = spots[idx % spots.length];
        return (
          <group key={item.assetId} position={[x, y, z]} rotation={[0, idx * 1.1, 0]}>
            <Suspense fallback={null}>
              <GlbModel file={file} scale={scale} />
            </Suspense>
          </group>
        );
      })}
    </group>
  );
}
