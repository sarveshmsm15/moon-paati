"use client";

import React, { Suspense, useMemo } from "react";
import { GlbModel } from "@/components/game/GlbModel";
import promotedData from "../../../public/assets/sketchfab/promoted_assets.json";

interface PromotedAssetItem {
  assetId: string;
  name: string;
  zone: "earth" | "moon" | "launch";
  category: string;
  glbPath: string;
  kb: number;
}

const EARTH_SPOTS: [number, number, number][] = [
  [-16, 0, 8], [16, 0, 8], [-18, 0, -8], [18, 0, -8],
  [-26, 0, 14], [26, 0, 14],
];
const MOON_SPOTS: [number, number, number][] = [
  [18, 0, -14], [-22, 0, -18], [28, 0, 12], [-26, 0, 16],
  [10, 0, -28], [-12, 0, -30],
];
const LAUNCH_SPOTS: [number, number, number][] = [
  [-18, 0, -10], [18, 0, -10], [-24, 0, 8], [24, 0, 8],
  [0, 0, -22], [14, 0, -20],
];

/**
 * Lightweight zone-scoped cluster that mounts 6 promoted compact CC0/CC-BY Sketchfab GLBs
 * (6.68 MB total across all 42 promoted assets) directly inside Earth, Moon, and Launch scenes.
 */
export default function PromotedSketchfabCluster({
  zone,
  position = [0, 0, 0],
  scale = 1.0,
}: {
  zone: "earth" | "moon" | "launch";
  position?: [number, number, number];
  scale?: number;
}) {
  const items = useMemo(() => {
    const all = (promotedData as { promoted: PromotedAssetItem[] }).promoted ?? [];
    return all.filter((a) => a.zone === zone).slice(0, 6);
  }, [zone]);

  const spots = zone === "earth" ? EARTH_SPOTS : zone === "moon" ? MOON_SPOTS : LAUNCH_SPOTS;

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
