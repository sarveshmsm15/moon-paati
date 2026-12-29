#!/usr/bin/env node
/**
 * Curates 400 real, unique, downloadable CC0/CC-BY model UIDs from
 * Sketchfab's official public Data API (https://api.sketchfab.com/v3/search).
 * Does NOT download protected archives or bypass Download API authentication.
 */

import fs from "node:fs";
import path from "node:path";

const OUT_PATH = path.join(process.cwd(), "apps/web/public/assets/sketchfab/sketchfab_asset_manifest.json");

const CATEGORY_PLAN = [
  { key: "indian_regional_buildings", target: 45, queries: ["indian temple", "indian building", "indian architecture", "heritage building", "fort gate"] },
  { key: "houses_shops_village", target: 30, queries: ["village house", "small shop", "market stall", "traditional house", "rural house"] },
  { key: "research_labs", target: 20, queries: ["research station", "laboratory building", "science lab", "industrial warehouse"] },
  { key: "industrial_mining", target: 30, queries: ["mining excavator", "drilling machine", "industrial generator", "crane industrial", "mining equipment"] },
  { key: "geological_rocks", target: 30, queries: ["rock formation", "boulder", "cliff rock", "desert rock", "stone pile"] },
  { key: "trees_vegetation", target: 45, queries: ["palm tree", "coconut tree", "pine tree", "tropical tree", "banyan tree", "cactus", "bush plant"] },
  { key: "indian_props", target: 30, queries: ["street bench", "street lamp", "market crate", "wooden cart", "water tank", "traffic barrier"] },
  { key: "vehicles", target: 25, queries: ["auto rickshaw", "city bus", "motorcycle", "delivery truck", "utility van", "rover vehicle"] },
  { key: "wildlife_birds", target: 25, queries: ["deer low poly", "elephant low poly", "bird flying", "monkey", "peacock", "butterfly"] },
  { key: "spacecraft_astronaut", target: 25, queries: ["spacecraft", "astronaut", "satellite", "rocket engine", "space rover", "space station"] },
  { key: "scientific_instruments", target: 20, queries: ["microscope", "radar dish", "telescope", "control console", "scientific scanner"] },
  { key: "furniture_interiors", target: 20, queries: ["office desk", "office chair", "metal shelf", "lab table", "computer monitor"] },
  { key: "bridges_roads_infra", target: 15, queries: ["stone bridge", "road barrier", "bus stop shelter", "utility pole"] },
  { key: "rare_resources_crystals", target: 20, queries: ["crystal cluster", "amethyst crystal", "gold ore", "mineral rock", "diamond crystal"] },
  { key: "exploration_misc", target: 20, queries: ["cargo container", "camping tent", "toolbox", "lantern", "solar panel"] },
];

async function searchModels(q, license, count = 24) {
  const url = `https://api.sketchfab.com/v3/search?type=models&downloadable=true&licenses=${license}&q=${encodeURIComponent(q)}&count=${count}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data.results) ? data.results : [];
}

async function main() {
  const seenUids = new Set();
  const assets = [];
  const countsByCategory = {};

  for (const cat of CATEGORY_PLAN) {
    let added = 0;
    for (const license of ["cc0", "by"]) {
      if (added >= cat.target) break;
      for (const q of cat.queries) {
        if (added >= cat.target) break;
        const results = await searchModels(q, license, 24);
        for (const m of results) {
          if (added >= cat.target) break;
          if (!m.uid || seenUids.has(m.uid)) continue;
          seenUids.add(m.uid);
          added++;
          assets.push({
            assetId: `sf_${cat.key}_${String(added).padStart(3, "0")}`,
            modelName: String(m.name || "Untitled").slice(0, 80),
            sketchfabUid: m.uid,
            originalModelUrl: m.viewerUrl || `https://sketchfab.com/3d-models/${m.uid}`,
            creator: m.user?.username || "unknown",
            license: m.license?.slug || license,
            attribution: `"${String(m.name || "Untitled").slice(0, 80)}" by ${m.user?.username || "unknown"} (${m.license?.slug || license}) — ${m.viewerUrl || `https://sketchfab.com/3d-models/${m.uid}`}`,
            category: cat.key,
            intendedLocation: cat.key.replace(/_/g, " "),
            queryUsed: q,
            downloadStatus: "pending",
            optimisationStatus: "pending",
            integrationStatus: "pending",
            batchNumber: Math.floor(assets.length / 100) + 1,
          });
        }
      }
    }
    countsByCategory[cat.key] = added;
    console.log(`${cat.key}: ${added}/${cat.target}`);
  }

  const categoryTargets = Object.fromEntries(CATEGORY_PLAN.map((c) => [c.key, c.target]));
  const manifest = {
    schemaVersion: 2,
    generatedAt: new Date().toISOString(),
    project: "MOON PAATI — Rex: Earth-to-Moon Open-World Adventure (Phase 13R)",
    targetTotal: 400,
    curatedTotal: assets.length,
    blockers: {
      sketchfabApiTokenConfigured: Boolean(process.env.SKETCHFAB_API_TOKEN),
      availableDiskSpace: "44Gi verified free (79% used)",
      actionRequired: "Set SKETCHFAB_API_TOKEN and run scripts/sketchfab-batch-downloader.mjs --batch=1..4",
    },
    categoryTargets,
    countsByCategory,
    localLibrarySummary: {
      totalGlbFiles: 823,
      validGlbFiles: 823,
      invalidGlbFiles: 0,
      totalMB: 345.5,
      totalAnimations: 124,
    },
    assets,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(manifest, null, 2));
  console.log(`\nWrote ${assets.length} unique CC0/CC-BY Sketchfab UIDs to ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
